import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  LogIn,
  Video,
  Sparkles,
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowRight,
  Flame,
  ShieldAlert,
  Loader2,
  Lock,
  Heart,
  MessageSquare,
  UserCheck,
  Compass,
  KeyRound,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  setDoc,
  getDocs
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { SubjectId, StudyRoom } from '../../types';

interface StudyRoomLobbyProps {
  onSelectRoom: (roomId: string) => void;
}

export const StudyRoomLobby: React.FC<StudyRoomLobbyProps> = ({ onSelectRoom }) => {
  const {
    currentGroup,
    currentUser,
    myGroups,
    joinGroupByCode,
    sendChatMessage,
    addXpNotification,
    triggerCelebration
  } = useApp();

  const [activeRooms, setActiveRooms] = useState<StudyRoom[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isJoining, setIsJoining] = useState<boolean>(false);
  const [showSquadJoinModal, setShowSquadJoinModal] = useState<boolean>(false);

  // Tabs: 'group' (only group members) or 'solo_dating' (solo users meeting & chatting)
  const [roomCategoryTab, setRoomCategoryTab] = useState<'group' | 'solo_dating'>('group');

  // Creation form state
  const [newRoomType, setNewRoomType] = useState<'group' | 'solo_dating'>('group');
  const [newRoomName, setNewRoomName] = useState<string>('');
  const [newTopic, setNewTopic] = useState<string>('Қазақ хандығының негізі');
  const [newSubject, setNewSubject] = useState<SubjectId | 'all'>('history');
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');
  const [squadCodeInput, setSquadCodeInput] = useState<string>('');
  const [joinError, setJoinError] = useState<string>('');
  const [squadError, setSquadError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Generate short code
  const generateRoomCode = (prefix: string = 'SQUAD') => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${prefix}-${code}`;
  };

  // Subscribe to active rooms
  useEffect(() => {
    const roomsRef = collection(db, 'studyRooms');
    const q = query(roomsRef, where('status', '==', 'active'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rooms: StudyRoom[] = [];
        snapshot.forEach((d) => {
          rooms.push({ id: d.id, ...(d.data() as Omit<StudyRoom, 'id'>) });
        });
        setActiveRooms(rooms);
        setLoading(false);
      },
      (err) => {
        console.warn('Rooms snapshot error:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Filter rooms by category
  const filteredRooms = activeRooms.filter((r) => {
    if (roomCategoryTab === 'solo_dating') {
      return r.roomType === 'solo_dating';
    }
    // group rooms: show group rooms or rooms created in currentGroup
    return r.roomType !== 'solo_dating';
  });

  // Check if current user is member of a room's group
  const isMemberOfRoom = (room: StudyRoom) => {
    if (room.roomType === 'solo_dating') return true;
    if (room.creatorUid === currentUser.id) return true;
    if (currentGroup?.id && room.groupId === currentGroup.id) return true;
    if (myGroups?.some((g) => g.id === room.groupId)) return true;
    return false;
  };

  // Handle Room Creation
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    setIsSubmitting(true);
    const code = generateRoomCode(newRoomType === 'solo_dating' ? 'SOLO' : 'SQUAD');
    const roomId = `room-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const roomData: StudyRoom = {
      id: roomId,
      roomId,
      code,
      creatorUid: currentUser.id,
      hostId: currentUser.id,
      hostName: currentUser.name,
      roomType: newRoomType,
      groupId: newRoomType === 'solo_dating' ? 'solo_lounge' : (currentGroup?.id || 'squad-global'),
      groupName: newRoomType === 'solo_dating' ? 'Жалғыздар бөлмесі' : (currentGroup?.name || 'ҰБТ Сквады'),
      name: newRoomName.trim(),
      subjectId: newSubject,
      topic: newTopic.trim(),
      status: 'active',
      activeMode: 'study',
      studyState: {
        currentActivity: newRoomType === 'solo_dating' ? 'Танысу және сөйлесу' : 'Оқу материалы',
        topic: newTopic.trim()
      },
      callState: {
        isCallActive: false,
        activePeerIds: []
      },
      activeTimer: {
        durationMinutes: 25,
        remainingSeconds: 25 * 60,
        isRunning: false
      },
      activeQuiz: null,
      presence: {
        [currentUser.id]: {
          uid: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          isOnline: true,
          lastSeen: nowIso,
          micEnabled: false,
          cameraEnabled: false,
          role: 'creator',
          score: 0
        }
      },
      participants: {
        [currentUser.id]: {
          id: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          role: 'host',
          micEnabled: false,
          cameraEnabled: false,
          joinedAt: nowIso,
          score: 0
        }
      },
      createdAt: nowIso
    };

    try {
      // 1. Write to global studyRooms collection
      await setDoc(doc(db, 'studyRooms', roomId), roomData);

      // 2. Also write to squad group subcollection if group room
      if (newRoomType === 'group' && currentGroup?.id) {
        await setDoc(doc(db, 'groups', currentGroup.id, 'studyRooms', roomId), roomData);
        await sendChatMessage(
          `🎓 ${currentUser.name} топтық видеоқоңырау ашты!\n«${newRoomName}»\n👥 Тек біздің топ мүшелеріне!\nКод: ${code}`
        );
      }

      addXpNotification(25, newRoomType === 'solo_dating' ? 'Танысу бөлмесі ашылды! +25 XP 💬' : 'Топтық Study Room ашылды! +25 XP 🏠');
      triggerCelebration();
      localStorage.setItem('active_study_room_id', roomId);
      onSelectRoom(roomId);
    } catch (err: any) {
      console.error('Error creating study room:', err);
      setJoinError(err.message || 'Бөлме құру сәтсіз аяқталды.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Joining by Code
  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCodeInput.trim().toUpperCase();
    if (!cleanCode) return;

    setIsSubmitting(true);
    setJoinError('');

    try {
      const roomsRef = collection(db, 'studyRooms');
      const q = query(roomsRef, where('code', '==', cleanCode));
      const snap = await getDocs(q);

      let targetRoom: StudyRoom | null = null;
      if (!snap.empty) {
        targetRoom = { id: snap.docs[0].id, ...(snap.docs[0].data() as Omit<StudyRoom, 'id'>) };
      } else {
        const q2 = query(roomsRef, where('roomId', '==', cleanCode));
        const snap2 = await getDocs(q2);
        if (!snap2.empty) {
          targetRoom = { id: snap2.docs[0].id, ...(snap2.docs[0].data() as Omit<StudyRoom, 'id'>) };
        }
      }

      if (!targetRoom) {
        setJoinError('Мұндай коды бар оқу бөлмесі табылмады немесе жабылған.');
        setIsSubmitting(false);
        return;
      }

      // Check group membership if it's a group room
      if (targetRoom.roomType !== 'solo_dating' && !isMemberOfRoom(targetRoom)) {
        setJoinError(`Бұл видеоқоңырау тек «${targetRoom.groupName || 'топ'}» мүшелеріне арналған. Алдымен топқа кіріңіз!`);
        setIsSubmitting(false);
        return;
      }

      localStorage.setItem('active_study_room_id', targetRoom.id);
      addXpNotification(15, 'Study Room-ға қосылдыңыз! 🚀');
      onSelectRoom(targetRoom.id);
    } catch (err: any) {
      console.error('Join room error:', err);
      setJoinError(err.message || 'Бөлмеге қосылу сәтсіз аяқталды.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Joining a Squad by invite code
  const handleJoinSquadByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = squadCodeInput.trim().toUpperCase();
    if (!clean) return;

    setIsSubmitting(true);
    setSquadError('');
    try {
      const ok = await joinGroupByCode(clean);
      if (ok) {
        setShowSquadJoinModal(false);
        setSquadCodeInput('');
        addXpNotification(50, 'Сквадқа сәтті қосылдыңыз! Енді топтық қоңырауларға кіре аласыз 🎉');
        triggerCelebration();
      } else {
        setSquadError('Мұндай шақыру коды бар сквад табылмады. Қайта тексеріңіз.');
      }
    } catch (err: any) {
      setSquadError(err.message || 'Қосылу кезінде қате шықты.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner: Squad Status & Group Connection */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <span>Сіздің сквадыңыз:</span>
              <strong className="text-amber-300 font-bold">{currentGroup?.name || 'Сквад таңдалмаған'}</strong>
              {currentGroup?.inviteCode && (
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {currentGroup.inviteCode}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              🔒 <strong>Топтық видеоқоңыраулар:</strong> Тек топқа кірген оқушылар арасында болады.
              Жалғыз оқушылар «Жалғыздар бөлмесіне» кіре алады.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setShowSquadJoinModal(true)}
            className="w-full md:w-auto px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5 text-amber-400" />
            <span>Топқа кіру (Кодпен)</span>
          </button>
        </div>
      </div>

      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-amber-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">🏠</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 font-bold text-xs uppercase tracking-wider border border-amber-500/20">
              ҰБТ Видеоқоңыраулар жүйесі
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Интерактивті Study Room
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Топтағы достарыңмен топтық видеоқоңырау өткіз немесе жалғыз болсаң жаңа достармен танысып, бірге ҰБТ-ға дайындал!
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            id="btn-open-create-room"
            onClick={() => {
              setIsCreating(true);
              setIsJoining(false);
              setNewRoomName(roomCategoryTab === 'solo_dating' ? 'Танысу & Бірге оқу бөлмесі' : `${currentGroup?.name || 'ҰБТ'}: Оқу сессиясы`);
              setNewRoomType(roomCategoryTab);
            }}
            className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{roomCategoryTab === 'solo_dating' ? 'Жалғыздар бөлмесін ашу' : 'Топтық бөлме ашу'}</span>
          </button>

          <button
            id="btn-open-join-room"
            onClick={() => {
              setIsJoining(true);
              setIsCreating(false);
            }}
            className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm flex items-center gap-2 transition-all transform active:scale-95"
          >
            <LogIn className="w-4 h-4 text-emerald-400" />
            <span>Кодпен кіру</span>
          </button>
        </div>
      </div>

      {/* Room Category Tabs */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          type="button"
          onClick={() => setRoomCategoryTab('group')}
          className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            roomCategoryTab === 'group'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>👥 Топтық видеоқоңыраулар (Тек топ адамдары)</span>
        </button>

        <button
          type="button"
          onClick={() => setRoomCategoryTab('solo_dating')}
          className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            roomCategoryTab === 'solo_dating'
              ? 'border-pink-500 text-pink-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Heart className="w-4 h-4 text-pink-500" />
          <span>💬 Жалғыздар бөлмесі (Танысу және сөйлесу)</span>
        </button>
      </div>

      {/* Creation Modal / Inline Panel */}
      {isCreating && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-amber-500/30 shadow-2xl space-y-5 animate-in slide-in-from-top duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <Video className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-white">Жаңа видеоқоңырау бөлмесін ашу</h2>
            </div>
            <button
              onClick={() => setIsCreating(false)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1"
            >
              Жабу ✕
            </button>
          </div>

          <form onSubmit={handleCreateRoom} className="space-y-4">
            {/* Room Type Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                Бөлме типін таңдаңыз:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setNewRoomType('group');
                    setNewRoomName(`${currentGroup?.name || 'ҰБТ'}: Оқу сессиясы`);
                  }}
                  className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    newRoomType === 'group'
                      ? 'bg-amber-500/15 border-amber-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <Users className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-amber-300">👥 Топтық видеоқоңырау</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Тек «{currentGroup?.name}» тобына кірген адамдар арасында болады. Бөтендер кіре алмайды.
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNewRoomType('solo_dating');
                    setNewRoomName('Танысу және 1v1 бірге оқу');
                  }}
                  className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    newRoomType === 'solo_dating'
                      ? 'bg-pink-500/15 border-pink-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <Heart className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-pink-300">💬 Жалғыздар бөлмесі (Танысу)</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Жалғыз оқушылар басқа оқушылармен танысу, сөйлесу және бірге дайындалу үшін.
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Бөлме атауы
              </label>
              <input
                type="text"
                required
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="Мысалы: Қазақстан тарихы — Ұлы дала мемлекеттері"
                className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Пән</label>
                <select
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value as SubjectId | 'all')}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                >
                  <option value="history">Қазақстан тарихы</option>
                  <option value="math">Математикалық сауаттылық</option>
                  <option value="reading">Оқу сауаттылығы</option>
                  <option value="all">Барлық пәндер</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Басты оқу тақырыбы
                </label>
                <input
                  type="text"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  placeholder="Мысалы: Қасым ханның қасқа жолы"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {joinError && (
              <p className="text-xs font-semibold text-rose-400">{joinError}</p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
              >
                Болдырмау
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !newRoomName.trim()}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Ашылуда...</span>
                  </>
                ) : (
                  <>
                    <span>Бөлмені бастау</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Join Room by Code Modal */}
      {isJoining && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-emerald-500/30 shadow-2xl space-y-4 animate-in slide-in-from-top duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <LogIn className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-white">Код арқылы бейнеқоңырауға қосылу</h2>
            </div>
            <button
              onClick={() => setIsJoining(false)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1"
            >
              Жабу ✕
            </button>
          </div>

          <form onSubmit={handleJoinByCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Study Room коды
              </label>
              <input
                type="text"
                required
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="Мысалы: SQUAD-7K4P немесе SOLO-9A2X"
                className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-sm uppercase tracking-wider font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            {joinError && (
              <p className="text-xs font-semibold text-rose-400">{joinError}</p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsJoining(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
              >
                Болдырмау
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !joinCodeInput.trim()}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Тексерілуде...</span>
                  </>
                ) : (
                  <>
                    <span>Бөлмеге кіру</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Join Squad (Group) Modal */}
      {showSquadJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Сквадқа (Топқа) кіру</h3>
                  <p className="text-xs text-slate-400">Шақыру кодын енгізіңіз</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSquadJoinModal(false)}
                className="text-slate-400 hover:text-white p-2 rounded-xl"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Топтық видеоқоңыраулар тек топқа кірген оқушылар арасында ғана болады. Досыңыз берген шақыру кодын (мысалы <strong>KOKTUMA-26</strong>) жазып топқа қосылыңыз!
            </p>

            <form onSubmit={handleJoinSquadByCode} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Сквадтың шақыру коды
                </label>
                <input
                  type="text"
                  required
                  value={squadCodeInput}
                  onChange={(e) => setSquadCodeInput(e.target.value.toUpperCase())}
                  placeholder="KOKTUMA-26"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-sm uppercase tracking-wider font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              {squadError && (
                <p className="text-xs font-semibold text-rose-400">{squadError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSquadJoinModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
                >
                  Болдырмау
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !squadCodeInput.trim()}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Қосылуда...</span>
                    </>
                  ) : (
                    <span>Топқа қосылу</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Rooms List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {roomCategoryTab === 'group'
                ? `Белсенді топтық бөлмелер (${filteredRooms.length})`
                : `Жалғыздарға арналған танысу бөлмелері (${filteredRooms.length})`}
            </h3>
          </div>
        </div>

        {loading ? (
          <div className="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
            <span className="text-xs text-slate-400">Бөлмелер жүктелуде...</span>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="p-10 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
            {roomCategoryTab === 'group' ? (
              <>
                <span className="text-4xl">👥</span>
                <h4 className="text-base font-bold text-white">Қазір топтық Study Room жоқ</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Тек «{currentGroup?.name}» тобының адамдары арасында видеоқоңырау бастаңыз!
                </p>
                <button
                  onClick={() => {
                    setIsCreating(true);
                    setNewRoomType('group');
                    setNewRoomName(`${currentGroup?.name || 'ҰБТ'}: Оқу сессиясы`);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs inline-flex items-center gap-2 hover:bg-amber-400 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Топтық видеоқоңырау ашу</span>
                </button>
              </>
            ) : (
              <>
                <span className="text-4xl">💬</span>
                <h4 className="text-base font-bold text-white">Қазір ашық танысу бөлмесі жоқ</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Жалғыз болсаңыз, жаңа адамдармен танысып сөйлесу үшін бірінші болып танысу бөлмесін ашыңыз!
                </p>
                <button
                  onClick={() => {
                    setIsCreating(true);
                    setNewRoomType('solo_dating');
                    setNewRoomName('Танысу және бірге оқу');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-pink-500 text-white font-black text-xs inline-flex items-center gap-2 hover:bg-pink-400 transition-all shadow-lg shadow-pink-500/20"
                >
                  <Heart className="w-4 h-4" />
                  <span>Танысу бөлмесін ашу</span>
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRooms.map((room) => {
              const participantsList = Object.values(room.presence || room.participants || {});
              const onlineCount = participantsList.filter((p: any) => p.isOnline !== false).length || 1;
              const hasAccess = isMemberOfRoom(room);
              const isGroupRoom = room.roomType !== 'solo_dating';

              return (
                <div
                  key={room.id}
                  className={`p-5 rounded-3xl bg-slate-900 border transition-all flex flex-col justify-between space-y-4 shadow-lg group ${
                    isGroupRoom && !hasAccess
                      ? 'border-slate-800 opacity-75 hover:opacity-100'
                      : room.roomType === 'solo_dating'
                      ? 'border-pink-500/30 hover:border-pink-500/60'
                      : 'border-slate-800 hover:border-amber-500/40'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded-md border ${
                        room.roomType === 'solo_dating'
                          ? 'bg-pink-500/10 text-pink-400 border-pink-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {room.code || 'ROOM'}
                      </span>

                      <div className="flex items-center gap-2">
                        {isGroupRoom && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                            hasAccess
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {hasAccess ? (
                              <>
                                <ShieldCheck className="w-3 h-3" />
                                <span>Біздің топ</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3" />
                                <span>Тек топқа</span>
                              </>
                            )}
                          </span>
                        )}

                        <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{onlineCount} онлайн</span>
                        </span>
                      </div>
                    </div>

                    <h4 className="text-base font-extrabold text-white group-hover:text-amber-400 transition-colors">
                      {room.name}
                    </h4>

                    {room.topic && (
                      <p className="text-xs text-slate-400 line-clamp-1">
                        Тақырып: <strong className="text-slate-200">{room.topic}</strong>
                      </p>
                    )}

                    {isGroupRoom && (
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <span>Топ:</span>
                        <strong className="text-slate-300">{room.groupName || 'ҰБТ Сквады'}</strong>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>Хост:</span>
                      <strong className="text-slate-200">{room.hostName}</strong>
                    </div>

                    {isGroupRoom && !hasAccess ? (
                      <button
                        type="button"
                        onClick={() => {
                          setShowSquadJoinModal(true);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs flex items-center gap-1.5 border border-slate-700"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Топқа кіру</span>
                      </button>
                    ) : (
                      <button
                        id={`btn-join-room-${room.id}`}
                        onClick={() => {
                          localStorage.setItem('active_study_room_id', room.id);
                          onSelectRoom(room.id);
                        }}
                        className={`px-3.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all transform active:scale-95 ${
                          room.roomType === 'solo_dating'
                            ? 'bg-pink-500 hover:bg-pink-400 text-white shadow-md shadow-pink-500/20'
                            : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                        }`}
                      >
                        <span>{room.roomType === 'solo_dating' ? 'Танысуға қосылу' : 'Қосылу'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
