import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  getDocs,
  Unsubscribe
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { apiFetch } from '../lib/apiFetch';

export interface RemoteParticipantStream {
  participantId: string;
  stream: MediaStream;
  isAudioMuted?: boolean;
  isVideoMuted?: boolean;
  connectionState?: RTCPeerConnectionState;
  isSpeaking?: boolean;
}

export type PeerConnectionStatus = 'new' | 'connecting' | 'connected' | 'disconnected' | 'failed' | 'closed';

interface PeerSignalData {
  id?: string;
  senderId: string;
  targetId: string;
  callSessionId: string;
  type: 'offer' | 'answer' | 'ice-candidate' | 'hello';
  sdp?: string;
  candidate?: RTCIceCandidateInit;
  createdAt: number;
}

let cachedIceServers: RTCIceServer[] | null = null;
let cachedIceMode: 'stun-only' | 'turn-enabled' = 'stun-only';

export function getCachedIceMode(): 'stun-only' | 'turn-enabled' {
  return cachedIceMode;
}

export function getFallbackIceServers(): RTCIceServer[] {
  const stunUrl = (import.meta.env.VITE_STUN_SERVER_URL as string) || 'stun:stun.l.google.com:19302';
  return [
    { urls: [stunUrl, 'stun:stun1.l.google.com:19302'] }
  ];
}

// Configurable STUN with server-side temporary TURN credentials
export async function getIceServers(): Promise<RTCIceServer[]> {
  if (cachedIceServers) {
    return cachedIceServers;
  }

  const fallback = getFallbackIceServers();

  try {
    const res = await apiFetch('/api/webrtc/ice-servers');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.iceServers) && data.iceServers.length > 0) {
        cachedIceServers = data.iceServers;
        cachedIceMode = data.mode === 'turn-enabled' ? 'turn-enabled' : 'stun-only';

        if (data.mode === 'stun-only') {
          console.warn(
            data.warning ||
              '[WebRTC DEV WARNING] Operating in STUN-only mode. TURN credentials are not configured on the server. App will function normally for development; production mobile networks require TURN.'
          );
        } else {
          console.log('[WebRTC] Temporary TURN credentials received from server endpoint.');
        }

        return cachedIceServers!;
      }
    }
  } catch (err) {
    console.warn('[WebRTC DEV WARNING] Could not reach /api/webrtc/ice-servers, using STUN-only mode:', err);
  }

  // Development Fallback: STUN-only mode
  console.warn('[WebRTC DEV WARNING] Operating in STUN-only mode. No TURN credentials required for development.');
  cachedIceServers = fallback;
  cachedIceMode = 'stun-only';
  return cachedIceServers;
}

export class WebRTCCallSession {
  public roomId: string;
  public localUserId: string;
  public callSessionId: string;

  private localStream: MediaStream | null = null;
  private cameraTrack: MediaStreamTrack | null = null;
  private micTrack: MediaStreamTrack | null = null;
  private screenStream: MediaStream | null = null;
  private isScreenSharing = false;

  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private remoteStreams: Map<string, RemoteParticipantStream> = new Map();
  private peerStates: Map<string, RTCPeerConnectionState> = new Map();
  private reconnectAttempts: Map<string, number> = new Map();
  private pendingCandidates: Map<string, RTCIceCandidateInit[]> = new Map();
  private peerSessions: Map<string, string> = new Map();
  // Signals wait here until the camera prompt ends, so a peer never answers without its tracks.
  private mediaReady: Promise<void>;
  private markMediaReady: () => void = () => {};
  private signalQueue: Promise<void> = Promise.resolve();
  private creatingPeers: Map<string, Promise<RTCPeerConnection>> = new Map();
  private offeredPeers: Set<string> = new Set();
  private iceRestartTimers: Map<string, NodeJS.Timeout> = new Map();

  private onRemoteStreamsChanged: (streams: Map<string, RemoteParticipantStream>) => void;
  private onConnectionStateChange?: (peerId: string, state: RTCPeerConnectionState) => void;

  private signalUnsubscribe: Unsubscribe | null = null;
  private isDestroyed = false;
  private selectedVideoDeviceId?: string;
  private selectedAudioDeviceId?: string;

  // Maximum simultaneous video mesh limit (Self + 3 others = 4)
  private readonly MAX_MESH_PEERS = 3;

