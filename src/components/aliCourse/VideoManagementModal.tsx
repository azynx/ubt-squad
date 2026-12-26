import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Video,
  Save,
  Trash2,
  Edit2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Layers,
  ArrowUpDown,
  Search,
  BookOpen,
  GraduationCap,
  ShieldAlert
} from 'lucide-react';
import {
  VideoLesson,
  VideoCategory,
  VIDEO_CATEGORIES,
  EXISTING_COURSES,
  getExistingTopics,
  extractYouTubeVideoId,
  fetchYouTubeMetadata,
  saveVideoLesson
} from '../../services/videoLessonsService';
import { useApp } from '../../context/AppContext';

interface VideoManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
  editingLesson?: VideoLesson | null;
  defaultCourseId?: string;
  defaultSubjectId?: string;
  defaultTopicId?: string;
}

export const VideoManagementModal: React.FC<VideoManagementModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  editingLesson,
  defaultCourseId = 'ali_course',
  defaultSubjectId = 'history',
  defaultTopicId
}) => {
  const { currentUser } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [extractedVideoId, setExtractedVideoId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [subjectId, setSubjectId] = useState(defaultSubjectId);
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [topicSearch, setTopicSearch] = useState('');
  const [topicId, setTopicId] = useState(defaultTopicId || '');
  const [category, setCategory] = useState<VideoCategory>('Толық видео');
  const [order, setOrder] = useState<number>(1);

  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // All available topics for course & subject
  const allTopicsForCourse = useMemo(() => {
    return getExistingTopics(courseId, subjectId);
  }, [courseId, subjectId]);

  // Filtered topics by selected grade & search term
  const filteredTopics = useMemo(() => {
    return allTopicsForCourse.filter((t) => {
      if (selectedGrade !== 'all' && t.grade !== undefined && t.grade !== selectedGrade) {
        return false;
      }
      if (topicSearch.trim()) {
        const query = topicSearch.toLowerCase().trim();
        const matchesTitle = t.title.toLowerCase().includes(query);
        const matchesPara = t.paragraphNumber && t.paragraphNumber.toLowerCase().includes(query);
        const matchesGrade = t.grade && `${t.grade}`.includes(query);
        return matchesTitle || matchesPara || matchesGrade;
      }
      return true;
    });
  }, [allTopicsForCourse, selectedGrade, topicSearch]);

  // Initialize form when opening or editing
  useEffect(() => {
    if (editingLesson) {
      setYoutubeUrl(editingLesson.youtubeUrl);
      setExtractedVideoId(editingLesson.youtubeVideoId);
      setTitle(editingLesson.title);
      setDescription(editingLesson.description || '');
      setThumbnailUrl(editingLesson.thumbnailUrl);
      setCourseId(editingLesson.courseId);
      setSubjectId(editingLesson.subjectId);
      setTopicId(editingLesson.topicId);
      if (editingLesson.grade) {
        setSelectedGrade(editingLesson.grade);
      } else {
        const matched = allTopicsForCourse.find((t) => t.id === editingLesson.topicId);
        setSelectedGrade(matched?.grade || 'all');
      }
      setCategory(editingLesson.category);
      setOrder(editingLesson.order || 1);
    } else {
      setYoutubeUrl('');
      setExtractedVideoId(null);
      setTitle('');
      setDescription('');
      setThumbnailUrl('');
      setCourseId(defaultCourseId);
      setSubjectId(defaultSubjectId);

      // If opened with a default topic, auto-detect its grade
      if (defaultTopicId) {
        const matched = allTopicsForCourse.find((t) => t.id === defaultTopicId);
        setTopicId(defaultTopicId);
        if (matched?.grade) {
          setSelectedGrade(matched.grade);
        } else {
          setSelectedGrade('all');
        }
      } else {
        setSelectedGrade(6); // Default to 6th grade for Ali Course
        const first6 = allTopicsForCourse.find((t) => t.grade === 6) || allTopicsForCourse[0];
        setTopicId(first6?.id || '');
      }

      setCategory('Толық видео');
      setOrder(1);
    }
    setTopicSearch('');
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [editingLesson, isOpen, defaultCourseId, defaultSubjectId, defaultTopicId]);

  // When grade filter changes, if currently selected topic isn't in filtered list, select the first matching topic
  const handleGradeChange = (grade: number | 'all') => {
    setSelectedGrade(grade);
    const matching = allTopicsForCourse.filter((t) => grade === 'all' || t.grade === grade);
    if (matching.length > 0 && !matching.some((t) => t.id === topicId)) {
      setTopicId(matching[0].id);
    }
  };

  // When YouTube URL is entered or pasted, extract ID and auto-fetch metadata
  const handleUrlChange = async (url: string) => {
    setYoutubeUrl(url);
    setErrorMsg(null);

    const vId = extractYouTubeVideoId(url);
    setExtractedVideoId(vId);

    if (vId) {
      const fallbackThumb = `https://img.youtube.com/vi/${vId}/hqdefault.jpg`;
      setThumbnailUrl(fallbackThumb);

      // Auto-fetch metadata if title is empty
      setIsFetchingMetadata(true);
      try {
        const meta = await fetchYouTubeMetadata(url, vId);
        if (meta.title && !title) {
          setTitle(meta.title);
        }
        if (meta.thumbnailUrl) {
          setThumbnailUrl(meta.thumbnailUrl);
        }
      } catch (err) {
        console.warn('Metadata fetch error:', err);
      } finally {
        setIsFetchingMetadata(false);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isAdmin) {
      setErrorMsg('Тек бас әкімші (dalelhanali517@gmail.com) видеоурок қоса немесе өзгерте алады.');
      return;
    }

    if (!youtubeUrl.trim()) {
      setErrorMsg('YouTube сілтемесін енгізіңіз.');
      return;
    }

    const videoId = extractedVideoId || extractYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      setErrorMsg('Жарамсыз YouTube сілтемесі. Сілтемені тексеріп, қайта қойыңыз.');
      return;
    }

    if (!topicId) {
      setErrorMsg('Параграфты немесе тақырыпты таңдаңыз.');
      return;
    }

    const selectedTopic = allTopicsForCourse.find((t) => t.id === topicId);
    const selectedCourse = EXISTING_COURSES.find((c) => c.id === courseId);

    const finalTitle = title.trim() || selectedTopic?.title || 'Тақырыптық видеоурок';
    const finalThumbnail = thumbnailUrl || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    setIsSaving(true);

    try {
      await saveVideoLesson({
        id: editingLesson?.id,
        youtubeUrl: youtubeUrl.trim(),
        youtubeVideoId: videoId,
        title: finalTitle,
        description: description.trim(),
        thumbnailUrl: finalThumbnail,
        courseId,
        courseName: selectedCourse?.name || 'Алидың авторлық курсы',
        subjectId,
        subjectName: selectedCourse?.subjectName || 'Қазақстан тарихы',
        topicId,
        topicTitle: selectedTopic?.title || topicId,
        grade: selectedTopic?.grade,
        paragraphNumber: selectedTopic?.paragraphNumber,
        category,
        order: Number(order) || 1,
        createdBy: currentUser?.email || 'dalelhanali517@gmail.com',
        published: true
      });

      setSuccessMsg('Видеоурок сәтті сақталды! Барлық қатысушыларға осы параграф ішінде көрінеді.');
      setTimeout(() => {
        if (onSaved) onSaved();
        onClose();
      }, 700);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Сақтау кезінде қате орын алды.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">
                {editingLesson ? 'Видеоурокты өзгерту' : '+ Видеоурок қосу'}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Админ
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Сынып пен параграфты таңдап, YouTube видеосын барлық оқушыларға қолжетімді етіп бекітіңіз
            </p>
          </div>
        </div>

        {/* Security Warning if not admin */}
        {!isAdmin && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400" />
            <div>
              <strong>Рұқсат шектелген:</strong> Тек <code>dalelhanali517@gmail.com</code> аккаунты видео сақтай алады.
            </div>
          </div>
        )}

        {/* Status Alerts */}
        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4 text-sm">
          {/* 1. YouTube URL input */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-red-400" />
                <span>YouTube сілтемесі *</span>
              </span>
              {isFetchingMetadata && (
                <span className="text-[11px] text-amber-400 flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Ақпарат алынуда...
                </span>
              )}
            </label>
            <input
              type="text"
              required
              value={youtubeUrl}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... немесе https://youtu.be/..."
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-red-500/50 transition-colors"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Сілтемені қойған сәтте Video ID мен мұқаба суреті автоматты түрде анықталады.
            </p>
          </div>

          {/* Video Preview Card (if extracted) */}
          {extractedVideoId && (
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-3">
              <div className="relative w-24 h-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                <img
                  src={thumbnailUrl || `https://img.youtube.com/vi/${extractedVideoId}/hqdefault.jpg`}
                  alt="Алдын ала қарау"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                  <Video className="w-5 h-5 text-red-500 drop-shadow" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Video ID: {extractedVideoId}</span>
                </div>
                <div className="text-xs font-bold text-white truncate mt-0.5">
                  {title || 'Тақырып автоматты қойылады немесе төменде жаза аласыз'}
                </div>
              </div>
            </div>
          )}

          {/* 2. Course & Subject Selection */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Курс *
              </label>
              <select
                value={courseId}
                onChange={(e) => {
                  const val = e.target.value;
                  setCourseId(val);
                  const matched = EXISTING_COURSES.find((c) => c.id === val);
                  if (matched) setSubjectId(matched.subjectId);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500/50"
              >
                {EXISTING_COURSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Пән *
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500/50"
              >
                <option value="history">Қазақстан тарихы</option>
                <option value="math">Математикалық сауаттылық</option>
              </select>
            </div>
          </div>

          {/* 3. Grade / Сынып таңдау (Super convenient pills for Ali Course / History) */}
          {courseId === 'ali_course' && (
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <label className="block text-xs font-bold text-amber-400 mb-2 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>Сыныпты таңдаңыз (Параграфтар сүзгісі):</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleGradeChange(6)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    selectedGrade === 6
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-850 border border-slate-800'
                  }`}
                >
                  <span>📘 6-сынып</span>
                  <span className="text-[10px] opacity-80">(22 §)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGradeChange(10)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    selectedGrade === 10
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-850 border border-slate-800'
                  }`}
                >
                  <span>📙 10-сынып</span>
                  <span className="text-[10px] opacity-80">(22 §)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGradeChange('all')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    selectedGrade === 'all'
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-850 border border-slate-800'
                  }`}
                >
                  <span>Барлық сыныптар</span>
                </button>
              </div>
            </div>
          )}

          {/* 4. Topic / Paragraph Selection with quick search */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>Параграф / Тақырып *</span>
              </label>
              <span className="text-[11px] text-slate-400">
                {filteredTopics.length} параграф табылды
              </span>
            </div>

            {/* Quick Paragraph Search Filter */}
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topicSearch}
                onChange={(e) => setTopicSearch(e.target.value)}
                placeholder="Параграфты атауы немесе нөмірі бойынша жылдам іздеу (мысалы: §1, Түрік, 15)..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500/50"
              />
            </div>

            {/* Paragraph Select Dropdown */}
            <select
              value={topicId}
              required
              onChange={(e) => setTopicId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500/50"
            >
              {filteredTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            {filteredTopics.length === 0 && (
              <p className="text-[11px] text-amber-400/80 mt-1">
                Іздеу бойынша параграф табылмады. Сүзгіні тазалаңыз.
              </p>
            )}
          </div>

          {/* 5. Video Title (Optional/Manual override) */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Видео атауы (міндетті емес, бос қалса тақырып атауы алынады)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Мысалы: Түрік қағанаты — толық түсіндіру"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500/50"
            />
          </div>

          {/* 6. Category & Order */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Санаты *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VideoCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500/50"
              >
                {VIDEO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Реттік нөмірі (Орны)
              </label>
              <input
                type="number"
                min="1"
                max="99"
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500/50"
              />
            </div>
          </div>

          {/* 7. Description (Optional) */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Сипаттама (міндетті емес)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Бейнесабақта қарастырылатын негізгі түйіндер мен ескертпелер..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500/50 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-750 transition-colors"
            >
              Бас тарту
            </button>
            <button
              type="submit"
              disabled={isSaving || !isAdmin}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Сақталуда...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Сақтау</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
