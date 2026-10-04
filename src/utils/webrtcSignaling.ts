/**
 * Real WebRTC Mesh Signaling implementation via Firestore
 * Enables genuine P2P video & audio calls with STUN fallback,
 * screen-sharing ("Материалды көрсету"), and real media streams.
 */

import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' }
  ]
};

export interface RemoteParticipantStream {
  peerUid: string;
  stream: MediaStream;
  videoTrack?: MediaStreamTrack;
  audioTrack?: MediaStreamTrack;
}

export class WebRTCCallSession {
  private roomId: string;
  private myUid: string;
  private localStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;
  private cameraTrack: MediaStreamTrack | null = null;
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private pendingCandidates: Map<string, RTCIceCandidateInit[]> = new Map();
  private unsubscribeSignals: (() => void) | null = null;
  private onRemoteStreamUpdate: (streams: Map<string, RemoteParticipantStream>) => void;
  private remoteStreams: Map<string, RemoteParticipantStream> = new Map();

  constructor(
    roomId: string,
    myUid: string,
    onRemoteStreamUpdate: (streams: Map<string, RemoteParticipantStream>) => void
  ) {
    this.roomId = roomId;
    this.myUid = myUid;
    this.onRemoteStreamUpdate = onRemoteStreamUpdate;
  }

