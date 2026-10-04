import { apiFetch } from '../lib/apiFetch';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { allGrade6Lessons } from '../data/aliCourse/grade6Data';
import { allGrade10Lessons } from '../data/aliCourse/grade10Data';
import { ALL_DJT_LESSONS } from '../data/alinurDjtCourse/periodsData';

export type VideoCategory =
  | 'Қосымша түсіндіру'
  | 'Толық видео'
  | 'Қайталау'
  | 'Қиын тақырып';

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'Қосымша түсіндіру',
  'Толық видео',
  'Қайталау',
  'Қиын тақырып'
];

export interface VideoLesson {
  id: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  courseId: string;
  courseName?: string;
  subjectId: string;
  subjectName?: string;
  topicId: string;
  topicTitle: string;
  grade?: number;
  paragraphNumber?: string;
  category: VideoCategory;
  order: number;
  createdAt: string;
  createdBy: string;
  published?: boolean;
}

export interface VideoProgress {
  userId: string;
  videoId: string;
  courseId: string;
  topicId: string;
  startedAt?: string;
  completedAt?: string;
  completed: boolean;
}

export interface CourseOption {
  id: string;
  name: string;
  subjectId: string;
  subjectName: string;
}

export interface TopicOption {
  id: string;
  title: string;
  courseId: string;
  subjectId: string;
  grade?: number;
  paragraphNumber?: string;
}

/**
 * Robust YouTube video ID extraction for all YouTube URL variants
 */
export function extractYouTubeVideoId(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();

  // Handle direct 11-char ID input
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Common YouTube URL regex patterns
  const patterns = [
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/|live\/))([a-zA-Z0-9_-]{11})/,
    /youtube-nocookie\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Generate safe embedded URL
 */
export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&enablejsapi=1`;
}

/**
 * Get standard YouTube thumbnail URL
 */
export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Safely retrieve video metadata (title and thumbnail)
 */
export async function fetchYouTubeMetadata(
  url: string,
  videoId: string
): Promise<{ title: string; thumbnailUrl: string }> {
  const fallbackThumbnail = getYouTubeThumbnailUrl(videoId);

  try {
    const res = await apiFetch(`/api/youtube-metadata?url=${encodeURIComponent(url)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.title || data.thumbnailUrl) {
        return {
          title: data.title || '',
          thumbnailUrl: data.thumbnailUrl || fallbackThumbnail
        };
      }
    }
  } catch (e) {
    console.warn('Could not fetch YouTube oEmbed metadata:', e);
  }

  return {
    title: '',
    thumbnailUrl: fallbackThumbnail
  };
}

/**
 * List of existing courses
 */
export const EXISTING_COURSES: CourseOption[] = [
  {
    id: 'alinur_djt_course',
    name: 'Алинұр ДЖТ курсы',
    subjectId: 'world_history',
    subjectName: 'Дүниежүзі тарихы'
  },
  {
    id: 'ali_course',
    name: 'Алидың авторлық курсы',
    subjectId: 'history',
    subjectName: 'Қазақстан тарихы'
  },
  {
    id: 'ubt_history',
    name: 'ҰБТ SQUAD — Қазақстан тарихы',
    subjectId: 'history',
    subjectName: 'Қазақстан тарихы'
  },
  {
    id: 'ubt_math',
    name: 'ҰБТ SQUAD — Математикалық сауаттылық',
    subjectId: 'math',
    subjectName: 'Математикалық сауаттылық'
  }
];

/**
 * Build list of all existing topics from existing course files
 */
