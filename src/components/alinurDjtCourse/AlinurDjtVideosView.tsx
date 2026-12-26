import React, { useState, useEffect } from 'react';
import {
  Video,
  Plus,
  Play,
  Edit2,
  Trash2,
  Clock,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Search,
  Filter,
  ShieldCheck,
  BookOpen
} from 'lucide-react';
import {
  VideoLesson,
  fetchAllVideoLessons,
  deleteVideoLesson,
  getYouTubeEmbedUrl,
  saveUserVideoProgress,
  getUserVideoProgress,
  VideoProgress
} from '../../services/videoLessonsService';
import { useApp } from '../../context/AppContext';
import { VideoManagementModal } from '../aliCourse/VideoManagementModal';
import { ALINUR_DJT_PERIODS, ALL_DJT_LESSONS } from '../../data/alinurDjtCourse/periodsData';

export const AlinurDjtVideosView: React.FC = () => {
  const { currentUser, addXpNotification, triggerCelebration } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';
  const effectiveUserId = currentUser?.id || 'guest_user';

  const [videos, setVideos] = useState<VideoLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Active playing video
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);

  // User video progress for active video
  const [progress, setProgress] = useState<VideoProgress | null>(null);
  const [isSavingProgress, setIsSavingProgress] = useState(false);

  // Admin Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<VideoLesson | null>(null);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const all = await fetchAllVideoLessons();
      // Filter videos specifically for 'alinur_djt_course' or DJT topics
      const djtVideos = all.filter(
        (v) =>
          v.courseId === 'alinur_djt_course' ||
          v.subjectId === 'world_history' ||
          ALL_DJT_LESSONS.some((l) => l.id === v.topicId)
      );
      setVideos(djtVideos);

      if (djtVideos.length > 0 && !activeVideo) {
        setActiveVideo(djtVideos[0]);
      }
    } catch (e) {
      console.warn('Error loading DJT video lessons:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  // When active video changes, load user's progress
  useEffect(() => {
    if (!activeVideo) return;
    const fetchProgress = async () => {
      const p = await getUserVideoProgress(effectiveUserId, activeVideo.id);
      setProgress(p);
    };
    fetchProgress();
  }, [activeVideo, effectiveUserId]);

  const handleDelete = async (id: string, title: string) => {
    if (!isAdmin) return;
    if (!window.confirm(`«${title}» бейнесабағын жоюға сенімдісіз бе?`)) return;
    await deleteVideoLesson(id);
    await loadVideos();
    if (activeVideo?.id === id) {
      setActiveVideo(null);
    }
  };

  const handleMarkCompleted = async () => {
    if (!activeVideo || isSavingProgress) return;
    setIsSavingProgress(true);

    const newProgress: VideoProgress = {
      userId: effectiveUserId,
      videoId: activeVideo.id,
      courseId: activeVideo.courseId || 'alinur_djt_course',
      topicId: activeVideo.topicId,
      startedAt: progress?.startedAt || new Date().toISOString(),
      completedAt: new Date().toISOString(),
      completed: true
    };

    await saveUserVideoProgress(newProgress);
    setProgress(newProgress);
    setIsSavingProgress(false);

    if (addXpNotification) {
      addXpNotification(25, `«${activeVideo.title}» бейнесабағы көрілді!`);
    }
    if (triggerCelebration) {
      triggerCelebration();
    }
  };

  const filteredVideos = videos.filter((v) => {
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.topicTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.description && v.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || v.category === selectedCategory;

    // Period match: find topic's period
    let matchesPeriod = true;
    if (selectedPeriod !== 'all') {
      const topic = ALL_DJT_LESSONS.find((l) => l.id === v.topicId);
      matchesPeriod = topic ? topic.periodId === selectedPeriod : false;
    }

    return matchesSearch && matchesCategory && matchesPeriod;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Banner & Admin Add Action */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold uppercase mb-2 border border-amber-500/20">
              <Video className="w-3.5 h-3.5" />
              <span>Дүниежүзі тарихы • Бейнесабақтар қоры</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Алинұр ДЖТ бейнедәрістері
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Дүниежүзі тарихының күрделі тақырыптары мен маңызды дәуірлерін бейнематериалдар арқылы терең түсініңіз.
            </p>
          </div>

          {/* ADMIN ONLY BUTTON: Only dalelhanali517@gmail.com can add video lessons */}
          {isAdmin && (
            <div className="shrink-0 flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingLesson(null);
                  setIsModalOpen(true);
                }}
                className="px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Бейнесабақ қосу</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ACTIVE VIDEO PLAYER (IF SELECTED) */}
      {activeVideo && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl space-y-4">
          {/* Responsive YouTube Embed 16:9 */}
          <div className="relative w-full aspect-video bg-black">
            <iframe
              src={getYouTubeEmbedUrl(activeVideo.youtubeVideoId)}
              title={activeVideo.title}
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {/* Video Metadata & Controls */}
          <div className="p-5 sm:p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {activeVideo.topicTitle}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                  {activeVideo.title}
                </h3>
              </div>

              {/* Mark as watched button */}
              <div className="shrink-0 flex items-center gap-2">
                <button
                  onClick={handleMarkCompleted}
                  disabled={isSavingProgress || progress?.completed}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
                    progress?.completed
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20 active:scale-95'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{progress?.completed ? 'Көрілді (+25 XP)' : 'Көрдім деп белгілеу'}</span>
                </button>

                {/* Admin controls for active video */}
                {isAdmin && (
                  <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                    <button
                      onClick={() => {
                        setEditingLesson(activeVideo);
                        setIsModalOpen(true);
                      }}
                      className="p-2 rounded-lg hover:bg-slate-700 text-slate-300 hover:text-white"
                      title="Өңдеу"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(activeVideo.id, activeVideo.title)}
                      className="p-2 rounded-lg hover:bg-rose-500/20 text-slate-300 hover:text-rose-400"
                      title="Жою"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {activeVideo.description && (
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed border-t border-slate-800 pt-3">
                {activeVideo.description}
              </p>
            )}
          </div>
        </div>
      )}

      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Period Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedPeriod('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedPeriod === 'all'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Барлық дәуірлер
          </button>
          {ALINUR_DJT_PERIODS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPeriod(p.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedPeriod === p.id
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[200px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Видео іздеу..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* VIDEO GRID */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
          <p className="text-slate-400 text-xs">Бейнесабақтар жүктелуде...</p>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-3">
          <Video className="w-12 h-12 text-slate-600 mx-auto" />
          <h4 className="text-base font-bold text-white">Әзірге бейнесабақтар жоқ</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {isAdmin
              ? 'Сіз кураторсыз — жоғарыдағы «Бейнесабақ қосу» батырмасы арқылы YouTube видеосын жүктей аласыз.'
              : 'Курс кураторы бұл бөлімге жақында жаңа сабақтар жүктейді.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVideos.map((video) => {
            const isPlaying = activeVideo?.id === video.id;

            return (
              <div
                key={video.id}
                onClick={() => setActiveVideo(video)}
                className={`bg-slate-900 border rounded-2xl overflow-hidden cursor-pointer transition-all hover:border-amber-500/60 group relative flex flex-col ${
                  isPlaying ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-slate-800'
                }`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-slate-950 overflow-hidden">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-slate-950 translate-x-0.5" />
                    </div>
                  </div>

                  {/* Category badge */}
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-sm text-[10px] font-bold text-amber-300 border border-slate-700">
                    {video.category}
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <span className="text-[10px] font-bold text-amber-400 block truncate">
                      {video.topicTitle}
                    </span>
                    <h4 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 mt-0.5">
                      {video.title}
                    </h4>
                  </div>

                  {/* Bottom bar with Admin buttons if admin */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>ҰБТ видеосы</span>
                    </span>

                    {/* ONLY ADMIN CAN EDIT OR DELETE */}
                    {isAdmin && (
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => {
                            setEditingLesson(video);
                            setIsModalOpen(true);
                          }}
                          className="p-1 hover:text-amber-400 text-slate-500"
                          title="Өңдеу"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(video.id, video.title)}
                          className="p-1 hover:text-rose-400 text-slate-500"
                          title="Жою"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Video Management Modal for Admin */}
      {isAdmin && (
        <VideoManagementModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingLesson(null);
          }}
          onSaved={loadVideos}
          editingLesson={editingLesson}
          defaultCourseId="alinur_djt_course"
          defaultSubjectId="world_history"
        />
      )}
    </div>
  );
};
