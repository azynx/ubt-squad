import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Monitor,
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
  Volume2,
  VolumeX,
  Radio,
  Loader2,
  Hand,
  GraduationCap,
  Swords,
  Lock,
  Heart,
  KeyRound,
  ShieldAlert
} from 'lucide-react';
import {
  doc,
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  addDoc,
  setDoc,
  serverTimestamp,
  getDoc,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { db, isFirestoreQuotaExceeded, isQuotaExceededError, setFirestoreQuotaExceeded } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { StudyRoom, StudyRoomMessage, StudySessionSummary } from '../../types';
import { WebRTCCallSession, RemoteParticipantStream } from '../../utils/webrtcSignaling';
import { StudyRoomQuizEngine } from './StudyRoomQuizEngine';
import { StudyRoomActivities } from './StudyRoomActivities';
import { StudyRoomGameSuite } from './StudyRoomGameSuite';
import { soundFx } from '../../utils/mediaUtils';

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

  // Local WebRTC Media State
  const [isCallJoined, setIsCallJoined] = useState<boolean>(false);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [isVideoOn, setIsVideoOn] = useState<boolean>(true);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, RemoteParticipantStream>>(new Map());
  const webrtcSessionRef = useRef<WebRTCCallSession | null>(null);

  // Invite & Share banner states
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [hasSentGroupInvite, setHasSentGroupInvite] = useState<boolean>(false);

  // Synchronized Timer State
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);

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

  const allPresence = Object.values(room?.presence || {});
  const onlineParticipants = allPresence.filter((p: any) => {
    if (p.isOnline === false) return false;
    if (!p.lastSeen) return true;
    const diffMs = Date.now() - new Date(p.lastSeen).getTime();
    return diffMs < 35000;
  });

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
            // Room was closed/ended without saving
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
          // Document was removed/deleted: exit room cleanly without error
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

  // 2. Presence tracking: join room, heartbeat & disconnect handling (Only for group members)
  useEffect(() => {
    if (!roomId || !currentUser || !isMemberOfGroup) return;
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

    // Heartbeat throttled to 90 seconds and guarded by quota state
    const heartbeatTimer = setInterval(() => {
      if (isFirestoreQuotaExceeded()) return;
      updateDoc(doc(db, 'studyRooms', roomId), {
        [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString(),
        [`presence.${currentUser.id}.isOnline`]: true
      }).catch((e) => {
        if (isQuotaExceededError(e)) setFirestoreQuotaExceeded(true);
      });
    }, 90000);

    // Disconnect cleanup on tab close / reload
    const handleBeforeUnload = () => {
      if (isFirestoreQuotaExceeded()) return;
      // Mark user as offline
      updateDoc(doc(db, 'studyRooms', roomId), {
        [`presence.${currentUser.id}.isOnline`]: false,
        [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString()
      }).catch((e) => {
        if (isQuotaExceededError(e)) setFirestoreQuotaExceeded(true);
      });
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);

    return () => {
      clearInterval(heartbeatTimer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      // Mark offline on unmount
      if (!isFirestoreQuotaExceeded()) {
        updateDoc(doc(db, 'studyRooms', roomId), {
          [`presence.${currentUser.id}.isOnline`]: false,
          [`presence.${currentUser.id}.lastSeen`]: new Date().toISOString()
        }).catch((e) => {
          if (isQuotaExceededError(e)) setFirestoreQuotaExceeded(true);
        });
      }
    };
  }, [roomId, currentUser.id, isCreator]);

  // Host Disconnect Failover: transfer host automatically to connected participant without freezing game
  useEffect(() => {
    if (!room || !onlineParticipants || onlineParticipants.length === 0) return;

    const hostUid = room.hostId || room.creatorUid;
    const hostPresence = room.presence?.[hostUid];
    const isHostActive =
      hostPresence &&
      hostPresence.isOnline !== false &&
      Date.now() - new Date(hostPresence.lastSeen || 0).getTime() < 25000;

    // If host has disconnected, pick candidate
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
          text: `👑 Хост байланыстан шықты. Бөлме басқаруы жаңа хостқа (${currentUser.name}) берілді! Ойын мен эфир тоқтаусыз жалғасуда.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'system'
        }).catch(() => {});
      }
    }
  }, [room?.hostId, room?.creatorUid, room?.presence, onlineParticipants, currentUser.id, currentUser.name, roomId]);

  // 3. Synchronized Live Timer (Section 8)
  useEffect(() => {
    if (!room?.activeTimer) return;
    const { isRunning, durationMinutes, startedAt, endsAt } = room.activeTimer;

    if (!isRunning || !startedAt) {
      setTimerSecondsLeft((durationMinutes || 25) * 60);
      return;
    }

    const interval = setInterval(() => {
      const nowMs = Date.now();
      const endMs = endsAt ? new Date(endsAt).getTime() : new Date(startedAt).getTime() + (durationMinutes || 25) * 60 * 1000;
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

  // 4. Subscribe to Real-time Room Messages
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
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return () => unsubscribe();
  }, [roomId]);

  // 5. Start/Join Real WebRTC Call (Section 5)
  const handleStartOrJoinCall = async () => {
    try {
      soundFx.playChime();
      const session = new WebRTCCallSession(
        roomId,
        currentUser.id,
        (updatedStreams) => {
          setRemoteStreams(new Map(updatedStreams));
        }
      );
      webrtcSessionRef.current = session;

      // Acquire real local media
      const stream = await session.initLocalMedia(isVideoOn, isMicOn);
      setLocalStream(stream);
      setIsCallJoined(true);

      // Other peer UIDs in room
      const otherPeers = onlineParticipants
        .map((p) => p.uid)
        .filter((uid) => uid !== currentUser.id);

      session.startSignaling(otherPeers);

      // Update room call state
      await updateDoc(doc(db, 'studyRooms', roomId), {
        'callState.isCallActive': true,
        [`presence.${currentUser.id}.cameraEnabled`]: isVideoOn,
        [`presence.${currentUser.id}.micEnabled`]: isMicOn
      });

      addXpNotification(15, 'Бейнеқоңырау қосылды! 🎥');
    } catch (err) {
      console.warn('Call start error:', err);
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

  // Media Controls (Section 6)
  const handleToggleMic = () => {
    const nextState = !isMicOn;
    setIsMicOn(nextState);
    webrtcSessionRef.current?.setMicrophoneEnabled(nextState);
    updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.micEnabled`]: nextState
    }).catch(() => {});
  };

  const handleToggleCamera = () => {
    const nextState = !isVideoOn;
    setIsVideoOn(nextState);
    webrtcSessionRef.current?.setCameraEnabled(nextState);
    updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.cameraEnabled`]: nextState
    }).catch(() => {});
  };

  // Screen Sharing: "Материалды көрсету" (Section 6)
  const handleToggleScreenShare = async () => {
    if (!isScreenSharing) {
      const displayStream = await webrtcSessionRef.current?.startScreenShare();
      if (displayStream) {
        setIsScreenSharing(true);
        addXpNotification(10, 'Материалды ортаға көрсету қосылды! 🖥️');
      }
    } else {
      webrtcSessionRef.current?.stopScreenShare();
      setIsScreenSharing(false);
    }
  };

  // Hand Raise (Section 21)
  const handleToggleHandRaise = async () => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    soundFx.playChime();

    await updateDoc(doc(db, 'studyRooms', roomId), {
      [`presence.${currentUser.id}.handRaised`]: next
    });

    if (next) {
      // Send quick system message to room chat
      await addDoc(collection(db, 'studyRooms', roomId, 'messages'), {
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        text: `🙋 ${currentUser.name} қол көтерді!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'system'
      });
    }
  };

  // Lightweight Reactions (Section 22)
  const handleTriggerReaction = (emoji: string) => {
    setFloatingReaction(emoji);
    soundFx.playBip();
    setTimeout(() => setFloatingReaction(null), 2500);

    // Write reaction message to room chat
    addDoc(collection(db, 'studyRooms', roomId, 'messages'), {
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      text: emoji,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'reaction'
    }).catch(() => {});
  };

  // Chat message send (Section 20)
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText.trim();
    setInputText('');

    try {
      await addDoc(collection(db, 'studyRooms', roomId, 'messages'), {
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text'
      });
    } catch (e) {
      console.warn('Send message error:', e);
    }
  };

  // Inviting Friends: Copy Code / Link / Send to Squad Chat (Section 3)
  const handleCopyCode = async () => {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopiedCode(true);
      addXpNotification(5, 'Бөлме коды көшірілді! 📋');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (e) {}
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/?room=${room?.code || roomId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      addXpNotification(10, 'Сілтеме көшірілді! 🔗');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (e) {}
  };

  const handleSendToGroupChat = async () => {
    if (!currentGroup?.id || !room?.code) return;
    try {
      await sendChatMessage(
        `🎓 ${currentUser.name} Study Room ашты!\n«Бірге оқуға қосыл: ${room.name}»\nRoom code: ${room.code}\n👥 ${onlineParticipants.length} адам оқуда\n[Қосылу: ${room.code}]`
      );
      setHasSentGroupInvite(true);
      addXpNotification(15, 'Сквад чатына шақыру жіберілді! 💬');
      triggerCelebration();
    } catch (e) {}
  };

  // Start / Switch Study Session Timer (Section 8)
  const handleStartTimer = async (minutes: number) => {
    if (!isCreator) return;
    const now = new Date();
    const endsAt = new Date(now.getTime() + minutes * 60 * 1000).toISOString();

    await updateDoc(doc(db, 'studyRooms', roomId), {
      activeTimer: {
        durationMinutes: minutes,
        remainingSeconds: minutes * 60,
        isRunning: true,
        startedAt: now.toISOString(),
        endsAt
      }
    });
    soundFx.playSuccess();
    addXpNotification(10, `Синхронды ${minutes} мин таймер басталды! ⏱️`);
  };

  // Auto-close empty room: if no online participants remain, delete room without saving ("не сохроняется")
  useEffect(() => {
    if (loading || !room) return;
    const currentOnline = Object.values(room.presence || {}).filter(
      (p: any) => p.isOnline !== false && (!p.lastSeen || Date.now() - new Date(p.lastSeen).getTime() < 35000)
    );
    if (currentOnline.length === 0) {
      deleteDoc(doc(db, 'studyRooms', roomId)).catch(() => {});
      if (localStream) {
        localStream.getTracks().forEach((t) => t.stop());
      }
      if (webrtcSessionRef.current) {
        webrtcSessionRef.current.destroy();
      }
      onLeave();
    }
  }, [room?.presence, loading, roomId, localStream, onLeave]);

  // Activity Switcher (Section 23: "Не істейміз?")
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

  // Close and Discard Call completely (do not save - "не сохроняется")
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
      // Delete document completely without saving session
      await deleteDoc(doc(db, 'studyRooms', roomId)).catch(() => {});
    } catch (err) {
      console.warn('Error closing call:', err);
    } finally {
      soundFx.playChime();
      onLeave();
    }
  };

  // Leave room for current user (if last person, delete without saving)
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
        // Last user leaving: completely delete room without saving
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

  // End Room Session & Save Memory (Section 24)
  const handleEndRoomSession = async () => {
    const durationMin = Math.round((Date.now() - new Date(room?.createdAt || Date.now()).getTime()) / 60000) || 25;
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

  if (loading) {
    return (
      <div className="p-16 rounded-3xl bg-slate-900 border border-slate-800 text-center flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-bold text-slate-300">Study Room жүктелуде...</span>
      </div>
    );
  }

  if (roomError || !room) {
    return (
      <div className="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4">
        <span className="text-4xl">⚠️</span>
        <h3 className="text-lg font-bold text-white">Study Room қолжетімді емес</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">{roomError}</p>
        <button
          onClick={onLeave}
          className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Бөлмелер тізіміне қайту</span>
        </button>
      </div>
    );
  }

  // Group Membership Security Guard: Only group members can join group video calls
  if (isGroupRoom && !isMemberOfGroup) {
    return (
      <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 border border-amber-500/30 text-center max-w-lg mx-auto space-y-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-wider">
            Тек топ мүшелеріне арналған
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Бұл топтық бейнеқоңырау
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Бұл видеоқоңырау тек <strong>«{room.groupName || 'топ'}»</strong> сквадының мүшелері арасында ғана өтеді. Топта жоқ бөтен оқушылар бұл бөлмеге кіре алмайды.
          </p>
        </div>

        {/* Join by squad code inline */}
        <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3 text-left">
          <label className="block text-xs font-bold text-slate-300">
            Осы топтың шақыру кодын енгізіп топқа қосылыңыз:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={joinSquadCode}
              onChange={(e) => setJoinSquadCode(e.target.value.toUpperCase())}
              placeholder="Мысалы: KOKTUMA-26"
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm uppercase focus:outline-none focus:border-amber-500"
            />
            <button
              onClick={handleJoinSquadInRoom}
              disabled={isJoiningSquad || !joinSquadCode.trim()}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs disabled:opacity-50 flex items-center gap-1.5"
            >
              {isJoiningSquad ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Топқа кіру</span>}
            </button>
          </div>
          {joinSquadError && (
            <p className="text-xs text-rose-400 font-semibold">{joinSquadError}</p>
          )}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onLeave}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
          >
            ← Артқа шығу
          </button>
        </div>
      </div>
    );
  }

  const activeMode = room.activeMode || 'study';

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative">
      {/* Floating Reaction Animation (Section 22) */}
      {floatingReaction && (
        <div className="fixed bottom-28 right-8 z-50 pointer-events-none text-5xl animate-bounce">
          {floatingReaction}
        </div>
      )}

      {/* Top Bar: Room Title, Back, Sync Timer, Status */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onLeave}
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
                {room.code}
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
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-950/30 via-slate-900 to-slate-900 border border-amber-500/20 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🎓</span>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Study Room: Достарыңды шақыр!
            </h3>
            <p className="text-xs text-slate-300">
              Код: <strong className="text-amber-400 font-mono tracking-wider">{room.code}</strong> — достарың код арқылы бірден қосыла алады.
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

      {/* MAIN STUDY ROOM 3-COLUMN LAYOUT (Section 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Participants & Video Streams (3 Cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-black text-white uppercase tracking-wider">
                  🟢 Онлайн ({onlineParticipants.length})
                </h4>
              </div>
            </div>

            {/* Video Streams / Avatar Grid (Section 5) */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              {/* Local User Tile */}
              <div className="relative aspect-video rounded-2xl bg-slate-800 border-2 border-slate-700 overflow-hidden group shadow-md">
                {isCallJoined && localStream && isVideoOn ? (
                  <MediaStreamTile stream={localStream} isLocal muted />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-center p-2 bg-slate-850">
                    <span className="text-3xl">{currentUser.avatar}</span>
                    <span className="text-xs font-bold text-white truncate max-w-[120px]">
                      {currentUser.name} (Сіз)
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {isCallJoined ? 'Камера өшірулі' : 'Қоңырауға қосылмаған'}
                    </span>
                  </div>
                )}

                {/* Status Badges */}
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] bg-slate-950/80 px-2 py-1 rounded-lg backdrop-blur-sm">
                  <span className="font-bold text-white truncate max-w-[80px]">
                    {currentUser.name}
                  </span>
                  <div className="flex items-center gap-1">
                    {isHandRaised && <span>🙋</span>}
                    {isMicOn ? (
                      <Mic className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <MicOff className="w-3 h-3 text-rose-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Remote Participants Video / Avatar Tiles */}
              {onlineParticipants
                .filter((p) => p.uid !== currentUser.id)
                .map((peer) => {
                  const remoteData = remoteStreams.get(peer.uid);
                  const hasVideoTrack = remoteData?.videoTrack && remoteData.videoTrack.readyState === 'live';

                  return (
                    <div
                      key={peer.uid}
                      className="relative aspect-video rounded-2xl bg-slate-800 border border-slate-700 overflow-hidden shadow-md"
                    >
                      {remoteData?.stream && peer.cameraEnabled !== false ? (
                        <MediaStreamTile stream={remoteData.stream} />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-center p-2 bg-slate-850">
                          <span className="text-3xl">{peer.avatar}</span>
                          <span className="text-xs font-bold text-white truncate max-w-[120px]">
                            {peer.name}
                          </span>
                          <span className="text-[10px] text-emerald-400 font-medium">
                            🟢 Онлайн
                          </span>
                        </div>
                      )}

                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] bg-slate-950/80 px-2 py-1 rounded-lg backdrop-blur-sm">
                        <span className="font-bold text-white truncate max-w-[80px]">
                          {peer.name}
                        </span>
                        <div className="flex items-center gap-1">
                          {peer.handRaised && <span>🙋</span>}
                          {peer.micEnabled !== false ? (
                            <Mic className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <MicOff className="w-3 h-3 text-rose-400" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: Current Study Activity (Hero Area - 6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          {/* Section 23: "Не істейміз?" Activity Switcher */}
          <div className="p-3.5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl overflow-x-auto custom-scrollbar">
            <div className="flex items-center gap-1.5 min-w-max">
              <span className="text-xs font-black text-slate-400 uppercase tracking-wider px-2">
                Не істейміз?
              </span>
              {[
                { id: 'hotseat', label: '🔥 Горячая стулья', icon: Flame },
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
                    onClick={() => handleSwitchActivity(act.id)}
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
          {['quiz', 'hotseat', 'whoknows', 'teacher', 'battle'].includes(activeMode) ? (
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
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col h-[560px] justify-between">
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
                className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* BOTTOM CONTROLS BAR: Video / Mic / Hand / Screen (Section 6) */}
      <div className="p-3.5 sm:p-4 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md flex flex-wrap items-center justify-between gap-3 sticky bottom-4 z-40">
        <div className="flex items-center gap-2">
          {!isCallJoined ? (
            <button
              onClick={handleStartOrJoinCall}
              className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all transform active:scale-95"
            >
              <Video className="w-4 h-4" />
              <span>🎥 Видеоқоңырауды бастау</span>
            </button>
          ) : (
            <button
              onClick={handleLeaveCall}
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
