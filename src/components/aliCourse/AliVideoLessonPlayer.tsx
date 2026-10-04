import React, { useState, useEffect } from 'react';
import {
  Play,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Layers,
  Award,
  Video,
  ExternalLink,
  ChevronRight,
  ArrowRight,
  GraduationCap
} from 'lucide-react';
import {
  VideoLesson,
  VideoProgress,
  fetchVideosForTopic,
  getYouTubeEmbedUrl,
  getUserVideoProgress,
  saveUserVideoProgress,
  deleteVideoLesson
} from '../../services/videoLessonsService';
import { useApp } from '../../context/AppContext';
import { VideoManagementModal } from './VideoManagementModal';

interface AliVideoLessonPlayerProps {
  courseId: string;
  topicId: string;
  topicTitle: string;
  onOpenQuiz: () => void;
}

export const AliVideoLessonPlayer: React.FC<AliVideoLessonPlayerProps> = ({
  courseId,
  topicId,
  topicTitle,
  onOpenQuiz
}) => {
  const { currentUser, addXpNotification, triggerCelebration } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';
  const effectiveUserId = currentUser?.id || 'guest_user';

  const [videos, setVideos] = useState<VideoLesson[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // User video progress for the current selected video
  const [progress, setProgress] = useState<VideoProgress | null>(null);
  const [isSavingProgress, setIsSavingProgress] = useState(false);

  // Admin modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<VideoLesson | null>(null);

  // Load videos for this topic
  const loadTopicVideos = async () => {
    setLoading(true);
    try {
      const list = await fetchVideosForTopic(courseId, topicId);
      setVideos(list);
      if (list.length > 0 && (!selectedVideoId || !list.some((v) => v.id === selectedVideoId))) {
        setSelectedVideoId(list[0].id);
      }
    } catch (e) {
      console.warn('Error loading topic videos:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTopicVideos();
  }, [courseId, topicId]);

  // Load user progress for the active video
  useEffect(() => {
    if (!selectedVideoId) {
      setProgress(null);
      return;
    }

    const loadProgress = async () => {
      const p = await getUserVideoProgress(effectiveUserId, selectedVideoId);
      setProgress(p);
    };

    loadProgress();
  }, [selectedVideoId, effectiveUserId]);

  const activeVideo = videos.find((v) => v.id === selectedVideoId) || videos[0];

  // Action: Mark video started
  const handleStartWatching = async () => {
    if (!activeVideo) return;
    const now = new Date().toISOString();

    const newProgress: VideoProgress = {
      userId: effectiveUserId,
      videoId: activeVideo.id,
      courseId: activeVideo.courseId,
      topicId: activeVideo.topicId,
      startedAt: progress?.startedAt || now,
      completed: progress?.completed || false,
      completedAt: progress?.completedAt
    };

    setProgress(newProgress);
    await saveUserVideoProgress(newProgress);
  };

  // Action: Mark video completed ("Сабақты аяқтау")
  const handleCompleteLesson = async () => {
    if (!activeVideo) return;
    setIsSavingProgress(true);

    const now = new Date().toISOString();
    const newProgress: VideoProgress = {
      userId: effectiveUserId,
      videoId: activeVideo.id,
      courseId: activeVideo.courseId,
      topicId: activeVideo.topicId,
      startedAt: progress?.startedAt || now,
      completedAt: now,
      completed: true
    };

    setProgress(newProgress);
    await saveUserVideoProgress(newProgress);

    // Reward XP and celebrate
    addXpNotification(25, 'Бейнесабақ аяқталды! +25 XP');
    triggerCelebration();

    setIsSavingProgress(false);
  };

  const handleDeleteVideo = async (id: string, title: string) => {
    if (!isAdmin) return;
    if (!window.confirm(`«${title}» видеоурокты жоюға сенімдісіз бе?`)) return;
    await deleteVideoLesson(id);
    loadTopicVideos();
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <RefreshCw className="w-8 h-8 animate-spin text-amber-400 mx-auto mb-3" />
        <p className="text-xs text-slate-400">Видеоуроктар жүктелуде...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Admin Action Bar */}
      {isAdmin && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5 text-xs text-amber-300 font-bold">
            <div className="w-6 h-6 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Video className="w-3.5 h-3.5" />
            </div>
            <span>Администратор режимі: Осы параграфқа видеоурок қосу немесе басқару</span>
          </div>
          <button
            onClick={() => {
              setEditingLesson(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 hover:bg-amber-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ Осы параграфқа видеоурок қосу</span>
          </button>
        </div>
      )}

      {/* When no videos are attached to this topic yet */}
      {videos.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 text-center">
          <div className="w-16 h-16 rounded-3xl bg-slate-800/80 border border-slate-700/50 flex items-center justify-center text-slate-400 mx-auto mb-4">
            <Video className="w-8 h-8 text-amber-400/80" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">
            Бұл тақырыпқа әзірге бейнесабақ қосылмаған
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
            Мұғалімдер мен куратор жақында осы тақырып бойынша қосымша түсіндіру видеоларын бекітеді.
            Әзірге конспект, карточкалар мен тест арқылы біліміңізді тексеруді ұсынамыз.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {isAdmin && (
              <button
                onClick={() => {
                  setEditingLesson(null);
                  setIsModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-2xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>+ Осы параграфқа видеоурок қосу</span>
              </button>
            )}
            <button
              onClick={onOpenQuiz}
              className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700 transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>Тақырып бойынша тестке өту</span>
            </button>
          </div>
        </div>
      ) : (
        /* Video Player & Lessons List */
        <div className="space-y-6">
          {/* Multiple Videos Navigation Tabs (if > 1 video) */}
          {videos.length > 1 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none">
              <span className="text-xs text-slate-400 font-bold px-2 shrink-0 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>Бейнесабақтар ({videos.length}):</span>
              </span>
              {videos.map((vid, idx) => {
                const isActive = vid.id === activeVideo.id;
                return (
                  <button
                    key={vid.id}
                    onClick={() => setSelectedVideoId(vid.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-2 ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                        : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
                    }`}
                  >
                    <span className="opacity-80">#{idx + 1}</span>
                    <span className="max-w-[200px] truncate">{vid.title}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Embedded Official YouTube Player Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            {/* 16:9 Responsive Video Container */}
            <div className="relative w-full pb-[56.25%] bg-black">
              <iframe
                src={getYouTubeEmbedUrl(activeVideo.youtubeVideoId)}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>

            {/* Video Details & Interaction Controls */}
            <div className="p-5 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {activeVideo.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      {activeVideo.topicTitle}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
                    <span>{activeVideo.title}</span>
                  </h2>
                </div>

                {/* Status indicators */}
                <div className="flex items-center gap-2 shrink-0">
                  {progress?.completed ? (
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Видео аяқталды</span>
                    </div>
                  ) : progress?.startedAt ? (
                    <div className="px-3 py-1.5 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-bold flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5" />
                      <span>Видео басталды</span>
                    </div>
                  ) : (
                    <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 text-xs font-medium flex items-center gap-1.5">
                      <span>Көрілмеген</span>
                    </div>
                  )}

                  {isAdmin && (
                    <div className="flex items-center gap-1.5 ml-2 border-l border-slate-800 pl-2">
                      <button
                        onClick={() => {
                          setEditingLesson(activeVideo);
                          setIsModalOpen(true);
                        }}
                        title="Өзгерту"
                        className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteVideo(activeVideo.id, activeVideo.title)}
                        title="Жою"
                        className="p-2 rounded-xl bg-slate-800 text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Description (if provided) */}
              {activeVideo.description && (
                <div className="py-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-b border-slate-800">
                  {activeVideo.description}
                </div>
              )}

              {/* Action Buttons: "Видео бастау" & "Сабақты аяқтау" */}
              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  {!progress?.startedAt && (
                    <button
                      onClick={handleStartWatching}
                      className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors"
                    >
                      <Play className="w-4 h-4 text-amber-400" />
                      <span>Видеоны бастау</span>
                    </button>
                  )}

                  <button
                    onClick={handleCompleteLesson}
                    disabled={isSavingProgress}
                    className={`px-6 py-3.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 ${
                      progress?.completed
                        ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/40'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                    }`}
                  >
                    {isSavingProgress ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>{progress?.completed ? 'Қайта бекіту (Аяқталған)' : 'Сабақты аяқтау'}</span>
                  </button>

                  {isAdmin && (
                    <button
                      onClick={() => {
                        setEditingLesson(null);
                        setIsModalOpen(true);
                      }}
                      className="px-4 py-3 rounded-2xl bg-slate-850 hover:bg-slate-800 text-amber-300 font-bold text-xs border border-amber-500/30 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-4 h-4 text-amber-400" />
                      <span>Тағы видео қосу</span>
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-400 font-medium text-right">
                  ҰБТ SQUAD ресми бейнесабағы
                </div>
              </div>
            </div>
          </div>

          {/* Post-Video Practice Banner (when completed) */}
          {progress?.completed && (
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-amber-950/30 border border-emerald-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Видео аяқталды 🎉</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Енді өзіңді тексер!
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-md">
                  Бейнесабақта алған біліміңді бекіту үшін осы тақырып бойынша авторлық сұрақтар мен тестті орындап көр.
                </p>
              </div>

              <button
                onClick={onOpenQuiz}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-amber-500/20 transition-all active:scale-95 shrink-0"
              >
                <span>Тақырып бойынша тест</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Admin Video Modal */}
      {isAdmin && (
        <VideoManagementModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingLesson(null);
          }}
          onSaved={loadTopicVideos}
          editingLesson={editingLesson}
          defaultCourseId={courseId}
          defaultSubjectId="history"
          defaultTopicId={topicId}
        />
      )}
    </div>
  );
};