export function getExistingTopics(
  courseId?: string,
  subjectId?: string,
  grade?: number
): TopicOption[] {
  const topics: TopicOption[] = [];

  // Alinur DJT Course topics (World History)
  ALL_DJT_LESSONS.forEach((l) => {
    topics.push({
      id: l.id,
      title: `№${l.unitNumber} • ${l.title}`,
      courseId: 'alinur_djt_course',
      subjectId: 'world_history',
      paragraphNumber: `№${l.unitNumber}`
    });
  });

  // Ali's course - 6th grade
  allGrade6Lessons.forEach((l) => {
    topics.push({
      id: l.id,
      title: `§${l.paragraphNumber} • 6-сынып ${l.title}`,
      courseId: 'ali_course',
      subjectId: 'history',
      grade: 6,
      paragraphNumber: l.paragraphNumber
    });
  });

  // Ali's course - 10th grade
  allGrade10Lessons.forEach((l) => {
    topics.push({
      id: l.id,
      title: `§${l.paragraphNumber} • 10-сынып ${l.title}`,
      courseId: 'ali_course',
      subjectId: 'history',
      grade: 10,
      paragraphNumber: l.paragraphNumber
    });
  });

  // General History topics
  const historyGeneral = [
    { id: 'hist_ancient', title: 'Ежелгі Қазақстан' },
    { id: 'hist_saka', title: 'Сақтар' },
    { id: 'hist_huns', title: 'Ғұндар' },
    { id: 'hist_turkic', title: 'Түрік қағанаты' },
    { id: 'hist_khanate', title: 'Қазақ хандығы' },
    { id: 'hist_qasym', title: 'Қасым хан' },
    { id: 'hist_haqnazar', title: 'Хақназар хан' },
    { id: 'hist_tauke', title: 'Тәуке хан' },
    { id: 'hist_abylai', title: 'Абылай хан' },
    { id: 'hist_russian_empire', title: 'Ресей империясы кезеңі' },
    { id: 'hist_alash', title: 'Алаш қозғалысы' },
    { id: 'hist_soviet', title: 'Кеңес дәуірі' },
    { id: 'hist_ww2', title: 'Ұлы Отан соғысы' },
    { id: 'hist_independence', title: 'Қазақстанның тәуелсіздігі' },
    { id: 'hist_independent_kz', title: 'Тәуелсіз Қазақстан' }
  ];

  historyGeneral.forEach((t) => {
    topics.push({
      id: t.id,
      title: t.title,
      courseId: 'ubt_history',
      subjectId: 'history'
    });
  });

  // Math topics
  const mathGeneral = [
    { id: 'math_percentages', title: 'Проценттер мен пропорциялар' },
    { id: 'math_logic', title: 'Логикалық есептер мен заңдылықтар' },
    { id: 'math_geometry', title: 'Геометрия және фигуралар ауданы' },
    { id: 'math_speed', title: 'Қозғалыс, жылдамдық және уақыт' },
    { id: 'math_combinatorics', title: 'Комбинаторика және ықтималдық' },
    { id: 'math_equations', title: 'Теңдеулер мен теңсіздіктер' }
  ];

  mathGeneral.forEach((t) => {
    topics.push({
      id: t.id,
      title: t.title,
      courseId: 'ubt_math',
      subjectId: 'math'
    });
  });

  return topics.filter((t) => {
    if (courseId && t.courseId !== courseId) return false;
    if (subjectId && t.subjectId !== subjectId) return false;
    if (grade !== undefined && grade !== null && t.grade !== undefined && t.grade !== grade) return false;
    return true;
  });
}

