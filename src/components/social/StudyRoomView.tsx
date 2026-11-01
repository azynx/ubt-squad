import React, { useState, useEffect, useRef } from 'react';
import { AvatarFace } from '../common/AvatarFace';
import {
  Mic,
  MicOff,
  Video,
  Monitor,
  VideoOff,
  PhoneOff,
  Share2,
  Copy,
  Check,
  Send,
  Sparkles,
  Flame,
  HelpCircle,
  Clock,
  Users,
  Trophy,
  BookOpen,
  Zap,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  Hand,
  GraduationCap,
  Swords,
  Lock,
  Heart,
  MessageSquare,
  X,
  Radio,
  Settings,
  ShieldCheck,
  ChevronUp,
  Smile
} from 'lucide-react';
import {
  doc,
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  addDoc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { db, isFirestoreQuotaExceeded, isQuotaExceededError, setFirestoreQuotaExceeded } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { StudyRoom, StudyRoomMessage, StudySessionSummary, StudyRoomPresence } from '../../types';
import { WebRTCCallSession, RemoteParticipantStream, getCachedIceMode } from '../../utils/webrtcSignaling';
import { safePlaySound, unlockSound } from '../../utils/soundFx';
import { RoomPrejoin, RoomParticipant, RoomInviteSeat, ReactionLayer, FloatingReaction, SoundSettingsControl, RoomJoinOptions, SR_TONES } from './StudyRoomChrome';
import { StudyRoomGameSuite } from './StudyRoomGameSuite';
import './studyRoom.css';

// Integrated Call & Game Components
import { GameStage } from './studyRoom/GameStage';
import { FocusSprint, SharedReading, FeynmanRound, FriendQuestions } from './squadGames/SquadActivities';

interface StudyRoomViewProps {
  roomId: string;
  onLeave: () => void;
}

// Subcomponent to render MediaStream onto real HTML5 video
/** Shown when two devices cannot reach each other directly, usually behind mobile internet. */
const CALL_BLOCKED_MESSAGE = 'Досыңмен байланыс орнамады: желі тікелей қосылуды бөгеп тұр. Екеуің бір Wi-Fi-ға қосылып көріңдер.';

const MediaStreamTile: React.FC<{
  stream: MediaStream;
  isLocal?: boolean;
  muted?: boolean;
}> = ({ stream, isLocal = false, muted = false }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={muted}
      className={`w-full h-full object-cover rounded-2xl ${isLocal ? '-scale-x-100' : ''}`}
    />
  );
};