  /**
   * Initializes local user media (camera + microphone)
   */
  async initLocalMedia(preferVideo = true, preferAudio = true): Promise<MediaStream> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: preferVideo
          ? { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } }
          : false,
        audio: preferAudio
      });
      this.localStream = stream;
      this.cameraTrack = stream.getVideoTracks()[0] || null;
      return stream;
    } catch (err: any) {
      console.warn('Initial camera/mic access failed, attempting audio only:', err);
      try {
        const audioOnlyStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.localStream = audioOnlyStream;
        return audioOnlyStream;
      } catch (err2) {
        console.warn('Microphone access also rejected, using empty fallback stream:', err2);
        // Create an empty fallback stream
        const emptyStream = new MediaStream();
        this.localStream = emptyStream;
        return emptyStream;
      }
    }
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  setMicrophoneEnabled(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((t) => {
        t.enabled = enabled;
      });
    }
  }

  setCameraEnabled(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((t) => {
        t.enabled = enabled;
      });
    }
  }

  /**
   * Screen sharing ("Материалды көрсету")
   */
  async startScreenShare(): Promise<MediaStream | null> {
    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        throw new Error('Screen sharing is not supported in this browser');
      }
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });
      this.screenStream = displayStream;
      const screenTrack = displayStream.getVideoTracks()[0];

      if (screenTrack) {
        // Replace video track in all active peer connections
        this.peerConnections.forEach((pc) => {
          const senders = pc.getSenders();
          const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
          if (videoSender) {
            videoSender.replaceTrack(screenTrack);
          }
        });

        screenTrack.onended = () => {
          this.stopScreenShare();
        };
      }
      return displayStream;
    } catch (e) {
      console.warn('Screen share cancelled or rejected:', e);
      return null;
    }
  }

  stopScreenShare() {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach((t) => t.stop());
      this.screenStream = null;
    }
    // Restore camera track to all peer connections
    if (this.cameraTrack) {
      this.peerConnections.forEach((pc) => {
        const senders = pc.getSenders();
        const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
        if (videoSender) {
          videoSender.replaceTrack(this.cameraTrack);
        }
      });
    }
  }

  /**
   * Listen for incoming signals and connect with existing participants
   */
  startSignaling(peersToConnect: string[]) {
    const signalsCol = collection(db, 'studyRooms', this.roomId, 'signals');

    // Subscribe to signals destined for this user
    const q = query(signalsCol, where('to', '==', this.myUid));
    this.unsubscribeSignals = onSnapshot(
      q,
      (snapshot) => {
        snapshot.docChanges().forEach(async (change) => {
          if (change.type === 'added') {
            const data = change.doc.data();
            const fromPeer = data.from;
            if (!fromPeer || fromPeer === this.myUid) return;

            try {
              if (data.type === 'offer') {
                await this.handleOffer(fromPeer, data.sdp);
              } else if (data.type === 'answer') {
                await this.handleAnswer(fromPeer, data.sdp);
              } else if (data.type === 'candidate' && data.candidate) {
                await this.handleCandidate(fromPeer, JSON.parse(data.candidate));
              }
            } catch (err) {
              console.warn('Signaling handle error:', err);
            }
          }
        });
      },
      (err) => {
        console.warn('Signal snapshot error:', err);
      }
    );

    // If myUid is lexicographically smaller than peerUid, act as initiator
    peersToConnect.forEach((peerUid) => {
      if (peerUid !== this.myUid && this.myUid < peerUid) {
        this.initiateConnection(peerUid);
      }
    });
  }

  /**
   * Create or retrieve an RTCPeerConnection for a remote peer
   */
  private getOrCreatePeerConnection(peerUid: string): RTCPeerConnection {
    let pc = this.peerConnections.get(peerUid);
    if (pc && pc.connectionState !== 'closed' && pc.connectionState !== 'failed') {
      return pc;
    }

    pc = new RTCPeerConnection(ICE_SERVERS);
    this.peerConnections.set(peerUid, pc);

    // Attach local media tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc!.addTrack(track, this.localStream!);
      });
    }

    // ICE Candidate handler
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        const signalsCol = collection(db, 'studyRooms', this.roomId, 'signals');
        addDoc(signalsCol, {
          from: this.myUid,
          to: peerUid,
          type: 'candidate',
          candidate: JSON.stringify(event.candidate.toJSON()),
          createdAt: Date.now()
        }).catch((e) => console.warn('Candidate write failed:', e));
      }
    };

    // Remote track arrived
    pc.ontrack = (event) => {
      let remote = this.remoteStreams.get(peerUid);
      if (!remote) {
        remote = {
          peerUid,
          stream: new MediaStream()
        };
        this.remoteStreams.set(peerUid, remote);
      }
      event.streams[0]?.getTracks().forEach((track) => {
        if (!remote!.stream.getTracks().some((t) => t.id === track.id)) {
          remote!.stream.addTrack(track);
        }
      });
      if (event.track.kind === 'video') remote.videoTrack = event.track;
      if (event.track.kind === 'audio') remote.audioTrack = event.track;

      this.onRemoteStreamUpdate(new Map(this.remoteStreams));
    };

    pc.onconnectionstatechange = () => {
      if (pc!.connectionState === 'disconnected' || pc!.connectionState === 'closed') {
        this.remoteStreams.delete(peerUid);
        this.onRemoteStreamUpdate(new Map(this.remoteStreams));
      }
    };

    return pc;
  }

  private async initiateConnection(peerUid: string) {
    try {
      const pc = this.getOrCreatePeerConnection(peerUid);
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      });
      await pc.setLocalDescription(offer);

      const signalsCol = collection(db, 'studyRooms', this.roomId, 'signals');
      await addDoc(signalsCol, {
        from: this.myUid,
        to: peerUid,
        type: 'offer',
        sdp: offer.sdp,
        createdAt: Date.now()
      });
    } catch (err) {
      console.warn('Failed to initiate peer connection to', peerUid, err);
    }
  }

  private async handleOffer(peerUid: string, sdp: string) {
    const pc = this.getOrCreatePeerConnection(peerUid);
    await pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp }));

    // Apply any pending candidates
    const pending = this.pendingCandidates.get(peerUid) || [];
    for (const cand of pending) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch (e) {}
    }
    this.pendingCandidates.delete(peerUid);

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    const signalsCol = collection(db, 'studyRooms', this.roomId, 'signals');
    await addDoc(signalsCol, {
      from: this.myUid,
      to: peerUid,
      type: 'answer',
      sdp: answer.sdp,
      createdAt: Date.now()
    });
  }

  private async handleAnswer(peerUid: string, sdp: string) {
    const pc = this.peerConnections.get(peerUid);
    if (pc && pc.signalingState !== 'stable') {
      await pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp }));

      const pending = this.pendingCandidates.get(peerUid) || [];
      for (const cand of pending) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(cand));
        } catch (e) {}
      }
      this.pendingCandidates.delete(peerUid);
    }
  }

  private async handleCandidate(peerUid: string, candidate: RTCIceCandidateInit) {
    const pc = this.peerConnections.get(peerUid);
    if (pc && pc.remoteDescription) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {
        console.warn('Error adding ICE candidate:', e);
      }
    } else {
      const pending = this.pendingCandidates.get(peerUid) || [];
      pending.push(candidate);
      this.pendingCandidates.set(peerUid, pending);
    }
  }

  /**
   * Leave call and release all media tracks and connections
   */
  destroy() {
    if (this.unsubscribeSignals) {
      this.unsubscribeSignals();
      this.unsubscribeSignals = null;
    }
    this.stopScreenShare();
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }
    this.peerConnections.forEach((pc) => {
      pc.close();
    });
    this.peerConnections.clear();
    this.remoteStreams.clear();
    this.onRemoteStreamUpdate(new Map());
  }
}