// Initial starter educational videos
const DEFAULT_STARTER_VIDEOS: VideoLesson[] = [
  {
    id: 'starter_video_turkic_1',
    youtubeUrl: 'https://www.youtube.com/watch?v=0k-U-X-E6Fw',
    youtubeVideoId: '0k-U-X-E6Fw',
    title: 'Түрік қағанаты (552–603 жж.) — Негізгі оқиғалар мен басшылар',
    description: 'Түрік қағанатының құрылуы, Бумын мен Мұқан қағандар кезеңі, саяси және мәдени дамуы.',
    thumbnailUrl: 'https://img.youtube.com/vi/0k-U-X-E6Fw/hqdefault.jpg',
    courseId: 'ali_course',
    courseName: 'Алидың авторлық курсы',
    subjectId: 'history',
    subjectName: 'Қазақстан тарихы',
    topicId: '6_p1',
    topicTitle: '§1 • 6-сынып Түрік қағанаты (552–603 жылдар)',
    category: 'Толық видео',
    order: 1,
    createdAt: new Date().toISOString(),
    createdBy: 'dalelhanali517@gmail.com',
    published: true
  },
  {
    id: 'starter_video_turkic_2',
    youtubeUrl: 'https://www.youtube.com/watch?v=kXx3yD2aW00',
    youtubeVideoId: 'kXx3yD2aW00',
    title: 'Түрік қағанаты — ҰБТ-да жиі келетін сұрақтар мен даталарды қайталау',
    description: 'Жоғары балл жинауға арналған маңызды даталар мен карталық фактілер.',
    thumbnailUrl: 'https://img.youtube.com/vi/kXx3yD2aW00/hqdefault.jpg',
    courseId: 'ali_course',
    courseName: 'Алидың авторлық курсы',
    subjectId: 'history',
    subjectName: 'Қазақстан тарихы',
    topicId: '6_p1',
    topicTitle: '§1 • 6-сынып Түрік қағанаты (552–603 жылдар)',
    category: 'Қайталау',
    order: 2,
    createdAt: new Date().toISOString(),
    createdBy: 'dalelhanali517@gmail.com',
    published: true
  },
  {
    id: 'starter_video_djt_1',
    youtubeUrl: 'https://www.youtube.com/watch?v=0k-U-X-E6Fw',
    youtubeVideoId: '0k-U-X-E6Fw',
    title: 'Ежелгі дүние өркениеттері — Ніл мен Қосөзен, Хаммурапи заңдары',
    description: 'Ежелгі Мысыр, Шумер сына жазуы, Вавилон мемлекеті және ҰБТ сұрақтарын талдау.',
    thumbnailUrl: 'https://img.youtube.com/vi/0k-U-X-E6Fw/hqdefault.jpg',
    courseId: 'alinur_djt_course',
    courseName: 'Алинұр ДЖТ курсы',
    subjectId: 'world_history',
    subjectName: 'Дүниежүзі тарихы',
    topicId: 'ancient_1',
    topicTitle: '№1 • Ежелгі Мысыр және Қосөзен өркениеттері',
    category: 'Толық видео',
    order: 1,
    createdAt: new Date().toISOString(),
    createdBy: 'dalelhanali517@gmail.com',
    published: true
  },
  {
    id: 'starter_video_djt_2',
    youtubeUrl: 'https://www.youtube.com/watch?v=kXx3yD2aW00',
    youtubeVideoId: 'kXx3yD2aW00',
    title: 'Орта ғасырлар — Франк мемлекеті, Араб халифаты және 1453 ж. Константинополь',
    description: 'Верден шарты, Һижра жыл санауы, Крест жорықтары мен Византияның құлауы.',
    thumbnailUrl: 'https://img.youtube.com/vi/kXx3yD2aW00/hqdefault.jpg',
    courseId: 'alinur_djt_course',
    courseName: 'Алинұр ДЖТ курсы',
    subjectId: 'world_history',
    subjectName: 'Дүниежүзі тарихы',
    topicId: 'med_1',
    topicTitle: '№5 • Франк мемлекеті және Византия империясы',
    category: 'Қайталау',
    order: 2,
    createdAt: new Date().toISOString(),
    createdBy: 'dalelhanali517@gmail.com',
    published: true
  }
];

const LOCAL_STORAGE_VIDEOS_KEY = 'ubt_squad_video_lessons';

/**
 * Fetch video lessons for a specific course topic
 */