  constructor(
    roomId: string,
    localUserId: string,
    onRemoteStreamsChanged: (streams: Map<string, RemoteParticipantStream>) => void,
    onConnectionStateChange?: (peerId: string, state: RTCPeerConnectionState) => void
  ) {
    this.roomId = roomId;
    this.localUserId = localUserId;
    this.callSessionId = `call_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    this.onRemoteStreamsChanged = onRemoteStreamsChanged;
    this.onConnectionStateChange = onConnectionStateChange;
    this.mediaReady = new Promise((resolve) => {
      this.markMediaReady = resolve;
    });

    this.listenToSignals();
    this.setupDeviceChangeListener();
  }

  // 1. Initialize local media
  public async initLocalMedia(
    enableVideo = true,
    enableAudio = true,
    videoDeviceId?: string,
    audioDeviceId?: string
  ): Promise<MediaStream> {
    this.selectedVideoDeviceId = videoDeviceId;
    this.selectedAudioDeviceId = audioDeviceId;

    try {
      const constraints: MediaStreamConstraints = {
        audio: audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true,
        video: enableVideo
          ? {
              facingMode: 'user',
              width: { ideal: 640 },
              height: { ideal: 480 },
              ...(videoDeviceId ? { deviceId: { exact: videoDeviceId } } : {})
            }
          : false
      };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err: any) {
        // Fallback to audio only if camera denied or unavailable
        if (enableVideo) {
          console.warn('Camera request failed, falling back to audio only:', err);
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw err;
        }
      }

      this.localStream = stream;
      this.micTrack = stream.getAudioTracks()[0] || null;
      this.cameraTrack = stream.getVideoTracks()[0] || null;

      if (this.micTrack) {
        this.micTrack.enabled = enableAudio;
      }
      if (this.cameraTrack) {
        this.cameraTrack.enabled = enableVideo;
      }

      return this.localStream;
    } catch (error) {
      console.error('Failed to acquire local media:', error);
      // Create empty stream so call joining can proceed in audio-only / listen-only
      this.localStream = new MediaStream();
      return this.localStream;
    } finally {
      this.markMediaReady();
    }
  }

  // 2. Dynamic Peer Discovery & Sync
  public async syncPeers(activePeerUids: string[]): Promise<void> {
    if (this.isDestroyed) return;

    // Filter out self and limit to MAX_MESH_PEERS for WebRTC mesh stability
    const validPeers = activePeerUids
      .filter((uid) => uid !== this.localUserId)
      .slice(0, this.MAX_MESH_PEERS);

    const validSet = new Set(validPeers);

    // Remove peers that permanently left
    for (const [peerId, pc] of this.peerConnections.entries()) {
      if (!validSet.has(peerId)) {
        this.cleanupPeer(peerId);
      }
    }

    // Add / initialize missing peers
    for (const peerId of validPeers) {
      if (!this.peerConnections.has(peerId)) {
        await this.createPeerConnection(peerId);

        // Deterministic Initiator Rule: peer with lower UID creates the offer
        // This avoids simultaneous offer collisions / glare
        const isInitiator = this.localUserId < peerId;
        if (isInitiator) {
          await this.sendFirstOffer(peerId);
        } else {
          // Our offer may have expired while we sat on the join screen: ask for a fresh one.
          await this.sendSignal({ targetId: peerId, type: 'hello' });
        }
      }
    }
  }

  // Backward compatibility alias
  public startSignaling(otherPeers: string[]) {
    return this.syncPeers(otherPeers);
  }

  // 3. Create individual RTCPeerConnection
  // Peer sync and an incoming signal can ask for the same peer at once: share one connection.
  private createPeerConnection(peerId: string): Promise<RTCPeerConnection> {
    const existing = this.peerConnections.get(peerId);
    if (existing) return Promise.resolve(existing);
    const building = this.creatingPeers.get(peerId);
    if (building) return building;
    const job = this.buildPeerConnection(peerId).finally(() => this.creatingPeers.delete(peerId));
    this.creatingPeers.set(peerId, job);
    return job;
  }

  private async buildPeerConnection(peerId: string): Promise<RTCPeerConnection> {
    const iceServers = await getIceServers();
    const config: RTCConfiguration = {
      iceServers,
      iceCandidatePoolSize: 2
    };

    const pc = new RTCPeerConnection(config);
    this.peerConnections.set(peerId, pc);
    this.peerStates.set(peerId, pc.connectionState);

    // Attach local media tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!);
      });
    }

    // Handle remote media track
    pc.ontrack = (event) => {
      const remoteStream = event.streams[0] || new MediaStream([event.track]);
      const current = this.remoteStreams.get(peerId);

      const updated: RemoteParticipantStream = {
        participantId: peerId,
        stream: remoteStream,
        isAudioMuted: !remoteStream.getAudioTracks().some((t) => t.enabled),
        isVideoMuted: !remoteStream.getVideoTracks().some((t) => t.enabled),
        connectionState: pc.connectionState
      };

      this.remoteStreams.set(peerId, updated);
      this.notifyStreams();
    };

    // Handle ICE Candidate generation
    pc.onicecandidate = (event) => {
      if (event.candidate && !this.isDestroyed) {
        this.sendSignal({
          targetId: peerId,
          type: 'ice-candidate',
          candidate: event.candidate.toJSON()
        });
      }
    };

    // Connection State Change & Recovery
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      this.peerStates.set(peerId, state);
      this.onConnectionStateChange?.(peerId, state);

      const remote = this.remoteStreams.get(peerId);
      if (remote) {
        remote.connectionState = state;
        this.notifyStreams();
      }

      if (state === 'disconnected') {
        // Wait briefly before attempting ICE restart; don't instantly disconnect
        if (!this.iceRestartTimers.has(peerId)) {
          const timer = setTimeout(() => {
            this.iceRestartTimers.delete(peerId);
            if (pc.connectionState === 'disconnected' && !this.isDestroyed) {
              console.log(`[WebRTC] Attempting ICE restart for peer: ${peerId}`);
              this.handleIceRestart(peerId);
            }
          }, 4000);
          this.iceRestartTimers.set(peerId, timer);
        }
      } else if (state === 'connected') {
        // Reset recovery attempts on successful connection
        this.reconnectAttempts.delete(peerId);
        const timer = this.iceRestartTimers.get(peerId);
        if (timer) {
          clearTimeout(timer);
          this.iceRestartTimers.delete(peerId);
        }
      } else if (state === 'failed') {
        this.handleConnectionFailure(peerId);
      }
    };

    return pc;
  }

  // 4. Send SDP Offer
  private async sendOffer(peerId: string, iceRestart = false): Promise<void> {
    const pc = this.peerConnections.get(peerId);
    if (!pc) return;

    try {
      const offer = await pc.createOffer({ iceRestart });
      await pc.setLocalDescription(offer);

      await this.sendSignal({
        targetId: peerId,
        type: 'offer',
        sdp: offer.sdp
      });
    } catch (err) {
      console.warn(`[WebRTC] Error sending offer to ${peerId}:`, err);
    }
  }

  // Peer sync and a peer's hello can both land here: the connection gets one first offer.
  private async sendFirstOffer(peerId: string): Promise<void> {
    if (this.offeredPeers.has(peerId)) return;
    this.offeredPeers.add(peerId);
    await this.sendOffer(peerId);
  }

  // 5. Send SDP Answer
  private async sendAnswer(peerId: string): Promise<void> {
    const pc = this.peerConnections.get(peerId);
    if (!pc) return;

    try {
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      await this.sendSignal({
        targetId: peerId,
        type: 'answer',
        sdp: answer.sdp
      });
    } catch (err) {
      console.warn(`[WebRTC] Error sending answer to ${peerId}:`, err);
    }
  }

  // 6. Send Signal Document to Firestore
  private async sendSignal(
    data: Omit<PeerSignalData, 'senderId' | 'callSessionId' | 'createdAt'>
  ): Promise<void> {
    if (this.isDestroyed) return;

    try {
      const signalId = `sig_${this.localUserId}_${data.targetId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const signalDoc = doc(db, 'studyRooms', this.roomId, 'signals', signalId);

      const payload: PeerSignalData = {
        senderId: this.localUserId,
        targetId: data.targetId,
        callSessionId: this.callSessionId,
        type: data.type,
        sdp: data.sdp,
        candidate: data.candidate,
        createdAt: Date.now()
      };

      await setDoc(signalDoc, payload);
    } catch (err) {
      console.warn('[WebRTC] Signal write error:', err);
    }
  }