export const StudyRoomView: React.FC<StudyRoomViewProps> = ({ roomId, onLeave }) => {
  const {
    currentUser,
    currentGroup,
    myGroups,
    joinGroupByCode,
    sendChatMessage,
    addXpNotification,
    triggerCelebration,
    setActiveTab,
    materials
  } = useApp();

  // Firestore Synced Room State
  const [room, setRoom] = useState<StudyRoom | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [roomError, setRoomError] = useState<string>('');

  // Group Access Guard State
  const [joinSquadCode, setJoinSquadCode] = useState<string>('');
  const [isJoiningSquad, setIsJoiningSquad] = useState<boolean>(false);
  const [joinSquadError, setJoinSquadError] = useState<string>('');

  const [sidebar, setSidebar] = useState<'chat' | 'people' | 'activities' | null>(null);
  const [stage, setStage] = useState<'call' | 'activity'>('call');
  const [joining, setJoining] = useState(false);
  const [callError, setCallError] = useState('');
  const [pinned, setPinned] = useState<string | null>(null);
  const [sharedStream, setSharedStream] = useState<MediaStream | null>(null);
  // Local WebRTC Media & Call Join State
  const [isCallJoined, setIsCallJoined] = useState<boolean>(false);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [isVideoOn, setIsVideoOn] = useState<boolean>(true);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, RemoteParticipantStream>>(new Map());
  const setSpotlightUid = setPinned;
  const [connectionStatusText, setConnectionStatusText] = useState<string>('Дайын');
  const [peerStates, setPeerStates] = useState<Record<string, RTCPeerConnectionState>>({});
  const webrtcSessionRef = useRef<WebRTCCallSession | null>(null);

  // Invite & Share banner states
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [hasSentGroupInvite, setHasSentGroupInvite] = useState<boolean>(false);

  // Synchronized Timer State
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);

  // Sidebar & Bottom Sheet State (CHAT, PEOPLE, ACTIVITY)
  const isSidebarOpen = sidebar === 'chat';
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);

  // Real-time Chat & Reactions inside Room
  const [messages, setMessages] = useState<StudyRoomMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [floaters, setFloaters] = useState<FloatingReaction[]>([]);
  const [reactionsOpen, setReactionsOpen] = useState(false);
  const [callStartedAt, setCallStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [isHandRaised, setIsHandRaised] = useState<boolean>(false);
  const [showCloseModal, setShowCloseModal] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Session Summary state on room end
  const [sessionSummary, setSessionSummary] = useState<StudySessionSummary | null>(null);

  function floatReaction(emoji: string, from?: string) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setFloaters((list) => [...list.slice(-11), { id, emoji, from, x: 8 + Math.random() * 74 }]);
    setTimeout(() => setFloaters((list) => list.filter((r) => r.id !== id)), 2600);
  }

  // Call length shown in the header, counted from this device's join.
  useEffect(() => {
    if (!isCallJoined) { setCallStartedAt(null); return; }
    setCallStartedAt((t) => t ?? Date.now());
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [isCallJoined]);

  useEffect(() => {
    if (!sidebar) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setSidebar(null); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [sidebar]);
  const callMounted = useRef(true);
  const previousPeers = useRef<Set<string> | null>(null);
  const previousMode = useRef<string | undefined>(undefined);
  useEffect(() => {
    const peers = new Set(Array.from(remoteStreams.keys()));
    if (previousPeers.current && Array.from(peers).some(id => !previousPeers.current!.has(id))) safePlaySound('playParticipantJoin');
    previousPeers.current = peers;
  }, [remoteStreams]);
  useEffect(() => {
    if (previousMode.current && room?.activeMode && previousMode.current !== room.activeMode) {
      setStage('activity');
      safePlaySound(room.activeMode === 'battle' ? 'playBattleStart' : 'playNotification');
    }
    previousMode.current = room?.activeMode;
  }, [room?.activeMode]);
  useEffect(() => { callMounted.current = true; return () => { callMounted.current = false; webrtcSessionRef.current?.destroy(); }; }, []);

  const joinInFlight = useRef(false);
  const [mediaBusy, setMediaBusy] = useState(false);
  const isCreator = room?.creatorUid === currentUser.id || room?.hostId === currentUser.id;
  const isGroupRoom = room?.roomType !== 'solo_dating';
  const isMemberOfGroup =
    !room ||
    !isGroupRoom ||
    room.creatorUid === currentUser.id ||
    currentGroup?.id === room.groupId ||
    myGroups?.some((g) => g.id === room.groupId);

  // Filter online participants with unified 60-second stale detection
  const allPresence = Object.values(room?.presence || {});
  const onlineParticipants: StudyRoomPresence[] = allPresence.filter((p: any) => {
    if (p.isOnline === false) return false;
    if (!p.lastSeen) return true;
    const diffMs = Date.now() - new Date(p.lastSeen).getTime();
    return diffMs < 60000; // Consistent 60-second window
  });

  // Group join handler
  const handleJoinSquadInRoom = async () => {
    const clean = joinSquadCode.trim().toUpperCase();
    if (!clean) return;
    setIsJoiningSquad(true);
    setJoinSquadError('');
    try {
      const ok = await joinGroupByCode(clean);
      if (ok) {
        addXpNotification(50, 'Сквадқа сәтті қосылдыңыз! Топтық қоңырау ашылды 🎉');
        triggerCelebration();
      } else {
        setJoinSquadError('Мұндай кодты сквад табылмады. Қайта тексеріңіз.');
      }
    } catch (e: any) {
      setJoinSquadError(e.message || 'Қосылу кезінде қате орын алды.');
    } finally {
      setIsJoiningSquad(false);
    }
  };

  // 1. Subscribe to Room document in Firestore
  useEffect(() => {
    if (!roomId) return;
    const roomRef = doc(db, 'studyRooms', roomId);

    const unsubscribe = onSnapshot(
      roomRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = { ...docSnap.data(), id: docSnap.id } as StudyRoom;
          if (data.status === 'closed' || (data as any).status === 'deleted') {
            if (localStream) {
              localStream.getTracks().forEach((t) => t.stop());
            }
            if (webrtcSessionRef.current) {
              webrtcSessionRef.current.destroy();
            }
            onLeave();
            return;
          }
          setRoom(data);
          setLoading(false);
        } else {
          // Document was removed/deleted: clean exit
          if (localStream) {
            localStream.getTracks().forEach((t) => t.stop());
          }
          if (webrtcSessionRef.current) {
            webrtcSessionRef.current.destroy();
          }
          onLeave();
        }
      },
      (err) => {
        console.warn('Room snapshot error:', err);
        setRoomError(err.message || 'Деректерді алу кезінде қате орын алды.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [roomId, onLeave, localStream]);

  // 2. Presence Tracking & Heartbeat (Consistent 15-second heartbeat)
  useEffect(() => {
    if (!roomId || !currentUser || !isMemberOfGroup || !isCallJoined) return;
    const nowIso = new Date().toISOString();

    const joinPresence = async () => {
      try {
        await updateDoc(doc(db, 'studyRooms', roomId), {
          [`presence.${currentUser.id}`]: {
            uid: currentUser.id,
            name: currentUser.name,
            avatar: currentUser.avatar,
            isOnline: true,
            lastSeen: nowIso,
            micEnabled: isMicOn,
            cameraEnabled: isVideoOn,
            handRaised: isHandRaised,
            role: isCreator ? 'creator' : 'member',
            score: 0
          },
          [`participants.${currentUser.id}`]: {
            id: currentUser.id,
            name: currentUser.name,
            avatar: currentUser.avatar,
            role: isCreator ? 'host' : 'member',
            micEnabled: isMicOn,
            cameraEnabled: isVideoOn,
            joinedAt: nowIso
          }
        });
      } catch (e) {
        console.warn('Join presence error:', e);
      }
    };

    joinPresence();

    // Heartbeat sent every 15 seconds (matching 60s stale threshold)
    const heartbeatTimer = setInterval(() => {
      if (isFirestoreQuotaExceeded()) return;
      updateDoc(doc(db, 'studyRooms', roomId), {
        [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString(),
        [`presence.${currentUser.id}.isOnline`]: true
      }).catch((e) => {
        if (isQuotaExceededError(e)) setFirestoreQuotaExceeded(true);
      });
    }, 15000);

    const handleBeforeUnload = () => {
      if (isFirestoreQuotaExceeded()) return;
      updateDoc(doc(db, 'studyRooms', roomId), {
        [`presence.${currentUser.id}.isOnline`]: false,
        [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString()
      }).catch(() => {});
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);

    return () => {
      clearInterval(heartbeatTimer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      if (!isFirestoreQuotaExceeded()) {
        updateDoc(doc(db, 'studyRooms', roomId), {
          [`presence.${currentUser.id}.isOnline`]: false,
          [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString()
        }).catch(() => {});
      }
    };
  }, [roomId, currentUser.id, isCreator, isMemberOfGroup, isCallJoined, isMicOn, isVideoOn, isHandRaised]);

  // 3. Dynamic Peer Discovery: Sync peers whenever online participants change
  useEffect(() => {
    if (!isCallJoined || !webrtcSessionRef.current) return;
    const onlineUids = onlineParticipants.map((p) => p.uid);
    void webrtcSessionRef.current.syncPeers(onlineUids).catch(error => {
      console.warn('Peer synchronization failed:', error);
      setCallError('Қатысушылармен байланысу мүмкін болмады. Қайта қосылып көріңіз.');
    });
  }, [onlineParticipants.map((p) => p.uid).join(','), isCallJoined]);

  // 4. Host Disconnect Failover: Triggered only when host is offline > 60s
  useEffect(() => {
    if (!room || !onlineParticipants || onlineParticipants.length === 0) return;

    const hostUid = room.hostId || room.creatorUid;
    const hostPresence = room.presence?.[hostUid];
    const isHostActive =
      hostPresence &&
      hostPresence.isOnline !== false &&
      Date.now() - new Date(hostPresence.lastSeen || 0).getTime() < 60000;

    // If host has disconnected, pick deterministic candidate
    if (!isHostActive) {
      const candidates = onlineParticipants
        .filter((p) => p.uid !== hostUid && p.isOnline !== false)
        .sort((a, b) => a.uid.localeCompare(b.uid));

      if (candidates.length > 0 && candidates[0].uid === currentUser.id) {
        updateDoc(doc(db, 'studyRooms', roomId), {
          hostId: currentUser.id,
          hostName: currentUser.name,
          [`presence.${currentUser.id}.role`]: 'creator',
          [`participants.${currentUser.id}.role`]: 'host'
        }).catch(() => {});

        addDoc(collection(db, 'studyRooms', roomId, 'messages'), {
          senderId: 'system',
          senderName: 'Жүйе',
          senderAvatar: '👑',
          text: `👑 Хост байланыстан шықты. Бөлме басқаруы жаңа хостқа (${currentUser.name}) берілді!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'system'
        }).catch(() => {});
      }
    }
  }, [room?.hostId, room?.creatorUid, room?.presence, onlineParticipants, currentUser.id, currentUser.name, roomId]);

  // 5. Synchronized Live Timer
  useEffect(() => {
    if (!room?.activeTimer) return;
    const { isRunning, durationMinutes, startedAt, endsAt } = room.activeTimer;

    if (!isRunning || !startedAt) {
      setTimerSecondsLeft((durationMinutes || 25) * 60);
      return;
    }

    const interval = setInterval(() => {
      const nowMs = Date.now();
      const endMs = endsAt
        ? new Date(endsAt).getTime()
        : new Date(startedAt).getTime() + (durationMinutes || 25) * 60 * 1000;
      const diffSeconds = Math.max(0, Math.floor((endMs - nowMs) / 1000));

      setTimerSecondsLeft(diffSeconds);

      if (diffSeconds === 0) {
        clearInterval(interval);
        safePlaySound('playFocusComplete');
        confetti({ particleCount: 50, spread: 80, origin: { y: 0.6 } });
        addXpNotification(40, 'Оқу сессиясы сәтті аяқталды! +40 XP 🎉');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [room?.activeTimer]);

  // 6. Subscribe to Real-time Room Messages
  useEffect(() => {
    if (!roomId) return;
    const messagesCol = collection(db, 'studyRooms', roomId, 'messages');
    const q = query(messagesCol, orderBy('timestamp', 'asc'), limit(50));

    let firstSnapshot = true;
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: StudyRoomMessage[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<StudyRoomMessage, 'id'>) });
      });
      setMessages(list);

      // Other people's reactions float over the stage (own ones float on click).
      if (!firstSnapshot) {
        snapshot.docChanges().forEach((change) => {
          const m = change.doc.data() as StudyRoomMessage;
          if (change.type === 'added' && m.type === 'reaction' && m.senderId !== currentUser.id) floatReaction(m.text, m.senderName);
        });
      }
      firstSnapshot = false;

      // Increment unread count if sidebar is closed
      if (!isSidebarOpen) {
        setUnreadChatCount((prev) => prev + 1);
      }

      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return () => unsubscribe();
  }, [roomId, isSidebarOpen]);

  // 7. Join Call via PreJoinScreen
  const handleStartOrJoinCall = async (options: RoomJoinOptions = { videoEnabled: isVideoOn, audioEnabled: isMicOn }) => {
    if (joinInFlight.current || isCallJoined) return;
    joinInFlight.current = true; setJoining(true); setCallError(''); unlockSound();
    try {
      safePlaySound('playChime');
      setIsVideoOn(options.videoEnabled);
      setIsMicOn(options.audioEnabled);

      const session = new WebRTCCallSession(
        roomId,
        currentUser.id,
        (updatedStreams) => {
          setRemoteStreams(new Map(updatedStreams));
        },
        (peerId, state) => {
          const mode = getCachedIceMode();
          setPeerStates(current => ({ ...current, [peerId]: state }));
          setConnectionStatusText(
            state === 'connected'
              ? (mode === 'turn-enabled' ? 'Қосылған (TURN)' : 'Қосылған (STUN)')
              : state === 'connecting'
              ? 'Жалғануда...'
              : state === 'failed'
              ? 'Байланыс орнамады'
              : 'Дайын'
          );
          if (state === 'failed') setCallError(CALL_BLOCKED_MESSAGE);
          if (state === 'connected') setCallError(current => (current === CALL_BLOCKED_MESSAGE ? '' : current));
        }
      );
      webrtcSessionRef.current = session;

      const stream = await session.initLocalMedia(
        options.videoEnabled,
        options.audioEnabled,
        options.videoDeviceId,
        options.audioDeviceId
      );
      if (!callMounted.current || webrtcSessionRef.current !== session) { stream.getTracks().forEach(track => track.stop()); session.destroy(); return; }
      const camera = stream.getVideoTracks().some(track => track.enabled && track.readyState === 'live');
      const mic = stream.getAudioTracks().some(track => track.enabled && track.readyState === 'live');
      setLocalStream(stream); setIsVideoOn(camera); setIsMicOn(mic);
      if (!camera && !mic) setCallError('Камера мен микрофон қолжетімсіз. Тыңдаушы ретінде қосылдыңыз.');

      // Initialize peer connections
      const otherPeers = onlineParticipants
        .map((p) => p.uid)
        .filter((uid) => uid !== currentUser.id);
      await session.syncPeers(otherPeers);

      if (!callMounted.current || webrtcSessionRef.current !== session) { session.destroy(); return; }
      // Update Firestore room status
      await updateDoc(doc(db, 'studyRooms', roomId), {
        'callState.isCallActive': true,
        [`presence.${currentUser.id}.cameraEnabled`]: camera,
        [`presence.${currentUser.id}.micEnabled`]: mic,
        [`presence.${currentUser.id}.isOnline`]: true,
        [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString()
      });

      if (!callMounted.current || webrtcSessionRef.current !== session) { session.destroy(); return; }
      setIsCallJoined(true); safePlaySound('playCallJoin');
      addXpNotification(15, 'Бейнеқоңырауға қосылдыңыз! 🎥');
    } catch (err) {
      console.warn('Join call error:', err);
      webrtcSessionRef.current?.destroy(); webrtcSessionRef.current = null;
      setLocalStream(null); setRemoteStreams(new Map()); setIsCallJoined(false);
      setCallError('Қоңырауға қосылу мүмкін болмады. Қайта қосылып көріңіз.');
    } finally { joinInFlight.current = false; if (callMounted.current) setJoining(false); }
  };

  // Leave Call
  const handleLeaveCall = () => {
    safePlaySound('playBip');
    if (webrtcSessionRef.current) {
      webrtcSessionRef.current.destroy();
      webrtcSessionRef.current = null;
    }
    setLocalStream(null); setSharedStream(null); setIsScreenSharing(false); setPinned(null); setConnectionStatusText('Дайын');
    setRemoteStreams(new Map()); setPeerStates({});
    setIsCallJoined(false);

    updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.cameraEnabled`]: false,
      [`presence.${currentUser.id}.micEnabled`]: false
    }).catch(() => {});
  };

  // Main's async track lifecycle supports enabling devices after audio-only/listen-only join.
  const toggleMedia = async (kind: 'mic' | 'camera') => {
    const session = webrtcSessionRef.current;
    if (!session || mediaBusy) return;
    setMediaBusy(true); setCallError('');
    try {
      const next = kind === 'mic' ? !isMicOn : !isVideoOn;
      const success = await (kind === 'mic' ? session.setMicrophoneEnabled(next) : session.setCameraEnabled(next));
      if (!callMounted.current || webrtcSessionRef.current !== session) return;
      if (!success) { setCallError('Құрылғыны қосу мүмкін болмады. Браузер рұқсаттарын тексеріңіз.'); return; }
      if (kind === 'mic') setIsMicOn(next); else setIsVideoOn(next);
      await updateDoc(doc(db, 'studyRooms', roomId), { [`presence.${currentUser.id}.${kind === 'mic' ? 'micEnabled' : 'cameraEnabled'}`]: next });
    } catch (error) { console.warn('Media control failed:', error); setCallError('Медиа күйін жаңарту мүмкін болмады.'); }
    finally { if (callMounted.current) setMediaBusy(false); }
  };
  const handleToggleMic = () => toggleMedia('mic');
  const handleToggleCamera = () => toggleMedia('camera');

  const handleToggleScreenShare = async () => {
    if (!isScreenSharing) {
      const displayStream = await webrtcSessionRef.current?.startScreenShare();
      if (displayStream) {
        setIsScreenSharing(true); setSharedStream(displayStream);
        displayStream.getVideoTracks()[0]?.addEventListener('ended', () => { setIsScreenSharing(false); setSharedStream(null); setPinned(null); }, { once: true });
        setSpotlightUid(currentUser.id);
        addXpNotification(10, 'Экран көрсету қосылды! 🖥️');
      }
    } else {
      await webrtcSessionRef.current?.stopScreenShare();
      setIsScreenSharing(false); setSharedStream(null);
      setSpotlightUid(null);
    }
  };

  const handleToggleHandRaise = async () => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    safePlaySound('playChime');

    await updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.handRaised`]: next
    });

    if (next) {
      await addDoc(collection(db, 'studyRooms', roomId, 'messages'), {
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar || '👤',
        text: `🙋 ${currentUser.name} қол көтерді!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'system'
      });
    }
  };

  const handleTriggerReaction = (emoji: string) => {
    floatReaction(emoji);
    setReactionsOpen(false);
    safePlaySound('playBip');

    addDoc(collection(db, 'studyRooms', roomId, 'messages'), {
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar || '👤',
      text: emoji,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'reaction'
    }).catch(() => {});
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText.trim();
    setInputText('');

    try {
      await addDoc(collection(db, 'studyRooms', roomId, 'messages'), {
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar || '👤',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'chat'
      });
    } catch (e) {
      console.warn('Send message error:', e);
    }
  };

  const handleCopyCode = async () => {
    if (!room?.joinCode && !room?.code) return;
    const code = room.joinCode || room.code;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      addXpNotification(5, 'Бөлме коды көшірілді! 📋');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (e) {}
  };

  const handleCopyLink = async () => {
    const code = room?.joinCode || room?.code || roomId;
    const url = `${window.location.origin}/?room=${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      addXpNotification(10, 'Сілтеме көшірілді! 🔗');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (e) {}
  };

  const handleSendToGroupChat = async () => {
    if (!currentGroup?.id || !(room?.joinCode || room?.code)) return;
    try {
      await sendChatMessage(
        `🎓 ${currentUser.name} Study Room ашты!\n«Бірге оқуға қосыл: ${room.name}»\nRoom code: ${room.joinCode || room.code}\n👥 ${onlineParticipants.length} адам оқуда\n[Қосылу: ${room.joinCode || room.code}]`
      );
      setHasSentGroupInvite(true);
      addXpNotification(15, 'Сквад чатына шақыру жіберілді! 💬');
      triggerCelebration();
    } catch (e) {}
  };


  const handleStartTimer = async (minutes: number) => {
    if (!isCreator) return;
    const now = new Date();
    const endsAt = new Date(now.getTime() + minutes * 60 * 1000).toISOString();

    await updateDoc(doc(db, 'studyRooms', roomId), {
      activeTimer: {
        durationMinutes: minutes,
        isRunning: true,
        startedAt: now.toISOString(),
        endsAt
      }
    });
    safePlaySound('playSuccess');
    addXpNotification(10, `Синхронды ${minutes} мин таймер басталды! ⏱️`);
  };

  const handleSwitchActivity = async (mode: any) => {
    try {
      await updateDoc(doc(db, 'studyRooms', roomId), {
        activeMode: mode
      });
      safePlaySound('playChime');
    } catch (e) {
      setCallError('Режимді ауыстыру мүмкін болмады. Қайта көріңіз.');
      console.warn('Switch activity updateDoc error:', e);
    }
  };

  const handleCloseAndDiscardCall = async () => {
    try {
      if (localStream) {
        localStream.getTracks().forEach((t) => t.stop());
        setLocalStream(null);
      }
      if (webrtcSessionRef.current) {
        webrtcSessionRef.current.destroy();
        webrtcSessionRef.current = null;
      }
      setShowCloseModal(false);
      await deleteDoc(doc(db, 'studyRooms', roomId)).catch(() => {});
    } catch (err) {
      console.warn('Error closing call:', err);
    } finally {
      safePlaySound('playChime');
      onLeave();
    }
  };

  const handleLeaveRoom = async () => {
    try {
      if (localStream) {
        localStream.getTracks().forEach((t) => t.stop());
        setLocalStream(null);
      }
      if (webrtcSessionRef.current) {
        webrtcSessionRef.current.destroy();
        webrtcSessionRef.current = null;
      }
      setShowCloseModal(false);

      const remainingOnline = onlineParticipants.filter((p) => p.uid !== currentUser.id);
      if (remainingOnline.length === 0) {
        await deleteDoc(doc(db, 'studyRooms', roomId)).catch(() => {});
      } else {
        await updateDoc(doc(db, 'studyRooms', roomId), {
          [`presence.${currentUser.id}.isOnline`]: false,
          [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString()
        }).catch(() => {});
      }
    } catch (err) {
      console.warn('Leave room error:', err);
    } finally {
      onLeave();
    }
  };

  const handleEndRoomSession = async () => {
    const durationMin =
      Math.round((Date.now() - new Date(room?.createdAt || Date.now()).getTime()) / 60000) || 25;
    const summary: StudySessionSummary = {
      id: `summary-${Date.now()}`,
      roomId,
      durationMinutes: durationMin,
      questionsAnswered: 20,
      correctAnswers: 16,
      mistakesCount: 4,
      xpEarned: 75,
      topicsStudied: [room?.topic || 'Қазақстан тарихы', 'Маңызды даталар', 'Тұлғалар'],
      personalContribution: `${currentUser.name} белсенді қатысты`,
      squadContribution: `${onlineParticipants.length} оқушы бірге оқыды`,
      recommendedTopics: ['Қазақ хандығы', 'Ұлы Жібек жолы'],
      endedAt: new Date().toISOString()
    };

    setSessionSummary(summary);
    addXpNotification(75, 'Оқу сессиясы сақталды! +75 XP 📊');
    triggerCelebration();

    await updateDoc(doc(db, 'studyRooms', roomId), {
      status: 'ended'
    });
  };

  // Call hotkeys: M mic, V camera, H hand, C chat. Only on the call stage (games use letter
  // keys for answers), never while typing or with modifiers.
  const hotkeys = useRef<(key: string) => boolean>(() => false);
  hotkeys.current = (key) => {
    if (key === 'escape') { if (!showCloseModal && !reactionsOpen) return false; setShowCloseModal(false); setReactionsOpen(false); return true; }
    if (!isCallJoined || stage !== 'call' || showCloseModal) return false;
    if (key === 'm') void handleToggleMic();
    else if (key === 'v') void handleToggleCamera();
    else if (key === 'h') void handleToggleHandRaise();
    else if (key === 'c') { setSidebar((s) => (s === 'chat' ? null : 'chat')); setUnreadChatCount(0); }
    else return false;
    return true;
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = e.key === 'Escape' ? 'escape' : ({ KeyM: 'm', KeyV: 'v', KeyH: 'h', KeyC: 'c' } as Record<string, string>)[e.code];
      if (key && hotkeys.current(key)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[500px] rounded-3xl bg-slate-950 border border-slate-800 text-center flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-bold text-slate-300">Study Room жүктелуде...</span>
      </div>
    );
  }

  // Error state
  if (roomError || !room) {
    return (
      <div className="p-12 rounded-3xl bg-slate-950 border border-slate-800 text-center space-y-4 max-w-lg mx-auto mt-10">
        <span className="text-4xl">⚠️</span>
        <h3 className="text-lg font-bold text-white">Study Room қолжетімді емес</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">{roomError}</p>
        <button
          onClick={onLeave}
          className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Бөлмелер тізіміне қайту</span>
        </button>
      </div>
    );
  }

  // Security guard for group calls
  if (isGroupRoom && !isMemberOfGroup) {
    return (
      <div className="p-8 sm:p-12 rounded-3xl bg-slate-950 border border-amber-500/30 text-center max-w-lg mx-auto space-y-6 shadow-2xl mt-10">
        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-wider">
            Тек топ мүшелеріне арналған
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white">Бұл топтық бейнеқоңырау</h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Бұл видеоқоңырау тек <strong>«{room.groupName || 'топ'}»</strong> сквадының мүшелері арасында ғана
            өтеді.
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-left">
          <label className="block text-xs font-bold text-slate-300">
            Осы топтың шақыру кодын енгізіп қосылыңыз:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={joinSquadCode}
              onChange={(e) => setJoinSquadCode(e.target.value.toUpperCase())}
              placeholder="Мысалы: KOKTUMA-26"
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm uppercase focus:outline-none focus:border-amber-500"
            />
            <button
              onClick={handleJoinSquadInRoom}
              disabled={isJoiningSquad || !joinSquadCode.trim()}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              {isJoiningSquad ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Топқа кіру</span>}
            </button>
          </div>
          {joinSquadError && <p className="text-xs text-rose-400 font-semibold">{joinSquadError}</p>}
        </div>
        <button
          onClick={onLeave}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
        >
          ← Артқа шығу
        </button>
      </div>
    );
  }

  const activeMode = room.activeMode || 'study';
  const roomCode = room.joinCode || room.code;
  const pad = (n: number) => n.toString().padStart(2, '0');
  const clock = (s: number) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  const elapsed = callStartedAt ? Math.max(0, Math.floor((now - callStartedAt) / 1000)) : 0;
  const elapsedText = elapsed >= 3600 ? `${Math.floor(elapsed / 3600)}:${clock(elapsed % 3600)}` : clock(elapsed);
  const peers = onlineParticipants
    .filter((p) => p.uid !== currentUser.id)
    .sort((a, b) => Number(b.uid === pinned) - Number(a.uid === pinned));
  // A running game puts its main person on the stage: the hot-seat sitter, the teacher,
  // or the buzzer/active player in the older modes. Survival has no single star.
  const aq = room.activeQuiz;
  const gameLive = !!aq && aq.status === 'in_progress';
  const gameSpot: string | undefined = !gameLive ? undefined
    : aq!.gameMode === 'hotseat' ? aq!.hs?.seatUid
    : aq!.gameMode === 'teacher' ? (aq!.tc?.teacherUid || aq!.teacherPlayerId || aq!.teacherStudentId)
    : aq!.gameMode === 'quiz' ? undefined
    : (aq!.currentActivePlayerId || aq!.hotSeatStudentId);
  const spotlightUid = pinned || gameSpot;
  const gameBadge = (uid: string): string | undefined => {
    if (!gameLive) return undefined;
    if (aq!.gameMode === 'hotseat') return aq!.hs?.seatUid === uid ? '🔥 Орындықта' : aq!.hs?.askerUid === uid ? '❓ Сұрайды' : undefined;
    if (aq!.gameMode === 'teacher') return aq!.tc?.teacherUid === uid ? '✏️ Мұғалім' : aq!.tc?.calledUid === uid ? '🙋 Жауап береді' : undefined;
    if (aq!.gameMode === 'quiz' && aq!.sv?.phase && aq!.sv.phase !== 'ready') {
      const l = aq!.sv.lives?.[uid];
      return typeof l === 'number' ? (l > 0 ? '❤️'.repeat(l) : '💀 Шықты') : undefined;
    }
    return undefined;
  };
  const gameLabel = !gameLive ? '' : aq!.gameMode === 'hotseat' ? `🔥 Ыстық орындық${aq!.hs?.seatUid ? ` · ${onlineParticipants.find((p) => p.uid === aq!.hs?.seatUid)?.name || ''} орындықта` : ''}`
    : aq!.gameMode === 'teacher' ? '✏️ Мен мұғаліммін · сабақ жүріп жатыр'
    : aq!.gameMode === 'quiz' ? `💀 Ең ақылды аман қалады · раунд ${(aq!.sv?.round || 0) + 1}`
    : '🎮 Ойын жүріп жатыр';
  // Tiles in the grid: you, the others, or the invite seat while you are alone.
  const tileCount = 1 + Math.max(1, peers.length);
  // Stage only while the pinned person is still here (a pin on someone who left falls back to the grid).
  const pinnedHere = pinned === currentUser.id || peers.some((p) => p.uid === pinned);
  const spotHere = !!gameSpot && (gameSpot === currentUser.id || peers.some((p) => p.uid === gameSpot)) && tileCount > 2;
  const layout = pinnedHere || sharedStream || spotHere ? 'stage' : 'grid';
  const roomKind = room.roomType === 'solo_dating' ? 'Танысу бөлмесі' : `Сквад · ${room.groupName || currentGroup?.name || 'топ'}`;
  const panelTitle = sidebar === 'people' ? 'Қатысушылар' : sidebar === 'activities' ? 'Бірге не істейміз?' : 'Бөлме чаты';
  const activityProps = {
    room,
    players: onlineParticipants.map((p) => ({ uid: p.uid, name: p.name || 'Оқушы', avatar: p.avatar })),
    me: { uid: currentUser.id, name: currentUser.name || 'Оқушы', avatar: currentUser.avatar },
    isHost: isCreator,
    onXp: addXpNotification
  };
  const toggleSidebar = (tab: 'chat' | 'people' | 'activities') => {
    setSidebar(sidebar === tab ? null : tab);
    if (tab === 'chat') setUnreadChatCount(0);
  };

  return (
    <div
      className="squad-room"
      data-stage={stage}
      data-panel={sidebar || 'none'}
      data-joined={isCallJoined}
      data-layout={layout}
      data-count={Math.min(tileCount, 6)}
      onPointerDownCapture={unlockSound}
      onKeyDownCapture={unlockSound}
    >
      <header className="sr-top">
        <button className="sr-icon" onClick={handleLeaveRoom} aria-label="Бөлмеден шығу" title="Бөлмеден шығу">
          <ArrowLeft size={18} />
        </button>
        <div className="sr-title">
          <span className="sr-kicker">
            <span className="sr-live-dot" data-on={isCallJoined} />
            {isCallJoined ? <>LIVE <b>{elapsedText}</b></> : 'SQUAD LIVE'}
            <span className="sr-kind">{room.roomType === 'solo_dating' ? <Heart size={12} /> : <Users size={12} />}{roomKind}</span>
          </span>
          <h2>{room.name}</h2>
        </div>
        <div className="sr-top-tools">
          <div className="sr-timer" role="group" aria-label="Ортақ таймер">
            <Clock size={15} />
            <span className="sr-timer-value">{clock(timerSecondsLeft)}</span>
            {isCreator && (
              <span className="sr-timer-presets">
                {[25, 45, 60].map((m) => (
                  <button key={m} onClick={() => handleStartTimer(m)} aria-label={`${m} минуттық таймерді бастау`}>{m}</button>
                ))}
              </span>
            )}
          </div>
          <button className="sr-code" onClick={handleCopyCode} aria-label={`Бөлме кодын көшіру: ${roomCode}`} title="Кодты көшіру">
            {roomCode}{copiedCode ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <SoundSettingsControl />
          {isCreator && (
            <button className="sr-icon" onClick={handleEndRoomSession} aria-label="Сессияны аяқтап, есепті көру" title="Сессия есебі">
              <CheckCircle2 size={18} />
            </button>
          )}
        </div>
      </header>

      <p className="sr-status" role="status">
        <Radio size={13} /> {connectionStatusText} · {onlineParticipants.length} қатысушы
      </p>
      {callError && <div className="sr-notice" role="alert">{callError}</div>}
      {!isCallJoined && (
        <RoomPrejoin
          name={currentUser.name || 'Оқушы'}
          avatar={currentUser.avatar}
          roomName={room.name}
          others={peers.map((p) => ({ uid: p.uid, name: p.name || 'Оқушы', avatar: p.avatar }))}
          joining={joining}
          mic={isMicOn}
          camera={isVideoOn}
          onMic={() => setIsMicOn((v) => !v)}
          onCamera={() => setIsVideoOn((v) => !v)}
          onJoin={handleStartOrJoinCall}
        />
      )}

      <nav className="sr-navigation" aria-label="Бөлме көрінісі">
        <div className="sr-seg">
          <button aria-pressed={stage === 'call'} onClick={() => setStage('call')}><Video size={16} /> Қоңырау</button>
          <button aria-pressed={stage === 'activity'} onClick={() => setStage('activity')}><Zap size={16} /> Бірге оқу</button>
        </div>
        <div className="sr-seg sr-seg-panels">
          <button aria-expanded={sidebar === 'chat'} aria-controls="sr-panel" onClick={() => toggleSidebar('chat')}>
            <MessageSquare size={16} /> <span>Чат</span>
            {unreadChatCount > 0 && sidebar !== 'chat' && <b className="sr-badge" aria-label={`${unreadChatCount} оқылмаған`}>{unreadChatCount > 9 ? '9+' : unreadChatCount}</b>}
          </button>
          <button aria-expanded={sidebar === 'people'} aria-controls="sr-panel" onClick={() => toggleSidebar('people')}>
            <Users size={16} /> <span>Адамдар</span> <b className="sr-count">{onlineParticipants.length}</b>
          </button>
          <button aria-expanded={sidebar === 'activities'} aria-controls="sr-panel" onClick={() => toggleSidebar('activities')}>
            <Sparkles size={16} /> <span>Режимдер</span>
          </button>
        </div>
      </nav>

      <div className="sr-workspace">
        <section className="sr-videos" aria-label="Қатысушылар бейнесі">
          {gameLive && stage === 'call' && (
            <button className="sr-gamebar" data-mode={aq!.gameMode} onClick={() => setStage('activity')}>
              <span className="sr-live-dot" data-on="true" /> <span>{gameLabel}</span> <b>Ойынға өту <Zap size={14} /></b>
            </button>
          )}
          {sharedStream && (
            <div className="sr-share">
              <MediaStreamTile stream={sharedStream} muted />
              <span><Monitor size={14} /> Сіз экранды көрсетіп тұрсыз</span>
            </div>
          )}
          <div className="sr-video-grid">
            <RoomParticipant
              name={currentUser.name + ' · Сіз'}
              avatar={currentUser.avatar}
              stream={localStream || undefined}
              local
              tone={SR_TONES[0]}
              camera={isVideoOn && isCallJoined}
              mic={isMicOn && isCallJoined}
              hand={isHandRaised}
              active={spotlightUid === currentUser.id}
              badge={gameBadge(currentUser.id)}
              onPin={() => setPinned(pinned === currentUser.id ? null : currentUser.id)}
            />
            {peers.map((peer, i) => (
              <RoomParticipant
                key={peer.uid}
                name={peer.name}
                avatar={peer.avatar}
                stream={remoteStreams.get(peer.uid)?.stream}
                tone={SR_TONES[(i + 1) % SR_TONES.length]}
                camera={peer.cameraEnabled !== false}
                mic={peer.micEnabled !== false}
                hand={peer.handRaised}
                active={spotlightUid === peer.uid}
                badge={gameBadge(peer.uid)}
                connecting={isCallJoined && peerStates[peer.uid] !== 'connected' && peerStates[peer.uid] !== 'failed'}
                failed={isCallJoined && peerStates[peer.uid] === 'failed'}
                onPin={() => setPinned(pinned === peer.uid ? null : peer.uid)}
              />
            ))}
            {peers.length === 0 && roomCode && (
              <RoomInviteSeat code={roomCode} copiedCode={copiedCode} copiedLink={copiedLink} onCopyCode={handleCopyCode} onCopyLink={handleCopyLink} />
            )}
          </div>
        </section>

        <div className="sr-activity" hidden={stage !== 'activity'}>
          {/* Section 23: "Не істейміз?" Activity Switcher */}
          <div className="sr-modebar" role="group" aria-label="Не істейміз?">
            {[
              { id: 'hotseat', label: 'Ыстық орындық', icon: Flame },
              { id: 'quiz', label: 'Ең ақылды аман қалады', icon: Trophy },
              { id: 'teacher', label: 'Мен мұғаліммін', icon: GraduationCap },
              { id: 'whoknows', label: 'Кім бірінші?', icon: Zap },
              { id: 'focus', label: 'Focus Sprint', icon: Clock },
              { id: 'battle', label: 'Battle', icon: Swords },
              { id: 'study', label: 'Материал оқу', icon: BookOpen },
              { id: 'feynman', label: 'Feynman 60с', icon: Clock },
              { id: 'friend_q', label: 'Досыңа сұрақ', icon: HelpCircle }
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.id}
                  aria-pressed={activeMode === act.id}
                  onClick={() => { handleSwitchActivity(act.id); setStage('activity'); }}
                >
                  <Icon size={15} />
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Activity Rendering */}
          {['focus', 'sprint'].includes(activeMode) ? (
            <FocusSprint {...activityProps} secondsLeft={timerSecondsLeft} onStart={(m) => { handleStartTimer(m); safePlaySound('playFocusStart'); }} />
          ) : room.activeQuiz && (!room.activeQuiz.gameMode || !room.activeQuiz.status) && ['quiz', 'hotseat', 'whoknows', 'teacher'].includes(activeMode) ? (
            <GameStage room={room} activeMode={activeMode} onlineParticipants={onlineParticipants} currentUserId={currentUser.id} currentUserName={currentUser.name || 'Оқушы'} currentUserAvatar={currentUser.avatar} isHost={isCreator} onCloseGame={() => handleSwitchActivity('study')} onSpotlightUidChange={setPinned} onSwitchMode={handleSwitchActivity} onAddXp={addXpNotification} />
          ) : ['quiz', 'hotseat', 'whoknows', 'teacher', 'battle'].includes(activeMode) ? (
            <StudyRoomGameSuite
              room={room}
              activeMode={activeMode}
              onlineParticipants={onlineParticipants}
              onSwitchMode={(newMode) => handleSwitchActivity(newMode)}
              onReturnToCourse={() => {
                handleLeaveRoom();
                setActiveTab('courses');
              }}
            />
          ) : activeMode === 'feynman' ? (
            <FeynmanRound {...activityProps} materials={materials || []} />
          ) : activeMode === 'friend_q' ? (
            <FriendQuestions {...activityProps} />
          ) : (
            <SharedReading {...activityProps} materials={materials || []} />
          )}
        </div>

        <aside className="sr-sidebar" id="sr-panel" hidden={!sidebar} aria-label={panelTitle}>
          <div className="sr-panel-heading">
            <strong>{panelTitle}</strong>
            <button onClick={() => setSidebar(null)} aria-label="Панельді жабу"><X size={18} /></button>
          </div>

          {sidebar === 'people' && (
            <div className="sr-people">
              <div className="sr-invite">
                <span className="sr-eyebrow">ДОСЫҢДЫ ШАҚЫР</span>
                <button className="sr-code" onClick={handleCopyCode} aria-label={`Бөлме кодын көшіру: ${roomCode}`}>{roomCode}{copiedCode ? <Check size={14} /> : <Copy size={14} />}</button>
                <div className="sr-invite-actions">
                  <button onClick={handleCopyLink}>{copiedLink ? <Check size={15} /> : <Share2 size={15} />} {copiedLink ? 'Көшірілді' : 'Сілтеме'}</button>
                  {currentGroup?.id && (
                    <button onClick={handleSendToGroupChat} disabled={hasSentGroupInvite}><Send size={15} /> {hasSentGroupInvite ? 'Жіберілді' : 'Топ чатына'}</button>
                  )}
                </div>
              </div>
              {onlineParticipants.map((p, i) => (
                <button key={p.uid} className="sr-person" onClick={() => { setPinned(p.uid); setStage('call'); setSidebar(null); }} aria-label={`${p.name}: сахнаға шығару`}>
                  <span className="sr-person-face" data-tone={SR_TONES[i % SR_TONES.length]}><AvatarFace avatar={p.avatar} fallback={(p.name || '?').slice(0, 1)} fill /></span>
                  <strong>{p.name}{p.uid === currentUser.id && <small> · Сіз</small>}</strong>
                  {p.handRaised ? <Hand size={16} className="sr-person-hand" /> : p.micEnabled === false ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
              ))}
            </div>
          )}

          {sidebar === 'activities' && (
            <div className="sr-modes">
              {[['hotseat', 'Ыстық орындық', 'Бөтелке таңдайды, класс сұрақ қояды'], ['quiz', 'Ең ақылды аман қалады', '3 өмір, соңғы қалған жеңеді'], ['teacher', 'Мен мұғаліммін', 'Бор тақта, сұрақ, кездейсоқ оқушы'], ['battle', 'Battle', 'Білім сайысы'], ['focus', 'Focus Sprint', '25 минут ортақ зейін'], ['study', 'Материал оқу', 'Бір тақырыпты бірге талдау'], ['whoknows', 'Кім бірінші?', 'Жылдам жауап'], ['feynman', 'Feynman', '60 секундта түсіндір'], ['friend_q', 'Досыңа сұрақ', 'Сұрақпен бөлісу']].map(([id, title, desc]) => (
                <button key={id} aria-pressed={activeMode === id} onClick={() => { handleSwitchActivity(id); setStage('activity'); setSidebar(null); }}>
                  <strong>{title}</strong><span>{desc}</span><Zap size={18} />
                </button>
              ))}
            </div>
          )}

          <div className="sr-chat" hidden={sidebar !== 'chat'}>
            <div className="sr-chat-list">
              {messages.length === 0 ? (
                <p className="sr-chat-empty">Хабарламалар әзірге жоқ. Бөлмедегі достарға сәлем жаз!</p>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === currentUser.id;
                  if (msg.type === 'system') return <p key={msg.id} className="sr-msg-system">{msg.text}</p>;
                  if (msg.type === 'reaction') {
                    return (
                      <p key={msg.id} className="sr-msg-reaction" data-me={isMe}>
                        <span><AvatarFace avatar={msg.senderAvatar} /></span><b>{msg.text}</b>
                      </p>
                    );
                  }
                  return (
                    <div key={msg.id} className="sr-msg" data-me={isMe}>
                      <span className="sr-msg-face"><AvatarFace avatar={msg.senderAvatar} fill /></span>
                      <div>
                        <small><b>{isMe ? 'Сіз' : msg.senderName}</b> {msg.timestamp}</small>
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>
            <form onSubmit={handleSendMessage} className="sr-chat-form">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Хабарлама жазу..."
                aria-label="Хабарлама"
              />
              <button type="submit" aria-label="Хабарламаны жіберу" disabled={!inputText.trim()}>
                <Send size={16} />
              </button>
            </form>
          </div>
        </aside>
      </div>

      <ReactionLayer items={floaters} />

      {/* Call dock: media toggles, reactions, panels, leave */}
      {isCallJoined && (
      <div className="sr-dock" role="toolbar" aria-label="Қоңырауды басқару">
          <>
            <button className="sr-dock-btn" data-off={!isMicOn} onClick={handleToggleMic} aria-pressed={isMicOn} disabled={mediaBusy} aria-label={isMicOn ? 'Микрофонды өшіру' : 'Микрофонды қосу'} title={`${isMicOn ? 'Микрофонды өшіру' : 'Микрофонды қосу'} (M)`}>
              {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
              <small>Микрофон</small>
            </button>
            <button className="sr-dock-btn" data-off={!isVideoOn} onClick={handleToggleCamera} aria-pressed={isVideoOn} disabled={mediaBusy} aria-label={isVideoOn ? 'Камераны өшіру' : 'Камераны қосу'} title={`${isVideoOn ? 'Камераны өшіру' : 'Камераны қосу'} (V)`}>
              {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
              <small>Камера</small>
            </button>
            {typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia && (
              <button className="sr-dock-btn sr-dock-share" data-on={isScreenSharing} onClick={handleToggleScreenShare} aria-pressed={isScreenSharing} aria-label={isScreenSharing ? 'Экран көрсетуді тоқтату' : 'Экранды көрсету'} title={isScreenSharing ? 'Экран көрсетуді тоқтату' : 'Материалды көрсету'}>
                <Monitor size={20} />
                <small>Экран</small>
              </button>
            )}
            <button className="sr-dock-btn" data-on={isHandRaised} onClick={handleToggleHandRaise} aria-pressed={isHandRaised} aria-label={isHandRaised ? 'Қолды түсіру' : 'Қол көтеру'} title={`${isHandRaised ? 'Қолды түсіру' : 'Қол көтеру'} (H)`}>
              <Hand size={20} />
              <small>Қол</small>
            </button>
            <div className="sr-react">
              <button className="sr-dock-btn" data-on={reactionsOpen} onClick={() => setReactionsOpen((v) => !v)} aria-expanded={reactionsOpen} aria-controls="sr-react-menu" aria-label="Реакция жіберу">
                <Smile size={20} />
                <small>Реакция</small>
              </button>
              {reactionsOpen && (
                <div className="sr-react-menu" id="sr-react-menu" role="group" aria-label="Реакциялар">
                  {['🔥', '👏', '💡', '😂', '❓', '✅'].map((emoji) => (
                    <button key={emoji} onClick={() => handleTriggerReaction(emoji)} aria-label={`Реакция ${emoji}`}>{emoji}</button>
                  ))}
                </div>
              )}
            </div>
            <span className="sr-dock-sep" aria-hidden="true" />
            <button className="sr-dock-btn sr-dock-chat" data-on={sidebar === 'chat'} onClick={() => toggleSidebar('chat')} aria-expanded={sidebar === 'chat'} aria-controls="sr-panel" aria-label="Чат" title="Чат (C)">
              <MessageSquare size={20} />
              {unreadChatCount > 0 && sidebar !== 'chat' && <b className="sr-badge">{unreadChatCount > 9 ? '9+' : unreadChatCount}</b>}
              <small>Чат</small>
            </button>
            <button className="sr-dock-btn sr-dock-leave" onClick={() => setShowCloseModal(true)} aria-label="Қоңыраудан шығу" title="Шығу">
              <PhoneOff size={20} />
              <small>Шығу</small>
            </button>
          </>
      </div>
      )}

      {/* Leave / close confirmation */}
      {showCloseModal && (
        <div className="sr-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowCloseModal(false); }}>
          <div className="sr-modal" role="dialog" aria-modal="true" aria-labelledby="sr-close-title">
            <span className="sr-modal-icon"><PhoneOff size={26} /></span>
            <h3 id="sr-close-title">Қалай шығамыз?</h3>
            <p>Қоңыраудан ғана шықсаң, бөлмеде қалып чатты оқи бересің. Бөлмеде ешкім қалмаса, ол өшіріледі.</p>
            <div className="sr-modal-actions">
              <button autoFocus onClick={() => { setShowCloseModal(false); handleLeaveCall(); }}>
                <PhoneOff size={16} /> Қоңыраудан шығу, бөлмеде қалу
              </button>
              <button onClick={handleLeaveRoom}>
                <ArrowLeft size={16} /> Бөлмеден толық шығу
              </button>
              <button className="sr-danger" onClick={handleCloseAndDiscardCall}>
                <X size={16} /> Бөлмені барлығы үшін жабу
              </button>
              <button className="sr-ghost" onClick={() => setShowCloseModal(false)}>Қоңырауда қалу</button>
            </div>
          </div>
        </div>
      )}

      {/* Room Memory Modal (Section 24) */}
      {sessionSummary && (
        <div className="sr-modal-backdrop">
          <div className="sr-modal" role="dialog" aria-modal="true" aria-labelledby="sr-summary-title">
            <span className="sr-modal-icon sr-modal-icon--good"><CheckCircle2 size={26} /></span>
            <h3 id="sr-summary-title">Сессия аяқталды</h3>
            <p>Бүгінгі бірлескен оқу сессиясының қысқаша есебі.</p>
            <dl className="sr-summary">
              <div><dt>Ұзақтығы</dt><dd>{sessionSummary.durationMinutes} мин</dd></div>
              <div><dt>Қатысушылар</dt><dd>{onlineParticipants.length} оқушы</dd></div>
              <div><dt>Берілген XP</dt><dd>+{sessionSummary.xpEarned} XP</dd></div>
            </dl>
            <div className="sr-modal-actions">
              <button
                autoFocus
                onClick={() => {
                  setSessionSummary(null);
                  onLeave();
                }}
              >
                Жабу және басты бетке өту
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