export async function fetchVideosForTopic(
  courseId: string,
  topicId: string
): Promise<VideoLesson[]> {
  try {
    const q = query(
      collection(db, 'videoLessons'),
      where('courseId', '==', courseId),
      where('topicId', '==', topicId)
    );
    const snap = await getDocs(q);
    const videos: VideoLesson[] = [];
    snap.forEach((d) => {
      const data = d.data() as VideoLesson;
      if (data.published !== false) {
        videos.push({ ...data, id: d.id });
      }
    });

    if (videos.length > 0) {
      return videos.sort((a, b) => (a.order || 0) - (b.order || 0));
    }
  } catch (e) {
    console.warn('Firestore fetchVideosForTopic fallback:', e);
  }

  // Fallback to local storage or starter videos
  try {
    const local = localStorage.getItem(LOCAL_STORAGE_VIDEOS_KEY);
    const stored: VideoLesson[] = local ? JSON.parse(local) : DEFAULT_STARTER_VIDEOS;
    return stored
      .filter((v) => v.courseId === courseId && v.topicId === topicId && v.published !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch {
    return DEFAULT_STARTER_VIDEOS.filter(
      (v) => v.courseId === courseId && v.topicId === topicId
    );
  }
}

/**
 * Fetch all video lessons (for Admin overview and library)
 */
export async function fetchAllVideoLessons(): Promise<VideoLesson[]> {
  try {
    const snap = await getDocs(collection(db, 'videoLessons'));
    const videos: VideoLesson[] = [];
    snap.forEach((d) => {
      videos.push({ ...(d.data() as VideoLesson), id: d.id });
    });

    if (videos.length > 0) {
      return videos.sort((a, b) => (a.order || 0) - (b.order || 0));
    }
  } catch (e) {
    console.warn('Firestore fetchAllVideoLessons fallback:', e);
  }

  try {
    const local = localStorage.getItem(LOCAL_STORAGE_VIDEOS_KEY);
    if (local) {
      return JSON.parse(local);
    }
  } catch {}

  return DEFAULT_STARTER_VIDEOS;
}

/**
 * Save or update a video lesson
 */
export async function saveVideoLesson(
  lesson: Omit<VideoLesson, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
): Promise<VideoLesson> {
  const docId = lesson.id || `vid_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const fullLesson: VideoLesson = {
    ...lesson,
    id: docId,
    createdAt: lesson.createdAt || new Date().toISOString(),
    published: lesson.published !== false
  };

  // 1. Save to Firestore
  try {
    await setDoc(doc(db, 'videoLessons', docId), fullLesson, { merge: true });
  } catch (e) {
    console.warn('Firestore saveVideoLesson fallback to local:', e);
  }

  // 2. Sync to local storage
  try {
    const local = localStorage.getItem(LOCAL_STORAGE_VIDEOS_KEY);
    let list: VideoLesson[] = local ? JSON.parse(local) : [...DEFAULT_STARTER_VIDEOS];
    list = list.filter((v) => v.id !== docId);
    list.push(fullLesson);
    localStorage.setItem(LOCAL_STORAGE_VIDEOS_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('LocalStorage error:', e);
  }

  return fullLesson;
}

/**
 * Delete a video lesson
 */
export async function deleteVideoLesson(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'videoLessons', id));
  } catch (e) {
    console.warn('Firestore deleteVideoLesson error:', e);
  }

  try {
    const local = localStorage.getItem(LOCAL_STORAGE_VIDEOS_KEY);
    if (local) {
      const list: VideoLesson[] = JSON.parse(local).filter((v: VideoLesson) => v.id !== id);
      localStorage.setItem(LOCAL_STORAGE_VIDEOS_KEY, JSON.stringify(list));
    }
  } catch {}
}

/**
 * Reorder video lessons
 */
export async function reorderVideoLessons(
  updates: Array<{ id: string; order: number }>
): Promise<void> {
  for (const item of updates) {
    try {
      await updateDoc(doc(db, 'videoLessons', item.id), { order: item.order });
    } catch (_) {}
  }

  try {
    const local = localStorage.getItem(LOCAL_STORAGE_VIDEOS_KEY);
    if (local) {
      const list: VideoLesson[] = JSON.parse(local);
      updates.forEach((u) => {
        const found = list.find((v) => v.id === u.id);
        if (found) found.order = u.order;
      });
      localStorage.setItem(LOCAL_STORAGE_VIDEOS_KEY, JSON.stringify(list));
    }
  } catch {}
}

/**
 * Fetch progress for a specific user and video
 */
export async function getUserVideoProgress(
  userId: string,
  videoId: string
): Promise<VideoProgress | null> {
  if (!userId || !videoId) return null;
  const progressDocId = `${userId}_${videoId}`;

  try {
    const snap = await getDoc(doc(db, 'videoProgress', progressDocId));
    if (snap.exists()) {
      return snap.data() as VideoProgress;
    }
  } catch (e) {
    console.warn('getUserVideoProgress error:', e);
  }

  try {
    const local = localStorage.getItem(`vid_prog_${progressDocId}`);
    if (local) return JSON.parse(local);
  } catch {}

  return null;
}

/**
 * Save user video progress (started or completed)
 */
export async function saveUserVideoProgress(progress: VideoProgress): Promise<void> {
  if (!progress.userId || !progress.videoId) return;
  const progressDocId = `${progress.userId}_${progress.videoId}`;

  try {
    await setDoc(doc(db, 'videoProgress', progressDocId), progress, { merge: true });
  } catch (e) {
    console.warn('saveUserVideoProgress error:', e);
  }

  try {
    localStorage.setItem(`vid_prog_${progressDocId}`, JSON.stringify(progress));
  } catch {}
}