  // 7. Listen to incoming signals for this user
  private listenToSignals(): void {
    const signalsRef = collection(db, 'studyRooms', this.roomId, 'signals');
    const q = query(signalsRef, where('targetId', '==', this.localUserId));

    const minTimestamp = Date.now() - 30000; // Ignore signals older than 30s

    this.signalUnsubscribe = onSnapshot(q, async (snapshot) => {
      if (this.isDestroyed) return;

      for (const change of snapshot.docChanges()) {
        if (change.type === 'added') {
          const signal = change.doc.data() as PeerSignalData;

          // Ignore stale signals from old sessions
          if (signal.createdAt < minTimestamp) {
            deleteDoc(change.doc.ref).catch(() => {});
            continue;
          }

          // One at a time and in order: an answer must land before its candidates.
          this.signalQueue = this.signalQueue
            .then(() => this.handleIncomingSignal(signal))
            .catch((err) => console.warn('[WebRTC] Signal handling error:', err));

          // Delete signal after processing to prevent accumulation
          deleteDoc(change.doc.ref).catch(() => {});
        }
      }
    });
  }

  // 8. Handle Received Signal
  private async handleIncomingSignal(signal: PeerSignalData): Promise<void> {
    const { senderId, type, sdp, candidate, callSessionId } = signal;

    await this.mediaReady;
    if (this.isDestroyed) return;

    // A new session means the peer reloaded: its old connection can never recover.
    const knownSession = this.peerSessions.get(senderId);
    if (knownSession && knownSession !== callSessionId) {
      this.cleanupPeer(senderId);
    }
    this.peerSessions.set(senderId, callSessionId);

    if (type === 'hello') {
      if (this.localUserId > senderId) return;
      const current = this.peerConnections.get(senderId);
      if (!current) {
        await this.createPeerConnection(senderId);
        await this.sendFirstOffer(senderId);
      } else if (current.signalingState === 'have-local-offer' && current.localDescription) {
        await this.sendSignal({ targetId: senderId, type: 'offer', sdp: current.localDescription.sdp });
      }
      return;
    }

    let pc = this.peerConnections.get(senderId);
    if (!pc) {
      pc = await this.createPeerConnection(senderId);
    }

    try {
      if (type === 'offer' && sdp) {
        // If glare occurs and local is higher UID, accept incoming offer
        if (pc.signalingState !== 'stable') {
          await Promise.all([
            pc.setLocalDescription({ type: 'rollback' }),
            pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp }))
          ]);
        } else {
          await pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp }));
        }

        await this.flushCandidates(senderId, pc);
        await this.sendAnswer(senderId);
      } else if (type === 'answer' && sdp) {
        if (pc.signalingState === 'have-local-offer') {
          await pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp }));
          await this.flushCandidates(senderId, pc);
        }
      } else if (type === 'ice-candidate' && candidate) {
        if (!pc.remoteDescription) {
          // Too early to apply: without this a dropped candidate can leave the call black.
          const waiting = this.pendingCandidates.get(senderId) ?? [];
          waiting.push(candidate);
          this.pendingCandidates.set(senderId, waiting);
        } else {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      }
    } catch (err) {
      console.warn(`[WebRTC] Error handling ${type} from ${senderId}:`, err);
    }
  }

  private async flushCandidates(peerId: string, pc: RTCPeerConnection): Promise<void> {
    const waiting = this.pendingCandidates.get(peerId) ?? [];
    this.pendingCandidates.delete(peerId);
    for (const candidate of waiting) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch((err) => console.warn('[WebRTC] Candidate rejected:', err));
    }
  }

  // 9. ICE Restart & Controlled Reconnect
  private async handleIceRestart(peerId: string): Promise<void> {
    const pc = this.peerConnections.get(peerId);
    if (!pc || this.isDestroyed) return;

    try {
      const offer = await pc.createOffer({ iceRestart: true });
      await pc.setLocalDescription(offer);
      await this.sendSignal({
        targetId: peerId,
        type: 'offer',
        sdp: offer.sdp
      });
    } catch (err) {
      console.warn(`[WebRTC] ICE restart failed for ${peerId}:`, err);
    }
  }

  private async handleConnectionFailure(peerId: string): Promise<void> {
    const attempts = this.reconnectAttempts.get(peerId) || 0;
    if (attempts >= 3) {
      console.warn(`[WebRTC] Peer ${peerId} failed after max reconnect attempts`);
      return;
    }

    this.reconnectAttempts.set(peerId, attempts + 1);
    const delay = Math.pow(2, attempts) * 1500; // 1.5s, 3s, 6s exponential backoff

    setTimeout(async () => {
      if (this.isDestroyed) return;
      console.log(`[WebRTC] Controlled reconnect attempt ${attempts + 1} for ${peerId}`);
      this.cleanupPeer(peerId);
      this.reconnectAttempts.set(peerId, attempts + 1);
      await this.createPeerConnection(peerId);
      if (this.localUserId < peerId) {
        await this.sendOffer(peerId);
      } else {
        await this.sendSignal({ targetId: peerId, type: 'hello' });
      }
    }, delay);
  }

  // 10. Robust Camera & Microphone Track Lifecycle (replaceTrack)
  public async setMicrophoneEnabled(enabled: boolean): Promise<boolean> {
    if (this.micTrack) {
      this.micTrack.enabled = enabled;
      return true;
    }

    // If mic track doesn't exist yet, acquire it
    if (enabled) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: this.selectedAudioDeviceId ? { deviceId: { exact: this.selectedAudioDeviceId } } : true
        });
        const newTrack = stream.getAudioTracks()[0];
        if (newTrack) {
          this.micTrack = newTrack;
          if (this.localStream) {
            this.localStream.addTrack(newTrack);
          }
          await this.replaceAudioTrackAcrossPeers(newTrack);
          return true;
        }
      } catch (err) {
        console.warn('Failed to enable mic track:', err);
      }
    }
    return false;
  }

  public async setCameraEnabled(enabled: boolean): Promise<boolean> {
    // If track exists, simply toggle enabled
    if (this.cameraTrack) {
      this.cameraTrack.enabled = enabled;
      return true;
    }

    // If enabling camera and user originally joined audio-only, acquire video track
    if (enabled) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
            ...(this.selectedVideoDeviceId ? { deviceId: { exact: this.selectedVideoDeviceId } } : {})
          }
        });
        const newTrack = stream.getVideoTracks()[0];
        if (newTrack) {
          this.cameraTrack = newTrack;
          if (this.localStream) {
            this.localStream.addTrack(newTrack);
          }
          await this.replaceVideoTrackAcrossPeers(newTrack);
          return true;
        }
      } catch (err) {
        console.warn('Failed to enable video track:', err);
      }
    }
    return false;
  }

  // 11. Switch Audio/Video Devices
  public async switchCameraDevice(deviceId: string): Promise<void> {
    this.selectedVideoDeviceId = deviceId;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: deviceId } }
      });
      const newTrack = stream.getVideoTracks()[0];
      if (newTrack) {
        if (this.cameraTrack) {
          this.cameraTrack.stop();
          if (this.localStream) this.localStream.removeTrack(this.cameraTrack);
        }
        this.cameraTrack = newTrack;
        if (this.localStream) this.localStream.addTrack(newTrack);
        await this.replaceVideoTrackAcrossPeers(newTrack);
      }
    } catch (err) {
      console.warn('Error switching camera device:', err);
    }
  }

  public async switchMicrophoneDevice(deviceId: string): Promise<void> {
    this.selectedAudioDeviceId = deviceId;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: { exact: deviceId } }
      });
      const newTrack = stream.getAudioTracks()[0];
      if (newTrack) {
        if (this.micTrack) {
          this.micTrack.stop();
          if (this.localStream) this.localStream.removeTrack(this.micTrack);
        }
        this.micTrack = newTrack;
        if (this.localStream) this.localStream.addTrack(newTrack);
        await this.replaceAudioTrackAcrossPeers(newTrack);
      }
    } catch (err) {
      console.warn('Error switching microphone device:', err);
    }
  }

  private replaceVideoTrackAcrossPeers(newTrack: MediaStreamTrack | null): Promise<void> {
    return this.replaceTrackAcrossPeers('video', newTrack);
  }

  private replaceAudioTrackAcrossPeers(newTrack: MediaStreamTrack | null): Promise<void> {
    return this.replaceTrackAcrossPeers('audio', newTrack);
  }

  private async replaceTrackAcrossPeers(kind: 'audio' | 'video', newTrack: MediaStreamTrack | null): Promise<void> {
    for (const [peerId, pc] of this.peerConnections.entries()) {
      const transceiver = pc.getTransceivers().find((t) => t.receiver.track.kind === kind);
      if (transceiver) {
        await transceiver.sender.replaceTrack(newTrack);
        // A peer who joined without this device only receives: open sending and tell the other side.
        if (newTrack && !transceiver.currentDirection?.includes('send')) {
          if (this.localStream) transceiver.sender.setStreams(this.localStream);
          transceiver.direction = 'sendrecv';
          await this.sendOffer(peerId);
        }
      } else if (newTrack && this.localStream) {
        // A brand new track only reaches the peer after another offer.
        pc.addTrack(newTrack, this.localStream);
        await this.sendOffer(peerId);
      }
    }
  }

  // 12. Screen Sharing
  public async startScreenShare(): Promise<MediaStream | null> {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      console.warn('Screen sharing not supported on this device/browser');
      return null;
    }

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
      });
      this.screenStream = screenStream;
      this.isScreenSharing = true;

      const screenTrack = screenStream.getVideoTracks()[0];
      if (screenTrack) {
        await this.replaceVideoTrackAcrossPeers(screenTrack);

        screenTrack.onended = () => {
          this.stopScreenShare();
        };
      }

      return screenStream;
    } catch (err) {
      console.warn('Screen share canceled or denied:', err);
      return null;
    }
  }

  public async stopScreenShare(): Promise<void> {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach((t) => t.stop());
      this.screenStream = null;
    }
    this.isScreenSharing = false;

    // Revert back to camera track
    await this.replaceVideoTrackAcrossPeers(this.cameraTrack);
  }

  public getScreenSharing(): boolean {
    return this.isScreenSharing;
  }

  // 13. Device unplug / replug listener
  private setupDeviceChangeListener(): void {
    if (navigator.mediaDevices?.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', async () => {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const hasVideo = devices.some((d) => d.kind === 'videoinput');
          const hasAudio = devices.some((d) => d.kind === 'audioinput');

          if (!hasVideo && this.cameraTrack) {
            this.cameraTrack.stop();
            this.cameraTrack = null;
          }
          if (!hasAudio && this.micTrack) {
            this.micTrack.stop();
            this.micTrack = null;
          }
        } catch (e) {
          console.warn('Device change handling error:', e);
        }
      });
    }
  }

  private cleanupPeer(peerId: string): void {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      pc.close();
      this.peerConnections.delete(peerId);
    }
    this.peerStates.delete(peerId);
    this.reconnectAttempts.delete(peerId);
    this.pendingCandidates.delete(peerId);
    this.offeredPeers.delete(peerId);
    const timer = this.iceRestartTimers.get(peerId);
    if (timer) {
      clearTimeout(timer);
      this.iceRestartTimers.delete(peerId);
    }
    this.remoteStreams.delete(peerId);
    this.notifyStreams();
  }

  private notifyStreams(): void {
    if (!this.isDestroyed) {
      this.onRemoteStreamsChanged(new Map(this.remoteStreams));
    }
  }

  // 14. Destroy and cleanup session
  public destroy(): void {
    this.isDestroyed = true;

    // Unsubscribe from Firestore signals
    if (this.signalUnsubscribe) {
      this.signalUnsubscribe();
      this.signalUnsubscribe = null;
    }

    // Stop local tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    if (this.screenStream) {
      this.screenStream.getTracks().forEach((t) => t.stop());
      this.screenStream = null;
    }

    // Close all peer connections
    for (const [peerId, pc] of this.peerConnections.entries()) {
      pc.close();
    }
    this.peerConnections.clear();
    this.remoteStreams.clear();
    this.peerStates.clear();

    for (const timer of this.iceRestartTimers.values()) {
      clearTimeout(timer);
    }
    this.iceRestartTimers.clear();

    // Clean up local signals from Firestore
    this.cleanupUserSignals().catch(() => {});
  }

  private async cleanupUserSignals(): Promise<void> {
    try {
      const signalsRef = collection(db, 'studyRooms', this.roomId, 'signals');
      const q = query(signalsRef, where('senderId', '==', this.localUserId));
      const snap = await getDocs(q);
      snap.forEach((d) => {
        deleteDoc(d.ref).catch(() => {});
      });
    } catch (e) {
      // Ignored during shutdown
    }
  }
}
