import React, { useState, useEffect, useRef } from 'react';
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
  ChevronUp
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
import { RoomPrejoin, RoomParticipant, SoundSettingsControl, RoomJoinOptions } from './StudyRoomChrome';
import { StudyRoomGameSuite } from './StudyRoomGameSuite';
import './studyRoom.css';

// Integrated Call & Game Components
import { GameStage } from './studyRoom/GameStage';
import { StudyRoomActivities } from './StudyRoomActivities';

interface StudyRoomViewProps {
  roomId: string;
  onLeave: () => void;
}

// Subcomponent to render MediaStream onto real HTML5 video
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
    setActiveTab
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
  const [floatingReaction, setFloatingReaction] = useState<string | null>(null);
  const [isHandRaised, setIsHandRaised] = useState<boolean>(false);
  const [showCloseModal, setShowCloseModal] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Session Summary state on room end
  const [sessionSummary, setSessionSummary] = useState<StudySessionSummary | null>(null);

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

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: StudyRoomMessage[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<StudyRoomMessage, 'id'>) });
      });
      setMessages(list);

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
        (_peerId, state) => {
          const mode = getCachedIceMode();
          setConnectionStatusText(
            state === 'connected'
              ? (mode === 'turn-enabled' ? 'Қосылған (TURN)' : 'Қосылған (STUN)')
              : state === 'connecting'
              ? 'Жалғануда...'
              : 'Дайын'
          );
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
    setRemoteStreams(new Map());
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
    setFloatingReaction(emoji);
    safePlaySound('playBip');
    setTimeout(() => setFloatingReaction(null), 2500);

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

  return (
    <div className="squad-room" data-stage={stage} data-panel={sidebar || 'none'} onPointerDownCapture={unlockSound} onKeyDownCapture={unlockSound}>
      <div className="sr-brand"><span className="sr-mark">S</span><strong>SQUAD <span>STUDY ROOM</span></strong><span className="sr-live">{connectionStatusText} · {onlineParticipants.length} қатысушы</span><SoundSettingsControl /></div>
      {callError && <div className="sr-notice" role="alert">{callError}</div>}
      {!isCallJoined && <RoomPrejoin name={currentUser.name || 'Оқушы'} avatar={currentUser.avatar} joining={joining} mic={isMicOn} camera={isVideoOn} onMic={() => setIsMicOn(v => !v)} onCamera={() => setIsVideoOn(v => !v)} onJoin={handleStartOrJoinCall} />}

      {/* Floating Reaction Animation (Section 22) */}
      {floatingReaction && (
        <div className="fixed bottom-28 right-8 z-50 pointer-events-none text-5xl animate-bounce">
          {floatingReaction}
        </div>
      )}

      {/* Top Bar: Room Title, Back, Sync Timer, Status */}
      <div className="sr-topbar">
        <div className="flex items-center gap-3">
          <button
            onClick={handleLeaveRoom}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
            title="Шығу"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              {room.roomType === 'solo_dating' ? (
                <span className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 fill-pink-500" />
                  <span>Танысу және сөйлесу бөлмесі (Жалғыздар үшін)</span>
                </span>
              ) : (
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Топтық видеоқоңырау ({room.groupName || currentGroup?.name})</span>
                </span>
              )}
              <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                {room.joinCode || room.code}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white line-clamp-1">
              {room.name}
            </h2>
          </div>
        </div>

        {/* Center: Synchronized Study Timer (Section 8) */}
        <div className="flex items-center gap-3 bg-slate-850 px-4 py-2 rounded-2xl border border-slate-800">
          <Clock className="w-4 h-4 text-amber-400" />
          <span className="font-mono font-black text-lg text-white">
            {Math.floor(timerSecondsLeft / 60)
              .toString()
              .padStart(2, '0')}
            :
            {(timerSecondsLeft % 60).toString().padStart(2, '0')}
          </span>

          {isCreator && (
            <div className="flex items-center gap-1 pl-2 border-l border-slate-700">
              {[25, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => handleStartTimer(m)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold text-slate-400 transition-all"
                >
                  {m}м
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right actions: Close Call & Session Report */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCloseModal(true)}
            className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm"
          >
            <PhoneOff className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Қоңырауды жабу</span>
          </button>
          {isCreator && (
            <button
              onClick={handleEndRoomSession}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all"
            >
              Сессия есебі 📊
            </button>
          )}
        </div>
      </div>

      {/* Section 3: INVITING FRIENDS BANNER */}
      <div className="sr-invite">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🎓</span>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Study Room: Достарыңды шақыр!
            </h3>
            <p className="text-xs text-slate-300">
              Код: <strong className="text-amber-400 font-mono tracking-wider">{room.joinCode || room.code}</strong> — достарың код арқылы бірден қосыла алады.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleCopyCode}
            className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCode ? 'Көшірілді' : 'Кодты көшіру'}</span>
          </button>

          {currentGroup?.id && (
            <button
              onClick={handleSendToGroupChat}
              disabled={hasSentGroupInvite}
              className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{hasSentGroupInvite ? 'Топқа жіберілді' : 'Топқа жіберу'}</span>
            </button>
          )}

          <button
            onClick={handleCopyLink}
            className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Көшірілді' : 'Сілтемені бөлісу'}</span>
          </button>
        </div>
      </div>

      <nav className="sr-navigation" aria-label="Бөлме көрінісі">
        <button aria-pressed={stage === 'call'} onClick={() => setStage('call')}><Video size={17}/> Қоңырау</button>
        <button aria-pressed={stage === 'activity'} onClick={() => setStage('activity')}><Zap size={17}/> Бірге оқу</button>
        <span />
        {(['chat','people','activities'] as const).map((tab,i) => <button key={tab} aria-label={['Чат','Қатысушылар','Режимдер'][i]} aria-expanded={sidebar === tab} aria-controls="sr-panel" onClick={() => { setSidebar(sidebar === tab ? null : tab); if (tab === 'chat') setUnreadChatCount(0); }}>{['Чат','Қатысушылар','Режимдер'][i]}{tab === 'chat' && unreadChatCount > 0 && <span aria-label="Оқылмаған"> {unreadChatCount}</span>}</button>)}
      </nav>
      <div className="sr-workspace">
        <section className="sr-videos" aria-label="Қатысушылар бейнесі">
          {sharedStream && <div className="sr-share"><MediaStreamTile stream={sharedStream} muted/><span>Сіздің экраныңыз</span></div>}
          <div className="sr-video-grid">
            <RoomParticipant name={currentUser.name + ' · Сіз'} avatar={currentUser.avatar} stream={localStream || undefined} local camera={isVideoOn && isCallJoined} mic={isMicOn && isCallJoined} hand={isHandRaised} active={pinned === currentUser.id} onPin={() => setPinned(pinned === currentUser.id ? null : currentUser.id)} />
            {onlineParticipants.filter(p => p.uid !== currentUser.id).sort((a,b) => Number(b.uid === pinned) - Number(a.uid === pinned)).map(peer => <RoomParticipant key={peer.uid} name={peer.name} avatar={peer.avatar} stream={remoteStreams.get(peer.uid)?.stream} camera={peer.cameraEnabled !== false} mic={peer.micEnabled !== false} hand={peer.handRaised} active={pinned === peer.uid || (room.activeQuiz?.gameMode === 'teacher' ? (room.activeQuiz?.teacherPlayerId || room.activeQuiz?.teacherStudentId) : (room.activeQuiz?.currentActivePlayerId || room.activeQuiz?.hotSeatStudentId)) === peer.uid} connecting={isCallJoined && !remoteStreams.has(peer.uid)} onPin={() => setPinned(pinned === peer.uid ? null : peer.uid)} />)}
          </div>
        </section>
        {/* CENTER COLUMN: Current Study Activity (Hero Area - 6 Cols) */}
        <div className="sr-activity" hidden={stage !== 'activity'}>
          {/* Section 23: "Не істейміз?" Activity Switcher */}
          <div className="sr-modebar">
            <div className="flex items-center gap-1.5 min-w-max">
              <span className="text-xs font-black text-slate-400 uppercase tracking-wider px-2">
                Не істейміз?
              </span>
              {[
                { id: 'focus', label: 'Focus Sprint', icon: Clock },
                { id: 'hotseat', label: 'Hot Seat', icon: Flame },
                { id: 'whoknows', label: '⚡ Кто бірінші?', icon: Zap },
                { id: 'teacher', label: '👨‍🏫 Мен мұғаліммін', icon: GraduationCap },
                { id: 'quiz', label: '🏆 Квиз-сайыс', icon: Trophy },
                { id: 'battle', label: '⚔️ Battle', icon: Swords },
                { id: 'study', label: 'Материал оқу', icon: BookOpen },
                { id: 'feynman', label: 'Feynman 60с', icon: Clock },
                { id: 'friend_q', label: 'Досыңа сұрақ', icon: HelpCircle }
              ].map((act) => {
                const Icon = act.icon;
                const isCurrent = activeMode === act.id;
                return (
                  <button
                    key={act.id}
                    onClick={() => { handleSwitchActivity(act.id); setStage('activity'); }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      isCurrent
                        ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20 scale-100'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{act.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Activity Rendering */}
          {['focus', 'sprint'].includes(activeMode) ? <div className="sr-focus"><span className="sr-eyebrow">FOCUS SPRINT</span><h2>Бірге зейін қояйық.</h2><p>Микрофонды өшіріп, бір мақсатқа көңіл бөліңіз.</p><strong>{Math.floor(timerSecondsLeft / 60).toString().padStart(2,'0')}:{(timerSecondsLeft % 60).toString().padStart(2,'0')}</strong>{isCreator && <button onClick={() => { handleStartTimer(25); safePlaySound('playFocusStart'); }}>25 минут бастау</button>}</div> : room.activeQuiz && (!room.activeQuiz.gameMode || !room.activeQuiz.status) && ['quiz','hotseat','whoknows','teacher'].includes(activeMode) ? (
            <GameStage room={room} activeMode={activeMode} onlineParticipants={onlineParticipants} currentUserId={currentUser.id} currentUserName={currentUser.name || 'Оқушы'} currentUserAvatar={currentUser.avatar} isHost={isCreator} onCloseGame={() => handleSwitchActivity('study')} onSpotlightUidChange={setPinned} onSwitchMode={handleSwitchActivity} onAddXp={addXpNotification}/>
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
          ) : (
            <StudyRoomActivities
              room={room}
              activeActivity={activeMode as any}
              onActivityChange={(newAct) => handleSwitchActivity(newAct)}
              onlineParticipants={onlineParticipants}
            />
          )}
        </div>

        {/* RIGHT COLUMN: Squad Chat & Reactions (3 Cols - Section 20, 22) */}
        <div className="sr-sidebar" id="sr-panel" hidden={!sidebar}>
          <div className="sr-panel-heading"><strong>{sidebar === 'people' ? 'Қатысушылар' : sidebar === 'activities' ? 'Бірге не істейміз?' : 'Бөлме чаты'}</strong><button onClick={() => setSidebar(null)} aria-label="Панельді жабу">×</button></div>
          {sidebar === 'people' && <div className="sr-people">{onlineParticipants.map(p => <button key={p.uid} onClick={() => { setPinned(p.uid); setStage('call'); setSidebar(null); }}><span>{p.avatar}</span><strong>{p.name}</strong>{p.handRaised ? <Hand size={16}/> : p.micEnabled === false ? <MicOff size={16}/> : <Mic size={16}/>}</button>)}</div>}
          {sidebar === 'activities' && <div className="sr-modes">{[['quiz','Quiz Arena','Барлығы бірге жауап береді'],['hotseat','Hot Seat','Кезекпен түсіндіріп жауап беру'],['teacher','Teacher Mode','Үйрет, талқыла, бағала'],['battle','Battle','Білім сайысы'],['focus','Focus Sprint','25 минут ортақ зейін'],['study','Материал оқу','Бір тақырыпты бірге талдау'],['whoknows','Кім бірінші?','Жылдам жауап'],['feynman','Feynman','60 секундта түсіндір'],['friend_q','Досыңа сұрақ','Сұрақпен бөлісу']].map(([id,title,desc]) => <button key={id} onClick={() => { handleSwitchActivity(id); setStage('activity'); setSidebar(null); }}><strong>{title}</strong><span>{desc}</span><Zap size={18}/></button>)}</div>}
          <div className="sr-chat" hidden={sidebar !== 'chat'}>
            {/* Chat Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                💬 Бөлме чаты
              </h4>
              {/* Lightweight Quick Reactions (Section 22) */}
              <div className="flex items-center gap-1">
                {['🔥', '👏', '💡', '😂', '❓', '✅'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleTriggerReaction(emoji)}
                    className="hover:scale-125 transition-transform text-xs"
                    title={emoji}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Message List */}
            <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 custom-scrollbar">
              {messages.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  Хабарламалар әзірге жоқ. Бөлмедегі достарға сәлем жазыңыз!
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === currentUser.id;

                  if (msg.type === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="text-center text-[10px] font-bold text-amber-400 py-1 px-2 rounded-lg bg-amber-500/10 border border-amber-500/20"
                      >
                        {msg.text}
                      </div>
                    );
                  }

                  if (msg.type === 'reaction') {
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-1.5 items-center text-xs ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <span className="text-sm">{msg.senderAvatar}</span>
                        <span className="text-xl">{msg.text}</span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2 items-start ${isMe ? 'flex-row-reverse' : ''}`}
                    >
                      <span className="text-base shrink-0">{msg.senderAvatar}</span>
                      <div
                        className={`p-2.5 rounded-2xl text-xs space-y-0.5 max-w-[85%] ${
                          isMe
                            ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                            : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-none'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] opacity-75">
                          <span className="font-bold">{msg.senderName}</span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <p className="leading-snug whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Хабарлама жазу..."
                aria-label="Хабарлама" className="min-w-0 flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit" aria-label="Хабарламаны жіберу"
                className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* BOTTOM CONTROLS BAR: Video / Mic / Hand / Screen (Section 6) */}
      <div className="sr-controls">
        <div className="flex items-center gap-2">
          {!isCallJoined ? (
            <button
              onClick={() => void handleStartOrJoinCall()}
              disabled={joining}
              className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all transform active:scale-95"
            >
              <Video className="w-4 h-4" />
              <span>{joining ? 'Қосылуда…' : 'Қоңырауға қосылу'}</span>
            </button>
          ) : (
            <button
              onClick={handleLeaveCall}
              title="Қоңыраудан шығу"
              className="px-4 py-2.5 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <PhoneOff className="w-4 h-4" />
              <span>Қоңыраудан шығу</span>
            </button>
          )}

          {isCallJoined && (
            <div className="flex items-center gap-2">
              {/* Mic Toggle */}
              <button
                onClick={handleToggleMic}
                aria-pressed={isMicOn}
                disabled={mediaBusy}
                className={`p-2.5 rounded-xl border transition-all ${
                  isMicOn
                    ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700'
                    : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                }`}
                title={isMicOn ? 'Микрофонды өшіру' : 'Микрофонды қосу'}
              >
                {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>

              {/* Camera Toggle */}
              <button
                onClick={handleToggleCamera}
                aria-pressed={isVideoOn}
                disabled={mediaBusy}
                className={`p-2.5 rounded-xl border transition-all ${
                  isVideoOn
                    ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700'
                    : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                }`}
                title={isVideoOn ? 'Камераны өшіру' : 'Камераны қосу'}
              >
                {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>

              {/* Screen Share ("Материалды көрсету") */}
              <button
                onClick={handleToggleScreenShare}
                aria-pressed={isScreenSharing}
                title="Экранмен бөлісу"
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                  isScreenSharing
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>{isScreenSharing ? 'Бөлісуді тоқтату' : 'Материалды көрсету'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Hand Raise & Leave Room */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleHandRaise}
            aria-pressed={isHandRaised}
            title="Қол көтеру"
            className={`px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
              isHandRaised
                ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20 animate-pulse'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Hand className="w-4 h-4" />
            <span>{isHandRaised ? 'Қол көтерілді 🙋' : 'Қол көтеру'}</span>
          </button>

          <button
            onClick={() => setShowCloseModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <PhoneOff className="w-3.5 h-3.5" />
            <span>Қоңырауды жабу</span>
          </button>
        </div>
      </div>

      {/* Close Call Confirmation Modal */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="p-6 sm:p-7 rounded-3xl bg-slate-900 border border-rose-500/30 max-w-md w-full text-center space-y-5 animate-in zoom-in-95 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 text-2xl flex items-center justify-center mx-auto border border-rose-500/30">
              <PhoneOff className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">Бейнеқоңырауды жабу</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Қоңырауды барлығы үшін жабуды қалайсыз ба, әлде тек өзіңіз шығасыз ба?
                Егер бөлмеде ешкім қалмаса, қоңырау автоматты түрде өшіріледі және сақталмайды.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                onClick={handleCloseAndDiscardCall}
                className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 transition-all active:scale-[0.99]"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Қоңырауды толық жабу (Сақталмайды) ❌</span>
              </button>

              <button
                onClick={handleLeaveRoom}
                className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Тек өзім шығу (Leave room)</span>
              </button>

              <button
                onClick={() => setShowCloseModal(false)}
                className="w-full py-2.5 text-xs text-slate-400 hover:text-white transition-colors"
              >
                Бас тарту (Қоңырауда қалу)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Memory Modal (Section 24) */}
      {sessionSummary && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="p-8 rounded-3xl bg-slate-900 border border-amber-500/30 max-w-md w-full text-center space-y-6 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-3xl flex items-center justify-center mx-auto">
              📊
            </div>
            <div>
              <h3 className="text-xl font-black text-white">Study Session Report</h3>
              <p className="text-xs text-slate-400 mt-1">
                Бүгінгі бірлескен оқу сессиясының қорытынды есебі
              </p>
            </div>

            <div className="space-y-2 text-xs text-left bg-slate-850 p-4 rounded-2xl border border-slate-800">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Ұзақтығы:</span>
                <strong className="text-white">{sessionSummary.durationMinutes} мин</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Қатысушылар:</span>
                <strong className="text-white">{onlineParticipants.length} оқушы</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Сұрақтар:</span>
                <strong className="text-emerald-400">20 сұрақ (80% дұрыс)</strong>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Берілген XP:</span>
                <strong className="text-amber-400">+{sessionSummary.xpEarned} XP</strong>
              </div>
            </div>

            <button
              onClick={() => {
                setSessionSummary(null);
                onLeave();
              }}
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all"
            >
              Жабу және басты бетке өту
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
