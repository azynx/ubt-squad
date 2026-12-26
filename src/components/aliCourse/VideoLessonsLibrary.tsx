import React, { useState, useEffect } from 'react';
import {
  Video,
  Plus,
  Search,
  Filter,
  Play,
  Edit2,
  Trash2,
  ExternalLink,
  Layers,
  Sparkles,
  RefreshCw,
  Clock,
  CheckCircle2,
  ArrowUpDown,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import {
  VideoLesson,
  fetchAllVideoLessons,
  deleteVideoLesson,
  reorderVideoLessons,
  EXISTING_COURSES
} from '../../services/videoLessonsService';
import { useApp } from '../../context/AppContext';
import { VideoManagementModal } from './VideoManagementModal';

interface VideoLessonsLibraryProps {
  onSelectTopicLesson?: (topicId: string) => void;
}

export const VideoLessonsLibrary: React.FC<VideoLessonsLibraryProps> = ({ onSelectTopicLesson }) => {
  const { currentUser } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  const [videos, setVideos] = useState<VideoLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | string | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<VideoLesson | null>(null);

  // Active playing modal
  const [activePlayVideo, setActivePlayVideo] = useState<VideoLesson | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const list = await fetchAllVideoLessons();
      setVideos(list);
    } catch (e) {
      console.warn('Error loading all videos:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!isAdmin) return;
    if (!window.confirm(`«${title}» видеоурокты жоюға сенімдісіз бе?`)) return;
    await deleteVideoLesson(id);
    loadAll();
  };

  const filteredVideos = videos.filter((v) => {
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.topicTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.description && v.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCourse = selectedCourse === 'all' || v.courseId === selectedCourse;
    const matchesCategory = selectedCategory === 'all' || v.category === selectedCategory;

    const matchesGrade =
      selectedGrade === 'all' ||
      v.grade === selectedGrade ||
      (selectedGrade === '7(8)' && (v.grade === 7 || v.grade === 8 || v.grade === 78 || v.topicTitle.includes('7') || v.topicTitle.includes('8'))) ||
      v.topicTitle.includes(`${selectedGrade}-сынып`);

    return matchesSearch && matchesCourse && matchesCategory && matchesGrade;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-red-950/20 to-slate-900 border border-red-500/20 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-bold uppercase mb-2 border border-red-500/20">
              <Video className="w-3.5 h-3.5" />
              <span>Ресми бейнесабақтар қоры</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              🎥 Видеоуроктар
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              ҰБТ Қазақстан тарихы мен математика сабақтарын ресми YouTube бейнесабақтары арқылы платформа ішінде көріңіз.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                setEditingLesson(null);
                setIsModalOpen(true);
              }}
              className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>+ Видеоурок қосу</span>
            </button>
          )}
        </div>

        {/* Grade Filter Pills */}
        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-800 flex-wrap">
          <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-amber-400" />
            <span>Сынып:</span>
          </span>
          <button
            onClick={() => setSelectedGrade('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              selectedGrade === 'all'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-850 border border-slate-800'
            }`}
          >
            Барлық сыныптар
          </button>
          <button
            onClick={() => setSelectedGrade(6)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              selectedGrade === 6
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-850 border border-slate-800'
            }`}
          >
            <span>📘 6-сынып</span>
          </button>
          <button
            onClick={() => setSelectedGrade('7(8)')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              selectedGrade === '7(8)' || selectedGrade === 78
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-850 border border-slate-800'
            }`}
          >
            <span>📗 7(8)-сынып</span>
          </button>
          <button
            onClick={() => setSelectedGrade(10)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              selectedGrade === 10
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-850 border border-slate-800'
            }`}
          >
            <span>📙 10-сынып</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="mt-3 grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Тақырып немесе атау бойынша іздеу..."
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-red-500/50"
            />
          </div>

          <div>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-red-500/50"
            >
              <option value="all">Барлық курстар</option>
              {EXISTING_COURSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-red-500/50"
            >
              <option value="all">Барлық санаттар</option>
              <option value="Толық видео">Толық видео</option>
              <option value="Қосымша түсіндіру">Қосымша түсіндіру</option>
              <option value="Қайталау">Қайталау</option>
              <option value="Қиын тақырып">Қиын тақырып</option>
            </select>
          </div>
        </div>
      </div>

      {/* Videos Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-amber-400 mx-auto mb-3" />
          <p className="text-xs text-slate-400">Видеоуроктар жүктелуде...</p>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center">
          <Video className="w-10 h-10 text-slate-500 mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-white mb-1">Видеоуроктар табылмады</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            Іздеу сүзгілерін өзгертіп көріңіз немесе жаңа бейнесабақ қосыңыз.
          </p>
          {isAdmin && (
            <button
              onClick={() => {
                setEditingLesson(null);
                setIsModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Видеоурок қосу</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl overflow-hidden flex flex-col group transition-all shadow-md hover:shadow-xl"
            >
              {/* Thumbnail with play overlay */}
              <div
                onClick={() => setActivePlayVideo(video)}
                className="relative w-full aspect-video bg-slate-950 cursor-pointer overflow-hidden"
              >
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>

                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-950/80 backdrop-blur-md text-amber-300 border border-amber-500/30">
                    {video.category}
                  </span>
                </div>

                <div className="absolute bottom-2.5 right-3 text-[10px] font-bold text-slate-300 bg-slate-950/80 px-2 py-0.5 rounded-md">
                  YouTube
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] text-amber-400 font-bold mb-1 line-clamp-1">
                    {video.topicTitle}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white line-clamp-2 leading-snug group-hover:text-amber-300 transition-colors">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {video.description}
                    </p>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="mt-4 pt-3.5 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActivePlayVideo(video)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 text-red-400" />
                      <span>Көру</span>
                    </button>

                    {onSelectTopicLesson && (
                      <button
                        onClick={() => onSelectTopicLesson(video.topicId)}
                        title="Параграфқа өту"
                        className="px-2.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Параграфқа</span>
                      </button>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingLesson(video);
                          setIsModalOpen(true);
                        }}
                        title="Өзгерту"
                        className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(video.id, video.title)}
                        title="Жою"
                        className="p-2 rounded-xl bg-slate-800/80 text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Embedded Player Modal */}
      {activePlayVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl my-6">
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 shrink-0">
                  {activePlayVideo.category}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {activePlayVideo.title}
                </h3>
              </div>
              <button
                onClick={() => setActivePlayVideo(null)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors shrink-0 ml-3"
              >
                ✕
              </button>
            </div>

            <div className="relative w-full pb-[56.25%] bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activePlayVideo.youtubeVideoId}?autoplay=1&rel=0`}
                title={activePlayVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>

            <div className="p-4 sm:p-6 bg-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-amber-400 font-semibold mb-1">
                  {activePlayVideo.topicTitle}
                </div>
                <div className="text-xs text-slate-300 max-w-xl">
                  {activePlayVideo.description || 'ҰБТ SQUAD ресми бейнесабағы'}
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                {onSelectTopicLesson && (
                  <button
                    onClick={() => {
                      const tId = activePlayVideo.topicId;
                      setActivePlayVideo(null);
                      onSelectTopicLesson(tId);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Толық параграфты ашу</span>
                  </button>
                )}
                <button
                  onClick={() => setActivePlayVideo(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold transition-colors"
                >
                  Жабу
                </button>
              </div>
            </div>
          </div>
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
          onSaved={loadAll}
          editingLesson={editingLesson}
        />
      )}
    </div>
  );
};
