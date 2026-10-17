import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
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
import { soundFx } from '../../utils/mediaUtils';

// Integrated Call & Game Components
import { PreJoinScreen } from './studyRoom/PreJoinScreen';
import { CallControls } from './studyRoom/CallControls';
import { CallStage } from './studyRoom/CallStage';
import { GameStage } from './studyRoom/GameStage';
import { StudyRoomActivities } from './StudyRoomActivities';

interface StudyRoomViewProps {
  roomId: string;
  onLeave: () => void;
}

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

  // Local WebRTC Media & Call Join State
  const [isCallJoined, setIsCallJoined] = useState<boolean>(false);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [isVideoOn, setIsVideoOn] = useState<boolean>(true);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, RemoteParticipantStream>>(new Map());
  const [spotlightUid, setSpotlightUid] = useState<string | null>(null);
  const [connectionStatusText, setConnectionStatusText] = useState<string>('Дайын');
  const webrtcSessionRef = useRef<WebRTCCallSession | null>(null);

  // Invite & Share banner states
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [hasSentGroupInvite, setHasSentGroupInvite] = useState<boolean>(false);

  // Synchronized Timer State
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);

  // Sidebar & Bottom Sheet State (CHAT, PEOPLE, ACTIVITY)
  const [sidebarTab, setSidebarTab] = useState<'chat' | 'people' | 'activities'>('chat');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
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
          const data = { id: docSnap.id, ...(docSnap.data() as Omit<StudyRoom, 'id'>) };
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
    webrtcSessionRef.current.syncPeers(onlineUids);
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
        soundFx.playSuccess();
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
  const handleJoinCallFromPreJoin = async (options: {
    videoEnabled: boolean;
    audioEnabled: boolean;
    videoDeviceId?: string;
    audioDeviceId?: string;
  }) => {
    try {
      soundFx.playChime();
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
      setLocalStream(stream);
      setIsCallJoined(true);

      // Initialize peer connections
      const otherPeers = onlineParticipants
        .map((p) => p.uid)
        .filter((uid) => uid !== currentUser.id);
      await session.syncPeers(otherPeers);

      // Update Firestore room status
      await updateDoc(doc(db, 'studyRooms', roomId), {
        'callState.isCallActive': true,
        [`presence.${currentUser.id}.cameraEnabled`]: options.videoEnabled,
        [`presence.${currentUser.id}.micEnabled`]: options.audioEnabled,
        [`presence.${currentUser.id}.isOnline`]: true,
        [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString()
      });

      addXpNotification(15, 'Бейнеқоңырауға қосылдыңыз! 🎥');
    } catch (err) {
      console.warn('Join call error:', err);
    }
  };

  // Leave Call
  const handleLeaveCall = () => {
    soundFx.playBip();
    if (webrtcSessionRef.current) {
      webrtcSessionRef.current.destroy();
      webrtcSessionRef.current = null;
    }
    setLocalStream(null);
    setRemoteStreams(new Map());
    setIsCallJoined(false);

    updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.cameraEnabled`]: false,
      [`presence.${currentUser.id}.micEnabled`]: false
    }).catch(() => {});
  };

  // Media Controls (Dynamic Track Lifecycle)
  const handleToggleMic = async () => {
    const nextState = !isMicOn;
    setIsMicOn(nextState);
    await webrtcSessionRef.current?.setMicrophoneEnabled(nextState);
    updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.micEnabled`]: nextState
    }).catch(() => {});
  };

  const handleToggleCamera = async () => {
    const nextState = !isVideoOn;
    setIsVideoOn(nextState);
    await webrtcSessionRef.current?.setCameraEnabled(nextState);
    updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.cameraEnabled`]: nextState
    }).catch(() => {});
  };

  const handleToggleScreenShare = async () => {
    if (!isScreenSharing) {
      const displayStream = await webrtcSessionRef.current?.startScreenShare();
      if (displayStream) {
        setIsScreenSharing(true);
        setSpotlightUid(currentUser.id);
        addXpNotification(10, 'Экран көрсету қосылды! 🖥️');
      }
    } else {
      await webrtcSessionRef.current?.stopScreenShare();
      setIsScreenSharing(false);
      setSpotlightUid(null);
    }
  };

  const handleToggleHandRaise = async () => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    soundFx.playChime();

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
    soundFx.playBip();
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
    soundFx.playSuccess();
    addXpNotification(10, `Синхронды ${minutes} мин таймер басталды! ⏱️`);
  };

  const handleSwitchActivity = async (mode: any) => {
    try {
      await updateDoc(doc(db, 'studyRooms', roomId), {
        activeMode: mode
      });
      soundFx.playChime();
    } catch (e) {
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
      soundFx.playChime();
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

  // PHASE 2: PRE-JOIN SCREEN (Before entering the real call)
  if (!isCallJoined) {
    return (
      <PreJoinScreen
        userName={currentUser.name}
        userAvatar={currentUser.avatar}
        roomTitle={room.name}
        roomTopic={room.topic || 'ҰБТ-ға бірлескен дайындық'}
        participantCount={onlineParticipants.length}
        initialVideoOn={isVideoOn}
        initialMicOn={isMicOn}
        onJoin={handleJoinCallFromPreJoin}
        onCancel={onLeave}
      />
    );
  }

  const activeMode = room.activeMode || 'study';
  const isGameActive = ['hotseat', 'quiz', 'whoknows', 'teacher'].includes(activeMode);
  const roomCode = room.joinCode || room.code;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden relative">
      {/* Floating Reaction Animation */}
      {floatingReaction && (
        <div className="fixed bottom-28 right-8 z-50 pointer-events-none text-5xl animate-bounce">
          {floatingReaction}
        </div>
      )}

      {/* ===================================================
          PHASE 3: TOP BAR
      =================================================== */}
      <header
        aria-label="Бөлме басы"
        className="shrink-0 p-3 sm:p-4 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 z-30"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back & Room Metadata */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCloseModal(true)}
              className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
              title="Шығу"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                  {room.subjectId || 'ҰБТ Study Room'}
                </span>
                <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {roomCode}
                </span>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  · {connectionStatusText}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white line-clamp-1">
                {room.name}
              </h2>
            </div>
          </div>

          {/* Center: Synchronized Pomodoro Study Timer */}
          <div className="flex items-center gap-2.5 bg-slate-950 px-3.5 py-1.5 rounded-2xl border border-slate-800">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="font-mono font-black text-base sm:text-lg text-white">
              {Math.floor(timerSecondsLeft / 60)
                .toString()
                .padStart(2, '0')}
              :
              {(timerSecondsLeft % 60).toString().padStart(2, '0')}
            </span>

            {isCreator && (
              <div className="flex items-center gap-1 pl-2 border-l border-slate-800 hidden sm:flex">
                {[25, 30, 45, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => handleStartTimer(m)}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold text-slate-400 transition-all cursor-pointer"
                  >
                    {m}м
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Share, Participants Count & Leave */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Кодты көшіру"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{copiedCode ? 'Көшірілді' : 'Кодты көшіру'}</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Сілтеме көшіру"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{copiedLink ? 'Көшірілді' : 'Сілтеме'}</span>
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-bold text-slate-200">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span>{onlineParticipants.length}</span>
            </div>

            {isCreator && (
              <button
                onClick={handleEndRoomSession}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer hidden lg:inline-flex items-center gap-1"
              >
                <span>Есеп</span> 📊
              </button>
            )}

            <button
              onClick={() => setShowCloseModal(true)}
              className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <PhoneOff className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Шығу</span>
            </button>
          </div>
        </div>
      </header>

      {/* ===================================================
          PHASE 3, 4, 5: MAIN CALL STAGE & INTEGRATED GAMES
      =================================================== */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Central Video & Game Area */}
        <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative">
          {/* Always Keep Video Visible: CallStage */}
          <div className={`${isGameActive ? 'shrink-0 z-20 bg-slate-950/90 border-b border-slate-800/60' : 'flex-1 flex items-center justify-center'}`}>
            <CallStage
              localUid={currentUser.id}
              localName={currentUser.name}
              localAvatar={currentUser.avatar}
              localStream={localStream}
              isMicOn={isMicOn}
              isVideoOn={isVideoOn}
              isScreenSharing={isScreenSharing}
              isHandRaised={isHandRaised}
              isHost={isCreator}
              remoteStreams={remoteStreams}
              presence={room.presence || {}}
              spotlightUid={spotlightUid}
              isGameActive={isGameActive}
            />
          </div>

          {/* Integrated GameStage (Takes Center Focus when game is active) */}
          {isGameActive && (
            <div className="flex-1 p-2 sm:p-4 overflow-y-auto">
              <GameStage
                room={room}
                activeMode={activeMode}
                onlineParticipants={onlineParticipants}
                currentUserId={currentUser.id}
                currentUserName={currentUser.name}
                currentUserAvatar={currentUser.avatar}
                isHost={isCreator}
                onCloseGame={() => handleSwitchActivity('study')}
                onSpotlightUidChange={(uid) => setSpotlightUid(uid)}
                onSwitchMode={(mode) => handleSwitchActivity(mode)}
                onAddXp={(amount, message) => addXpNotification(amount, message)}
              />
            </div>
          )}

          {/* Legacy mode support (Study, Feynman, Battle) */}
          {!isGameActive && activeMode !== 'study' && (
            <div className="p-4 max-w-4xl mx-auto w-full">
              <StudyRoomActivities
                room={room}
                activeActivity={activeMode as any}
                onActivityChange={(newAct) => handleSwitchActivity(newAct)}
                onlineParticipants={onlineParticipants}
              />
            </div>
          )}
        </div>

        {/* ===================================================
            PHASE 3 & 4: RIGHT SIDEBAR (Desktop) / DRAWER (Mobile)
        =================================================== */}
        {isSidebarOpen && (
          <aside
            aria-label="Бөлме қосымша тақтасы"
            className="fixed inset-y-0 right-0 w-full sm:w-96 md:w-[380px] bg-slate-900 border-l border-slate-800 z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-200"
          >
            {/* Sidebar Tab Selector Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
                <button
                  onClick={() => setSidebarTab('chat')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    sidebarTab === 'chat'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Чат
                </button>
                <button
                  onClick={() => setSidebarTab('people')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    sidebarTab === 'people'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Қатысушылар ({onlineParticipants.length})
                </button>
                <button
                  onClick={() => setSidebarTab('activities')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    sidebarTab === 'activities'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Ойындар
                </button>
              </div>

              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* TAB 1: CHAT */}
            {sidebarTab === 'chat' && (
              <div className="flex-1 flex flex-col justify-between overflow-hidden p-4">
                {/* Quick Emoji Reactions */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
                  <span className="text-slate-400 font-semibold">Жылдам реакция:</span>
                  <div className="flex items-center gap-1.5">
                    {['🔥', '👏', '💡', '❓', '✅'].map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => handleTriggerReaction(emoji)}
                        className="hover:scale-125 transition-transform text-sm cursor-pointer"
                        title={emoji}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message Stream */}
                <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 custom-scrollbar">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-xs text-slate-500">
                      Хабарламалар әзірге жоқ. Қоңыраудағы достарға сәлем жазыңыз!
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
                          <span className="text-base shrink-0">{msg.senderAvatar || '👤'}</span>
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

                {/* Chat Input */}
                <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-800 flex gap-2">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Хабарлама жазу..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {/* TAB 2: PEOPLE */}
            {sidebarTab === 'people' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Қосылған оқушылар ({onlineParticipants.length})
                </span>
                <div className="space-y-2">
                  {onlineParticipants.map((p) => {
                    const isMe = p.uid === currentUser.id;
                    const isHost = p.role === 'creator' || p.role === 'host';
                    return (
                      <div
                        key={p.uid}
                        className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{p.avatar || '👤'}</span>
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span>{p.name}</span>
                              {isMe && <span className="text-[10px] text-amber-400">(Сіз)</span>}
                              {isHost && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
                                  Хост
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-emerald-400">🟢 Онлайн</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {p.handRaised && <span title="Қол көтерді">🙋</span>}
                          {p.micEnabled !== false ? (
                            <Mic className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <MicOff className="w-3.5 h-3.5 text-rose-400" />
                          )}
                          {p.cameraEnabled !== false ? (
                            <Video className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <VideoOff className="w-3.5 h-3.5 text-rose-400" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: ACTIVITIES ("Не істейміз?") */}
            {sidebarTab === 'activities' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Ойын немесе сабақ режимін таңдаңыз:
                </span>
                <div className="space-y-2">
                  {[
                    {
                      id: 'hotseat',
                      label: '🔥 Ыстық Орындық · Hot Seat',
                      desc: 'Бір оқушы ортаға шығып, сұрақты командаға дауыстап түсіндіреді',
                      icon: Flame
                    },
                    {
                      id: 'quiz',
                      label: '🏆 Quiz Arena · Квиз-сайыс',
                      desc: 'Әркім өз құрылғысында құпия жауап береді, соңында жауаптар ашылады',
                      icon: Trophy
                    },
                    {
                      id: 'whoknows',
                      label: '⚡ Who Knows · Кім бірінші?',
                      desc: 'Атомдық қоңырау түймесі: кім бірінші басса, сол дауыстап жауап береді',
                      icon: Zap
                    },
                    {
                      id: 'teacher',
                      label: '👨‍🏫 Teacher Mode · Мен мұғаліммін',
                      desc: 'Бүгінгі мұғалім тақта мен экранды ұстап, сұрақ қойғандарға сөз береді',
                      icon: GraduationCap
                    },
                    {
                      id: 'study',
                      label: '📖 Еркін видеоқоңырау & Оқу',
                      desc: 'Стандартты бейнеқоңырау: экран бөлісу, материалды бірге талқылау',
                      icon: BookOpen
                    }
                  ].map((act) => {
                    const Icon = act.icon;
                    const isSelected = activeMode === act.id;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          handleSwitchActivity(act.id);
                          setIsSidebarOpen(false);
                        }}
                        className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-amber-200 shadow-md shadow-amber-500/10'
                            : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="w-4 h-4 text-amber-400" />
                          <span className="text-xs font-bold text-white">{act.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-snug">{act.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        )}
      </main>

      {/* ===================================================
          PHASE 3 & 4: BOTTOM CONTROL BAR
      =================================================== */}
      <CallControls
        isMicOn={isMicOn}
        isVideoOn={isVideoOn}
        isScreenSharing={isScreenSharing}
        isHandRaised={isHandRaised}
        isChatOpen={isSidebarOpen}
        unreadCount={unreadChatCount}
        onToggleMic={handleToggleMic}
        onToggleVideo={handleToggleCamera}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleHandRaise={handleToggleHandRaise}
        onToggleChat={() => {
          setIsSidebarOpen(!isSidebarOpen);
          setSidebarTab('chat');
          setUnreadChatCount(0);
        }}
        onOpenGames={() => {
          setIsSidebarOpen(true);
          setSidebarTab('activities');
        }}
        onLeaveCall={() => setShowCloseModal(true)}
      />

      {/* ===================================================
          CLOSE CALL CONFIRMATION MODAL
      =================================================== */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="p-6 sm:p-7 rounded-3xl bg-slate-900 border border-rose-500/30 max-w-md w-full text-center space-y-5 shadow-2xl animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 text-2xl flex items-center justify-center mx-auto border border-rose-500/30">
              <PhoneOff className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">Бейнеқоңыраудан шығу</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Қоңырауды барлығы үшін жабуды қалайсыз ба, әлде тек өзіңіз шығасыз ба?
                Егер бөлмеде ешкім қалмаса, қоңырау автоматты түрде өшіріледі.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              {isCreator && (
                <button
                  onClick={handleCloseAndDiscardCall}
                  className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 transition-all cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>Қоңырауды барлығына жабу (Delete room)</span>
                </button>
              )}

              <button
                onClick={handleLeaveRoom}
                className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Тек өзім шығу (Leave room)</span>
              </button>

              <button
                onClick={() => setShowCloseModal(false)}
                className="w-full py-2.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Бас тарту (Қоңырауда қалу)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          SESSION SUMMARY REPORT MODAL
      =================================================== */}
      {sessionSummary && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="p-8 rounded-3xl bg-slate-900 border border-amber-500/30 max-w-md w-full text-center space-y-6 shadow-2xl animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-3xl flex items-center justify-center mx-auto">
              📊
            </div>
            <div>
              <h3 className="text-xl font-black text-white">Study Session Report</h3>
              <p className="text-xs text-slate-400 mt-1">
                Бүгінгі бірлескен оқу сессиясының қорытынды есебі
              </p>
            </div>

            <div className="space-y-2 text-xs text-left bg-slate-950 p-4 rounded-2xl border border-slate-800">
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
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all cursor-pointer"
            >
              Жабу және шығу
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
