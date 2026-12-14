import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Check,
  Crown,
  FileText,
  Flame,
  Gem,
  Heart,
  Lock,
  Plus,
  Settings2,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { m, MotionRoot } from '../../../design/motion/Motion';
import { useApp } from '../../../context/AppContext';
import { OFFICIAL_SPECIFICATIONS } from '../../../curriculum/specifications';
import {
  loadSubjectContent,
  loadSubjectGrades,
  loadSubjectKonspekt,
  loadSubjectQuestions,
  type SubjectMeta,
} from '../../../data/subjects/registry';
import type {
  KonspektTopic,
  LessonBlock,
  LessonStep,
  SubjectContent,
  SubjectQuestion,
  TextbookGradePack,
  TextbookLesson,
} from '../../../data/subjects/types';
import { blockScores, bookmarkedTopics, doneBlocks, recordTopicAnswers, saveBlock, toggleBookmark } from '../../subjects/progress';
import { markTopicRead, readStudyMode, readTopics, toggleTopicRead } from '../../subjects/StudyMode';
import { TopicWorkspace } from '../../subjects/TopicWorkspace';
import { LessonPlayer } from '../../subjects/LessonPlayer';
import { FREE_LIMITS, ProGate, takeDaily, usePro } from '../../unt/gate';
import { ST_SUBJECT_KEY } from '../../stCurator/StCuratorMain';
import { OFFICIAL_DIGITAL_BOOKS, type DigitalBook } from '../data/officialBooksCatalog';
import {
  loadCustomCourseNodes,
  saveCustomCourseNode,
  type CustomCourseNode,
} from '../services/eduFirebaseService';
import { PathMascotCompanion, SubjectIllustration } from './SubjectIllustrations';
import { PdfTextbookReader } from './PdfTextbookReader';
import { AiTeacherStudio } from './AiTeacherStudio';
import { GeoCourseHubBanner } from '../../geoAcademy/components/GeoCourseHubBanner';
import { LESSON_01_LITHOSPHERE } from '../../geoAcademy/data/lesson01Lithosphere';
import { PhysicsCourseHubBanner } from '../../physicsAcademy/components/PhysicsCourseHubBanner';
import { LESSON_01_KINEMATICS } from '../../physicsAcademy/data/lesson01Kinematics';
import { isFullCourseSubject, type BilingualParagraph, type CourseManifest, type CourseSubject } from '../../courseAcademy/types';
import {
  buildTopicWorkspaceDataFromParagraph,
  loadFullCourseGrade,
  loadFullCourseManifest,
} from '../../courseAcademy/fullCourseLoader';
import { loadAllHomework } from '../../courseAcademy/homeworkService';
import '../eduFoundation.css';

const GeoLessonStudio = React.lazy(() =>
  import('../../geoAcademy/components/GeoLessonStudio').then((m) => ({ default: m.GeoLessonStudio })),
);
const PhysicsLessonStudio = React.lazy(() =>
  import('../../physicsAcademy/components/PhysicsLessonStudio').then((m) => ({ default: m.PhysicsLessonStudio })),
);

const UNIT_PALETTES = [
  { bg: '#4f46e5', shadow: '#3730a3', light: '#eef2ff' },
  { bg: '#f96332', shadow: '#c2410c', light: '#fff7ed' },
  { bg: '#0d9488', shadow: '#115e59', light: '#f0fdfa' },
  { bg: '#d97706', shadow: '#92400e', light: '#fffbeb' },
  { bg: '#2563eb', shadow: '#1d4ed8', light: '#eff6ff' },
];

// Duolingo S-curve horizontal offsets (px)
const CURVE_OFFSETS = [0, -56, -78, -32, 34, 76, 48, -14];

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const rewardId = (id: string) => id.replace(/[^A-Za-z0-9_@.:-]/g, '_').slice(0, 160);

function shuffle<T>(xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildTestBlock(id: string, title: string, qs: SubjectQuestion[], count: number): { block: LessonBlock; topics: string[] } {
  const picked = shuffle(qs).slice(0, count);
  const steps: LessonStep[] = picked.map((q) =>
    Array.isArray(q.answer)
      ? { kind: 'multi' as const, prompt: q.text, options: q.options, answers: q.answer, explain: q.explanation }
      : { kind: 'choice' as const, prompt: q.text, options: q.options, answer: q.answer, explain: q.explanation },
  );
  return {
    block: { id, title, goal: '', steps },
    topics: picked.map((q) => q.topicId),
  };
}

interface UnifiedUnit {
  id: string;
  index: number;
  grade: number;
  title: string;
  subtitle: string;
  nodes: UnifiedNode[];
}

interface UnifiedNode {
  id: string;
  kind: 'lesson' | 'story' | 'review';
  title: string;
  paragraphLabel?: string;
  officialTopicId: string;
  grade: number;
  done: boolean;
  hasRichContent: boolean;
  textbookLesson?: TextbookLesson;
  academyParagraphId?: string;
  academyParagraphGrade?: number;
  wordCount?: number;
  quizCount?: number;
  hasMap?: boolean;
}

interface DuolingoMimoPathProps {
  subject: SubjectMeta;
  language: 'kk' | 'ru';
  initialGrade?: number;
  onBack: () => void;
}

export const DuolingoMimoPath: React.FC<DuolingoMimoPathProps> = ({
  subject,
  language,
  initialGrade,
  onBack,
}) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { currentUser, setActiveTab, rewardSubjectLesson, rewardSubjectTest } = useApp();
  const { pro } = usePro();

  // Load 100% REAL subject data from the existing 16-subject database!
  const [content, setContent] = useState<SubjectContent | null>(null);
  const [questions, setQuestions] = useState<SubjectQuestion[]>([]);
  const [konspekt, setKonspekt] = useState<Record<string, KonspektTopic>>({});
  const [gradePacks, setGradePacks] = useState<TextbookGradePack[]>([]);
  const [customNodes, setCustomNodes] = useState<CustomCourseNode[]>([]);
  const [version, setVersion] = useState(0);

  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>(initialGrade || 'all');
  const [selectedUnitIdx, setSelectedUnitIdx] = useState(0);
  const [subView, setSubView] = useState<'path' | 'ai'>('path');
  const [activeReaderBook, setActiveReaderBook] = useState<DigitalBook | null>(null);
  const [openGeoBenchmark, setOpenGeoBenchmark] = useState(false);
  const [openPhysBenchmark, setOpenPhysBenchmark] = useState(false);
  const [activeParagraphRun, setActiveParagraphRun] = useState<{
    subject: CourseSubject;
    gradeParagraphs: BilingualParagraph[];
    paragraphId: string;
  } | null>(null);
  const [workspaceLang, setWorkspaceLang] = useState<'kk' | 'ru'>(language);
  const [academyManifest, setAcademyManifest] = useState<CourseManifest | null>(null);
  const [academyGradeCache, setAcademyGradeCache] = useState<Record<number, BilingualParagraph[]>>({});
  useEffect(() => { setWorkspaceLang(language); }, [language]);

  // Active TopicWorkspace (real lessons/konspekt) & LessonPlayer (real interactive quizzes!)
  const [openTopicNode, setOpenTopicNode] = useState<UnifiedNode | null>(null);
  const [activeRun, setActiveRun] = useState<{
    block: LessonBlock;
    mode: 'lesson' | 'test';
    save?: string;
    topicId?: string;
    topics?: string[];
  } | null>(null);
  const [proGateReason, setProGateReason] = useState<string | null>(null);

  // Admin modal to add custom course structure node
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({ grade: 10, moduleTitle: '', sectionTitle: '', topicTitle: '' });

  const spec = useMemo(() => OFFICIAL_SPECIFICATIONS.find((s) => s.subjectId === subject.id), [subject.id]);
  const subjectBooks = useMemo(
    () => OFFICIAL_DIGITAL_BOOKS.filter((b) => b.subjectId === subject.id),
    [subject.id],
  );

  useEffect(() => {
    let alive = true;
    const isFullAcademy = isFullCourseSubject(subject.id);
    setSelectedUnitIdx(0);
    loadSubjectContent(subject.id).then((c) => alive && setContent(c)).catch(() => {});
    loadSubjectKonspekt(subject.id).then((k) => alive && setKonspekt(k)).catch(() => {});
    loadSubjectGrades(subject.id).then((g) => {
      if (!alive) return;
      setGradePacks(g);
      if (isFullAcademy) return;
      if (initialGrade && g.some((gp) => gp.grade === initialGrade)) {
        setSelectedGrade(initialGrade);
      } else if (g.length > 0) {
        setSelectedGrade(g[0].grade);
      } else {
        setSelectedGrade('all');
      }
    }).catch(() => {});
    loadSubjectQuestions(subject.id).then((q) => alive && setQuestions(q)).catch(() => {});
    loadCustomCourseNodes(subject.id).then((cn) => alive && setCustomNodes(cn)).catch(() => {});
    if (isFullAcademy) {
      setAcademyManifest(null);
      setAcademyGradeCache({});
      loadFullCourseManifest(subject.id)
        .then((m) => {
          if (!alive || !m) return;
          setAcademyManifest(m);
          setSelectedGrade((prev) => {
            if (initialGrade && m.grades.some((g) => g.grade === initialGrade)) return initialGrade;
            if (typeof prev === 'number' && m.grades.some((g) => g.grade === prev)) return prev;
            return m.grades[0]?.grade ?? prev;
          });
        })
        .catch(() => {});
    } else {
      setAcademyManifest(null);
    }
    window.scrollTo({ top: 0 });
    return () => { alive = false; };
  }, [subject.id]);

  const openAcademyParagraphFromPath = async (grade: number, paragraphId: string) => {
    if (!isFullCourseSubject(subject.id)) return;
    let list = academyGradeCache[grade];
    if (!list) {
      list = await loadFullCourseGrade(subject.id, grade);
      setAcademyGradeCache((prev) => ({ ...prev, [grade]: list! }));
    }
    if (list && list.length > 0) {
      setWorkspaceLang(language);
      setActiveParagraphRun({ subject: subject.id, gradeParagraphs: list, paragraphId });
    }
  };

  const scores = useMemo(() => blockScores(subject.id), [subject.id, version]);
  const done = useMemo(() => doneBlocks(subject.id), [subject.id, version]);
  const readSet = useMemo(() => readTopics(), [subject.id, version]);
  const bookmarks = useMemo(() => bookmarkedTopics(), [subject.id, version]);

  const availableGrades = useMemo(() => {
    const set = new Set<number>();
    if (academyManifest?.grades.length) {
      for (const g of academyManifest.grades) set.add(g.grade);
    }
    for (const gp of gradePacks) set.add(gp.grade);
    if (set.size > 0) return [...set].sort((a, b) => a - b);
    return [5, 6, 7, 8, 9, 10, 11];
  }, [academyManifest, gradePacks]);

  // Construct unified Mimo Modules + Duolingo Units across ALL 14+ subjects & ALL grades (5–11 сынып)!
  const units = useMemo((): UnifiedUnit[] => {
    const result: UnifiedUnit[] = [];
    const targetGradeNum = typeof selectedGrade === 'number' ? selectedGrade : availableGrades[0];

    const matchingAcademyGrades =
      academyManifest && academyManifest.grades.length > 0 && isFullCourseSubject(subject.id)
        ? selectedGrade === 'all'
          ? academyManifest.grades
          : academyManifest.grades.filter((g) => g.grade === targetGradeNum)
        : [];

    const matchingPacks =
      selectedGrade === 'all' ? gradePacks : gradePacks.filter((g) => g.grade === targetGradeNum);

    let uIdx = 0;

    // Smart Kazakh Bridge: when a grade's Kazakh textbook was image-only (OCR RU edition),
    // show native Kazakh hand-authored chapters FIRST in KK mode AND full UBT KITAP § units right below!
    const appendGradePackUnits = (packs: TextbookGradePack[]) => {
      for (const gp of packs) {
        for (const ch of gp.chapters) {
          const nodes: UnifiedNode[] = ch.lessons.map((lesson, lIdx) => {
            const isDone = readSet.has(lesson.id) || readSet.has(lesson.officialTopicId);
            return {
              id: lesson.id,
              kind: lIdx % 3 === 2 ? 'story' : 'lesson',
              title: clean(lesson.title),
              paragraphLabel: lesson.paragraph ? (lesson.paragraph.startsWith('§') ? lesson.paragraph : `§${lesson.paragraph}`) : undefined,
              officialTopicId: lesson.officialTopicId,
              grade: gp.grade,
              done: isDone,
              hasRichContent: Boolean(lesson.sections?.length || konspekt[lesson.officialTopicId] || content?.topics[lesson.officialTopicId]),
              textbookLesson: lesson,
            };
          });
          nodes.push({
            id: `${ch.id}__review`,
            kind: 'review',
            title: t(`${ch.title} — Қорытынды тест`, `${ch.title} — Итоговый тест`),
            officialTopicId: ch.lessons[0]?.officialTopicId || ch.id,
            grade: gp.grade,
            done: done.has(`unit_test_${ch.id}`),
            hasRichContent: questions.length > 0,
          });
          result.push({
            id: ch.id,
            index: uIdx++,
            grade: gp.grade,
            title: clean(ch.title),
            subtitle: `${gp.grade} ${t('сынып', 'класс')} · ${ch.lessons.length} ${t('сабақ · Оқулық + Тест', 'уроков · Учебник + Тест')}`,
            nodes,
          });
        }
      }
    };

    if (matchingAcademyGrades.length > 0) {
      const hwMap = loadAllHomework();
      const CHUNK_SIZE = 6;
      for (const gm of matchingAcademyGrades) {
        const srcKk = gm.sourceBookKk || gm.kkSource || '';
        const srcRu = gm.sourceBookRu || gm.ruSource || '';
        const isRuOnlyOcrGrade = language === 'kk' && srcKk === srcRu && /кл\./i.test(srcKk);
        if (isRuOnlyOcrGrade) {
          const nativeKkPacks = matchingPacks.filter((gp) => gp.grade === gm.grade);
          if (nativeKkPacks.length > 0) appendGradePackUnits(nativeKkPacks);
        }

        const items = gm.toc;
        for (let start = 0; start < items.length; start += CHUNK_SIZE) {
          const slice = items.slice(start, start + CHUNK_SIZE);
          if (slice.length === 0) continue;
          const firstP = slice[0].paragraphNum;
          const lastP = slice[slice.length - 1].paragraphNum;
          const leadTitle = clean(language === 'ru' ? slice[0].titleRu : slice[0].titleKk);
          const chapLabel = clean(
            (language === 'ru' ? slice[0].chapterTitleRu : slice[0].chapterTitleKk) || '',
          );
          const unitId = `${subject.id}_g${gm.grade}_m${Math.floor(start / CHUNK_SIZE) + 1}`;

          const nodes: UnifiedNode[] = slice.map((item, idx) => {
            const pTitle = clean(language === 'ru' ? item.titleRu : item.titleKk);
            const isDone =
              Boolean(hwMap[item.id]?.submitted) ||
              done.has(`hw_${item.id}`) ||
              done.has(`para_quiz_${item.id}`) ||
              done.has(`ubt-${item.id}-${language}-b1`) ||
              readSet.has(item.id);
            return {
              id: item.id,
              kind: idx % 3 === 2 ? 'story' : 'lesson',
              title: pTitle,
              paragraphLabel: `§${item.paragraphNum}`,
              officialTopicId: item.id,
              grade: gm.grade,
              done: isDone,
              hasRichContent: true,
              academyParagraphId: item.id,
              academyParagraphGrade: gm.grade,
              wordCount: item.wordCount,
              quizCount: item.quizCount,
              hasMap: item.hasMap,
            };
          });

          nodes.push({
            id: `${unitId}__review`,
            kind: 'review',
            title: t(`§${firstP}–§${lastP} — Бөлім тесті`, `§${firstP}–§${lastP} — Итог модуля`),
            officialTopicId: unitId,
            grade: gm.grade,
            done: done.has(`unit_test_${unitId}`),
            hasRichContent: true,
          });

          result.push({
            id: unitId,
            index: uIdx++,
            grade: gm.grade,
            title: `§${firstP}–§${lastP}: ${leadTitle.length > 44 ? `${leadTitle.slice(0, 44)}…` : leadTitle}`,
            subtitle: `${gm.grade} ${t('сынып', 'класс')} · ${slice.length} §${chapLabel && !chapLabel.includes('Негізгі бөлім') && !chapLabel.includes('Основной раздел') ? ` · ${chapLabel.slice(0, 34)}` : t(' · Конспект + Тест', ' · Урок + Тест')}`,
            nodes,
          });
        }
      }
      return result;
    }

    if (gradePacks.length > 0) {
      const effectivePacks = matchingPacks.length > 0 ? matchingPacks : gradePacks;
      appendGradePackUnits(effectivePacks);
    } else if (spec) {
      spec.sections.forEach((sec, sIdx) => {
        const nodes: UnifiedNode[] = sec.topics.map((tp, tIdx) => {
          const topicBlocks = content?.topics[tp.id]?.blocks ?? [];
          const isDone = topicBlocks.length > 0 ? topicBlocks.every((b) => done.has(b.id)) : readSet.has(tp.id);
          return {
            id: tp.id,
            kind: tIdx % 3 === 2 ? 'story' : 'lesson',
            title: clean(tp.officialName),
            officialTopicId: tp.id,
            grade: typeof selectedGrade === 'number' ? selectedGrade : 10,
            done: isDone,
            hasRichContent: Boolean(konspekt[tp.id] || topicBlocks.length > 0),
          };
        });
        nodes.push({
          id: `${sec.id}__review`,
          kind: 'review',
          title: t(`${clean(sec.officialName)} — Бөлім тесті`, `${clean(sec.officialName)} — Тест раздела`),
          officialTopicId: sec.topics[0]?.id || sec.id,
          grade: typeof selectedGrade === 'number' ? selectedGrade : 10,
          done: done.has(`unit_test_${sec.id}`),
          hasRichContent: questions.length > 0,
        });
        result.push({
          id: sec.id,
          index: sIdx,
          grade: typeof selectedGrade === 'number' ? selectedGrade : 10,
          title: clean(sec.officialName),
          subtitle: `${sec.topics.length} ${t('тақырып', 'тем')}`,
          nodes,
        });
      });
    }

    // Append admin-created custom modules seamlessly
    if (customNodes.length > 0) {
      result.push({
        id: 'custom_admin_unit',
        index: result.length,
        grade: typeof selectedGrade === 'number' ? selectedGrade : 10,
        title: t('Қосымша модульдер (Admin)', 'Дополнительные модули (Admin)'),
        subtitle: `${customNodes.length} ${t('тақырып', 'тем')}`,
        nodes: customNodes.map((cn) => ({
          id: cn.id,
          kind: 'lesson',
          title: cn.topicTitle,
          officialTopicId: cn.id,
          grade: cn.grade,
          done: readSet.has(cn.id),
          hasRichContent: false,
        })),
      });
    }

    return result;
  }, [academyManifest, subject.id, gradePacks, selectedGrade, spec, readSet, done, konspekt, content, questions.length, customNodes, language, version]);

  const activeUnit = units[Math.min(selectedUnitIdx, Math.max(0, units.length - 1))] || null;
  const completedUnitsCount = units.filter((u) => u.nodes.filter((n) => n.kind !== 'review').every((n) => n.done)).length;

  const activeUnitBook = useMemo(() => {
    if (!subjectBooks.length) return null;
    const g = activeUnit?.grade;
    return (
      subjectBooks.find((b) => b.grade === g && b.language === language) ||
      subjectBooks.find((b) => b.grade === g) ||
      subjectBooks.find((b) => b.language === language) ||
      subjectBooks[0]
    );
  }, [subjectBooks, activeUnit, language]);

  const launchUnitReviewTest = async (unit: UnifiedUnit) => {
    const topicIds = new Set(unit.nodes.map((n) => n.officialTopicId));
    let pool = questions.filter((q) => topicIds.has(q.topicId));

    // For UBT KITAP paragraph units, pull the unit's real textbook-grounded MCQs!
    const academyNodes = unit.nodes.filter((n) => n.academyParagraphId && n.academyParagraphGrade);
    if (academyNodes.length > 0 && isFullCourseSubject(subject.id)) {
      let list = academyGradeCache[unit.grade];
      if (!list) {
        list = await loadFullCourseGrade(subject.id, unit.grade);
        setAcademyGradeCache((prev) => ({ ...prev, [unit.grade]: list! }));
      }
      const idSet = new Set(academyNodes.map((n) => n.academyParagraphId!));
      const unitParaQs: SubjectQuestion[] = [];
      for (const pair of list) {
        if (!idSet.has(pair.id)) continue;
        const loc = (language === 'ru' ? pair.ru : pair.kk) || pair.kk || pair.ru;
        for (const q of loc.quiz || []) {
          unitParaQs.push({
            id: q.id,
            topicId: pair.id,
            text: q.text,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation,
            difficulty: q.difficulty || 'medium',
          });
        }
      }
      if (unitParaQs.length > 0) {
        pool = [...unitParaQs, ...pool];
      }
    }

    if (pool.length < 4) pool = [...pool, ...questions];
    if (!pool.length) {
      setSubView('ai');
      return;
    }
    if (!pro && !takeDaily('topic-tests', FREE_LIMITS.topicTestsPerDay)) {
      setProGateReason(
        t(
          `Тегін тарифте күніне ${FREE_LIMITS.topicTestsPerDay} тест. PRO-да барлық 16 пән тесті мен ЖИ-Коуч шексіз.`,
          `На бесплатном тарифе доступно ${FREE_LIMITS.topicTestsPerDay} теста в день. В PRO все тесты и ИИ-Коуч безлимитны.`,
        ),
      );
      return;
    }
    const built = buildTestBlock(`unit_test_${unit.id}`, unit.title, pool, Math.min(12, pool.length));
    setActiveRun({ ...built, mode: 'test', save: `unit_test_${unit.id}` });
  };

  const handleAddAdminNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminForm.topicTitle.trim()) return;
    const saved = await saveCustomCourseNode({
      subjectId: subject.id,
      grade: adminForm.grade,
      moduleTitle: adminForm.moduleTitle.trim() || 'Модуль',
      sectionTitle: adminForm.sectionTitle.trim() || 'Бөлім',
      topicTitle: adminForm.topicTitle.trim(),
      lessonTitle: adminForm.topicTitle.trim(),
    });
    setCustomNodes((prev) => [...prev, saved]);
    setAdminForm({ grade: adminForm.grade, moduleTitle: '', sectionTitle: '', topicTitle: '' });
    setAdminOpen(false);
  };

  // Unified «ДӘПТЕР · Оқулық Студиясы» (TopicWorkspace) for ALL 14 UBT KITAP full-course subjects!
  // Preserves the beloved World History textbook experience: calm paper themes, Audio Conspect,
  // Active Recall, interactive Kazakhstan/World maps & 3D visuals, Fact-Bank, Duolingo Trainers, ҰБТ Tests & PDF!
  if (activeParagraphRun) {
    const { gradeParagraphs, paragraphId } = activeParagraphRun;
    const pIdx = Math.max(
      0,
      gradeParagraphs.findIndex((p) => p.id === paragraphId),
    );
    const curPair = gradeParagraphs[pIdx] || gradeParagraphs[0];
    const wsData = buildTopicWorkspaceDataFromParagraph(
      curPair,
      workspaceLang,
      activeParagraphRun.subject,
      questions,
    );
    const prevPair = pIdx > 0 ? gradeParagraphs[pIdx - 1] : null;
    const nextPair = pIdx < gradeParagraphs.length - 1 ? gradeParagraphs[pIdx + 1] : null;

    return (
      <TopicWorkspace
        subjectId={subject.id}
        subjectName={workspaceLang === 'ru' ? subject.ru : subject.kk}
        sectionName={wsData.chapterTitle}
        gradeLabel={`${curPair.grade} ${workspaceLang === 'ru' ? 'класс' : 'сынып'}`}
        paragraphLabel={wsData.paragraphLabel}
        topicId={curPair.id}
        topicName={wsData.title}
        topicIndex={pIdx}
        totalTopics={gradeParagraphs.length}
        mode={readStudyMode()}
        konspekt={wsData.konspekt}
        topic={wsData.topic}
        done={done}
        scores={scores}
        isRead={readSet.has(curPair.id)}
        isBookmarked={bookmarks.has(curPair.id)}
        questions={wsData.questions}
        hasPrev={Boolean(prevPair)}
        hasNext={Boolean(nextPair)}
        prevName={prevPair ? ((workspaceLang === 'ru' ? prevPair.ru?.title : prevPair.kk?.title) || prevPair.kk?.title || prevPair.ru?.title) : undefined}
        nextName={nextPair ? ((workspaceLang === 'ru' ? nextPair.ru?.title : nextPair.kk?.title) || nextPair.kk?.title || nextPair.ru?.title) : undefined}
        courseLang={workspaceLang}
        onToggleCourseLang={() => setWorkspaceLang((l) => (l === 'ru' ? 'kk' : 'ru'))}
        onMarkRead={() => {
          markTopicRead(curPair.id);
          setVersion((v) => v + 1);
        }}
        onToggleRead={() => {
          toggleTopicRead(curPair.id);
          setVersion((v) => v + 1);
        }}
        onToggleBookmark={() => {
          toggleBookmark(curPair.id);
          setVersion((v) => v + 1);
        }}
        onLesson={(b) => setActiveRun({ block: b, mode: 'lesson', save: b.id, topicId: curPair.id })}
        onTest={(qs) => {
          const built = buildTestBlock(`para_quiz_${curPair.id}`, wsData.title, qs, Math.min(12, qs.length));
          setActiveRun({ ...built, mode: 'test', save: `para_quiz_${curPair.id}`, topicId: curPair.id });
        }}
        onPrev={() =>
          prevPair &&
          setActiveParagraphRun({
            subject: activeParagraphRun.subject,
            gradeParagraphs,
            paragraphId: prevPair.id,
          })
        }
        onNext={() =>
          nextPair &&
          setActiveParagraphRun({
            subject: activeParagraphRun.subject,
            gradeParagraphs,
            paragraphId: nextPair.id,
          })
        }
        onClose={() => {
          setActiveParagraphRun(null);
          setVersion((v) => v + 1);
        }}
      />
    );
  }

  // World-Class Geography Benchmark Studio (UBT SQUAD × IQ LAB)
  if (
    subject.id === 'geography' &&
    (openGeoBenchmark || openTopicNode?.officialTopicId === 'geography@2026/topic/04')
  ) {
    return (
      <React.Suspense
        fallback={
          <div style={{ padding: 48, textAlign: 'center', fontWeight: 800 }}>
            {t('География студиясы жүктелуде...', 'Загрузка студии географии...')}
          </div>
        }
      >
        <GeoLessonStudio
          lesson={LESSON_01_LITHOSPHERE}
          initialLanguage={language}
          onClose={() => {
            setOpenGeoBenchmark(false);
            setOpenTopicNode(null);
            setVersion((v) => v + 1);
          }}
        />
      </React.Suspense>
    );
  }

  // World-Class Physics Benchmark Studio (UBT SQUAD × IQ LAB)
  if (
    subject.id === 'physics' &&
    (openPhysBenchmark || openTopicNode?.officialTopicId === 'physics@2026/topic/01')
  ) {
    return (
      <React.Suspense
        fallback={
          <div style={{ padding: 48, textAlign: 'center', fontWeight: 800 }}>
            {t('Физика студиясы жүктелуде...', 'Загрузка студии физики...')}
          </div>
        }
      >
        <PhysicsLessonStudio
          lesson={LESSON_01_KINEMATICS}
          initialLanguage={language}
          onClose={() => {
            setOpenPhysBenchmark(false);
            setOpenTopicNode(null);
            setVersion((v) => v + 1);
          }}
        />
      </React.Suspense>
    );
  }

  // Fullscreen PDF Reader
  if (activeReaderBook) {
    return (
      <div className="edu-root">
        <PdfTextbookReader book={activeReaderBook} language={language} onClose={() => setActiveReaderBook(null)} />
      </div>
    );
  }

  // Real interactive LessonPlayer (Tests / Lesson Blocks)
  if (activeRun) {
    return (
      <LessonPlayer
        block={activeRun.block}
        mode={activeRun.mode}
        videos={activeRun.topicId ? content?.topics[activeRun.topicId]?.videos : undefined}
        konspekt={activeRun.topicId ? konspekt[activeRun.topicId] : undefined}
        onDone={(score: number) => {
          if (activeRun.save) {
            saveBlock(subject.id, activeRun.save, score);
            rewardSubjectLesson(subject.id, rewardId(activeRun.save));
          }
          if (activeRun.mode === 'test') {
            const total = activeRun.block.steps.length;
            rewardSubjectTest(subject.id, rewardId(activeRun.block.id), Math.round((score / 100) * total), total);
          }
        }}
        onAnswer={activeRun.topics ? (step, ok) => recordTopicAnswers([{ topicId: activeRun.topics![step], ok }]) : undefined}
        onClose={() => {
          setActiveRun(null);
          setVersion((v) => v + 1);
        }}
      />
    );
  }

  // Real TopicWorkspace when opening a lesson node!
  if (openTopicNode) {
    const lessonObj = openTopicNode.textbookLesson;
    const topicKonspekt: KonspektTopic | undefined = lessonObj
      ? {
          topicId: lessonObj.officialTopicId,
          keyTakeaways: lessonObj.keyTakeaways,
          factBank: lessonObj.factBank,
          sections: lessonObj.sections,
          examTips: lessonObj.examTips,
          sources: lessonObj.sources,
          updatedAt: lessonObj.updatedAt,
        }
      : konspekt[openTopicNode.officialTopicId];
    const topicContent = lessonObj
      ? {
          blocks: [...lessonObj.blocks, ...(content?.topics[lessonObj.officialTopicId]?.blocks ?? []).slice(0, 2)],
          videos: content?.topics[lessonObj.officialTopicId]?.videos,
          sources: lessonObj.sources,
        }
      : content?.topics[openTopicNode.officialTopicId];
    const topicQs = questions.filter((q) => q.topicId === openTopicNode.officialTopicId);
    const pool = topicQs.length > 0 ? topicQs : questions.slice(0, 15);
    const unitNodes = activeUnit?.nodes.filter((n) => n.kind !== 'review') ?? [];
    const curIdx = unitNodes.findIndex((n) => n.id === openTopicNode.id);

    return (
      <TopicWorkspace
        subjectId={subject.id}
        subjectName={t(subject.kk, subject.ru)}
        sectionName={activeUnit?.title || ''}
        gradeLabel={`${openTopicNode.grade} ${t('сынып', 'класс')}`}
        paragraphLabel={openTopicNode.paragraphLabel}
        topicId={openTopicNode.id}
        topicName={openTopicNode.title}
        topicIndex={Math.max(0, curIdx)}
        totalTopics={Math.max(1, unitNodes.length)}
        mode={readStudyMode()}
        konspekt={topicKonspekt}
        topic={topicContent}
        done={done}
        scores={scores}
        isRead={readSet.has(openTopicNode.id)}
        isBookmarked={bookmarks.has(openTopicNode.id)}
        questions={pool}
        hasPrev={curIdx > 0}
        hasNext={curIdx >= 0 && curIdx < unitNodes.length - 1}
        prevName={curIdx > 0 ? unitNodes[curIdx - 1]?.title : undefined}
        nextName={curIdx >= 0 && curIdx < unitNodes.length - 1 ? unitNodes[curIdx + 1]?.title : undefined}
        onMarkRead={() => {
          markTopicRead(openTopicNode.id);
          setVersion((v) => v + 1);
        }}
        onToggleRead={() => {
          toggleTopicRead(openTopicNode.id);
          setVersion((v) => v + 1);
        }}
        onToggleBookmark={() => {
          toggleBookmark(openTopicNode.id);
          setVersion((v) => v + 1);
        }}
        onLesson={(b) => setActiveRun({ block: b, mode: 'lesson', save: b.id, topicId: openTopicNode.officialTopicId })}
        onTest={(qs) => {
          const built = buildTestBlock(`topic_test_${openTopicNode.id}`, openTopicNode.title, qs, Math.min(15, qs.length));
          setActiveRun({ ...built, mode: 'test', topicId: openTopicNode.officialTopicId });
        }}
        onPrev={() => curIdx > 0 && setOpenTopicNode(unitNodes[curIdx - 1])}
        onNext={() => curIdx >= 0 && curIdx < unitNodes.length - 1 && setOpenTopicNode(unitNodes[curIdx + 1])}
        onClose={() => setOpenTopicNode(null)}
      />
    );
  }

  const palette = UNIT_PALETTES[selectedUnitIdx % UNIT_PALETTES.length];
  const firstActiveIdx = activeUnit ? Math.max(0, activeUnit.nodes.findIndex((n) => !n.done)) : 0;

  return (
    <MotionRoot>
      <div className="edu-path-shell">
        {/* TOP DUOLINGO GAMIFIED STATS & CONTROLS BAR */}
        <header className="edu-path-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={onBack}>
              <ArrowLeft size={15} /> {t('16 пән', '16 предметов')}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SubjectIllustration subjectId={subject.id} size={36} />
              <div>
                <strong style={{ fontSize: 16, display: 'block', lineHeight: 1.1 }}>{t(subject.kk, subject.ru)}</strong>
                <span style={{ fontSize: 11.5, color: '#64748b' }}>
                  {subject.gradeSpan || '5–11 сынып'} · {subjectBooks.length} PDF
                </span>
              </div>
            </div>
          </div>

          {/* Gamified Duolingo Stats Strip (Streak, Gems/XP, Hearts/PRO) */}
          <div className="edu-duo-stats">
            <span className="edu-duo-stat" title="Streak">
              <Flame size={17} color="#f97316" fill="#f97316" />
              <strong>{currentUser.streak || 1}</strong>
            </span>
            <span className="edu-duo-stat" title="XP">
              <Gem size={16} color="#0ea5e9" fill="#38bdf8" />
              <strong>{currentUser.xp || 0}</strong>
            </span>
            <span className="edu-duo-stat" title={pro ? 'PRO Unlimited' : 'Free Plan'}>
              <Heart size={16} color="#ef4444" fill="#ef4444" />
              <strong>{pro ? '∞' : '5'}</strong>
            </span>

            <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
              <button
                type="button"
                className={`edu-chip ${subView === 'path' ? 'edu-chip--active' : ''}`}
                onClick={() => setSubView('path')}
              >
                {t('Оқу жолы', 'Путь (Path)')}
              </button>
              <button
                type="button"
                className={`edu-chip ${subView === 'ai' ? 'edu-chip--active' : ''}`}
                onClick={() => setSubView('ai')}
              >
                <Sparkles size={13} /> AI Teacher
              </button>
              <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => setAdminOpen(true)} title="Admin">
                <Settings2 size={14} />
              </button>
            </div>
          </div>
        </header>

        {/* Grade Picker Ribbon (5–11 сынып) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '12px 22px', background: '#ffffff', borderBottom: '1px solid #eceef5' }}>
          <span className="edu-kicker" style={{ marginRight: 4 }}>{t('Сынып:', 'Класс:')}</span>
          {availableGrades.map((g) => (
            <button
              key={g}
              type="button"
              className="edu-chip"
              aria-pressed={selectedGrade === g}
              onClick={() => {
                setSelectedGrade(g);
                setSelectedUnitIdx(0);
              }}
            >
              {g} {t('сынып', 'класс')}
            </button>
          ))}
          {activeUnitBook && (
            <button
              type="button"
              className="edu-btn edu-btn--coral edu-btn--sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => setActiveReaderBook(activeUnitBook)}
            >
              <BookOpen size={14} /> {t('Оқулық PDF ашу', 'Открыть учебник PDF')}
            </button>
          )}
        </div>

        {subView === 'ai' ? (
          <div style={{ padding: 18, background: '#0b0e1a' }}>
            <AiTeacherStudio language={language} initialSubject={subject.id} />
          </div>
        ) : (
          <>
            {subject.id === 'geography' && (
              <GeoCourseHubBanner
                language={language}
                onOpenBenchmarkLesson={() => setOpenGeoBenchmark(true)}
                onOpenParagraph={(gradeParagraphs, paragraphId) =>
                  setActiveParagraphRun({ subject: 'geography', gradeParagraphs, paragraphId })
                }
              />
            )}
            {subject.id === 'physics' && (
              <PhysicsCourseHubBanner
                language={language}
                onOpenBenchmarkLesson={() => setOpenPhysBenchmark(true)}
                onOpenParagraph={(gradeParagraphs, paragraphId) =>
                  setActiveParagraphRun({ subject: 'physics', gradeParagraphs, paragraphId })
                }
              />
            )}
            {/* 3-COLUMN DUOLINGO + MIMO LEARNING PATH LAYOUT */}
            <div className="edu-path-grid">
            {/* LEFT COLUMN: MIMO CODING PATH — Tactile 3D Stacked Section Cards (Ref Image 2) */}
            <aside className="edu-mimo-col" aria-label={t('Бөлімдер жолы', 'Модули курса')}>
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: '#64748b' }}>SECTION</span>
                  <span style={{ fontSize: 12, fontWeight: 800, fontFamily: 'var(--edu-font-mono)', color: '#18181b' }}>
                    {completedUnitsCount}/{Math.max(1, units.length)}
                  </span>
                </div>
                <div style={{ height: 7, borderRadius: 999, background: '#e5e7ef', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${units.length ? Math.round(((selectedUnitIdx + 1) / units.length) * 100) : 0}%`,
                      height: '100%',
                      background: '#7c3aed',
                      borderRadius: 999,
                      transition: 'width 300ms',
                    }}
                  />
                </div>
              </div>

              <div className="edu-mimo-stack">
                {units.map((u, idx) => {
                  const isSelected = idx === selectedUnitIdx;
                  const unitDone = u.nodes.filter((n) => n.kind !== 'review').every((n) => n.done) && u.nodes.length > 1;
                  return (
                    <m.button
                      key={u.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 2 }}
                      onClick={() => setSelectedUnitIdx(idx)}
                      className={`edu-mimo-card ${isSelected ? 'edu-mimo-card--active' : ''} ${unitDone ? 'edu-mimo-card--gold' : ''}`}
                    >
                      <div style={{ minWidth: 0, textAlign: 'left' }}>
                        <strong style={{ fontSize: 14.5, display: 'block', lineHeight: 1.25 }}>{u.title}</strong>
                        <span style={{ fontSize: 11.5, opacity: 0.72 }}>{u.subtitle}</span>
                      </div>
                      <span className="edu-mimo-check">
                        {unitDone ? <Check size={18} strokeWidth={3} /> : <span style={{ fontSize: 12, fontWeight: 800 }}>{idx + 1}</span>}
                      </span>
                    </m.button>
                  );
                })}
              </div>
            </aside>

            {/* CENTER COLUMN: DUOLINGO WINDING 3D STEP PATH (Ref Image 1) */}
            <section className="edu-duo-col">
              {activeUnit ? (
                <>
                  {/* Colored Unit Header Banner with Guidebook PDF Button (Ref Image 1) */}
                  <div
                    className="edu-duo-unit-banner"
                    style={{
                      background: palette.bg,
                      boxShadow: `0 5px 0 ${palette.shadow}`,
                    }}
                  >
                    <div>
                      <span style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.9 }}>
                        {t(`${activeUnit.index + 1}-бөлім · ${activeUnit.grade} сынып`, `Unit ${activeUnit.index + 1} · ${activeUnit.grade} класс`)}
                      </span>
                      <h2 style={{ margin: '4px 0 2px', fontSize: 21, fontWeight: 800, lineHeight: 1.2 }}>
                        {activeUnit.title}
                      </h2>
                      <span style={{ fontSize: 13, opacity: 0.92 }}>{activeUnit.subtitle}</span>
                    </div>

                    {activeUnitBook && (
                      <button
                        type="button"
                        className="edu-duo-guidebook-btn"
                        onClick={() => setActiveReaderBook(activeUnitBook)}
                        title={t('Оқулық нұсқаулығын (PDF) ашу', 'Открыть официальный PDF учебник')}
                      >
                        <BookOpen size={18} />
                        <span>{t('Оқулық', 'PDF')}</span>
                      </button>
                    )}
                  </div>

                  {/* Winding S-Curve Stepping Stones with Bouncing START, Staggered Entrance & REX Mascot */}
                  <div className="edu-duo-trail" key={activeUnit.id}>
                    {activeUnit.nodes.map((node, idx) => {
                      const offset = CURVE_OFFSETS[idx % CURVE_OFFSETS.length];
                      const isCurrent = idx === firstActiveIdx;
                      const isReview = node.kind === 'review';
                      const isStory = node.kind === 'story';
                      const state: 'done' | 'current' | 'upcoming' = node.done
                        ? 'done'
                        : isCurrent
                        ? 'current'
                        : 'upcoming';

                      return (
                        <m.div
                          key={node.id}
                          initial={{ opacity: 0, y: 20, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 24, delay: Math.min(idx * 0.055, 0.45) }}
                          className="edu-duo-node-row"
                          style={{ marginLeft: `${offset * 2}px` }}
                        >
                          {/* Floating Bouncing START Tooltip above current active node */}
                          {isCurrent && (
                            <m.div
                              className="edu-duo-start-bubble"
                              animate={{ y: [0, -7, 0] }}
                              transition={{ repeat: Infinity, duration: 1.7, ease: 'easeInOut' }}
                              style={{ color: palette.bg }}
                            >
                              {t('БАСТАУ', 'START')}
                            </m.div>
                          )}

                          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                            {/* Breathing Sonar Halo Ring */}
                            {isCurrent && (
                              <m.span
                                className="edu-duo-active-ring"
                                style={{ borderColor: palette.bg }}
                                animate={{ scale: [1, 1.14, 1], opacity: [0.42, 0.14, 0.42] }}
                                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                                aria-hidden="true"
                              />
                            )}

                            <m.button
                              type="button"
                              whileHover={{ scale: 1.09, y: -2 }}
                              whileTap={{ scale: 0.94, y: 4 }}
                              className={`edu-duo-stone edu-duo-stone--${state}`}
                              style={
                                state === 'current'
                                  ? ({ '--stone-bg': palette.bg, '--stone-shadow': palette.shadow } as React.CSSProperties)
                                  : undefined
                              }
                              onClick={() => {
                                if (isReview) {
                                  void launchUnitReviewTest(activeUnit);
                                } else if (node.academyParagraphId && node.academyParagraphGrade) {
                                  void openAcademyParagraphFromPath(node.academyParagraphGrade, node.academyParagraphId);
                                } else {
                                  setOpenTopicNode(node);
                                }
                              }}
                              aria-label={node.title}
                            >
                              {node.done ? (
                                <Check size={28} strokeWidth={3.2} />
                              ) : isReview ? (
                                <Trophy size={26} />
                              ) : isStory ? (
                                <BookOpen size={25} />
                              ) : isCurrent ? (
                                <Star size={28} fill="currentColor" />
                              ) : node.academyParagraphId ? (
                                <BookOpen size={24} />
                              ) : (
                                <Lock size={22} />
                              )}
                            </m.button>

                            {/* Interactive UBT SQUAD Mascot REX beside the path! */}
                            {idx === Math.min(1, activeUnit.nodes.length - 1) && (
                              <div className="edu-duo-mascot-wrap" style={{ position: 'absolute', left: offset < 0 ? 104 : -138, top: -22 }}>
                                <PathMascotCompanion subjectId={subject.id} language={language} />
                              </div>
                            )}
                          </div>

                          <div className="edu-duo-node-caption">
                            {node.paragraphLabel && <span className="edu-duo-para-tag">{node.paragraphLabel}</span>}
                            <span>{node.title}</span>
                            {node.academyParagraphId && (
                              <span style={{ display: 'block', fontSize: 10.5, fontWeight: 700, color: '#0284c7', marginTop: 2 }}>
                                {node.hasMap
                                  ? t(`🗺️ Карта · Конспект · Тест${node.quizCount ? ` (${node.quizCount})` : ''}`, `🗺️ Карта · Урок · Тест${node.quizCount ? ` (${node.quizCount})` : ''}`)
                                  : t(`Конспект · Тренажер · Тест${node.quizCount ? ` (${node.quizCount})` : ''}`, `Урок · Тренажёр · Тест${node.quizCount ? ` (${node.quizCount})` : ''}`)}
                              </span>
                            )}
                          </div>
                        </m.div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
                  {t('Осы пән бойынша бөлімдер жүктелуде...', 'Загрузка модулей предмета...')}
                </div>
              )}
            </section>

            {/* RIGHT COLUMN: Official PDFs for Subject + AI Teacher + REX Curator */}
            <aside className="edu-path-right">
              {/* Official PDF Books Card */}
              <div className="edu-panel" style={{ borderColor: '#18181b', padding: 16 }}>
                <span className="edu-kicker"><BookOpen size={13} /> {t('Ресми PDF оқулықтар', 'Официальные PDF')}</span>
                <h3 style={{ margin: '6px 0 12px', fontSize: 15, fontWeight: 800 }}>
                  {t(subject.kk, subject.ru)} ({subjectBooks.length})
                </h3>
                {subjectBooks.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 12.5, color: '#64748b' }}>
                    {t('Бұл пәннің PDF нұсқасы қосылуда.', 'PDF этого предмета добавляется.')}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {subjectBooks.slice(0, 4).map((b) => (
                      <div key={b.id} style={{ padding: 10, borderRadius: 12, background: '#f7f8fc', border: '1px solid #e5e7ef' }}>
                        <div style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.3 }}>{b.title}</div>
                        <div style={{ fontSize: 11, color: '#64748b', margin: '3px 0 8px' }}>
                          {b.grade} {t('сын.', 'кл.')} · {b.language.toUpperCase()} · {b.publisher}
                        </div>
                        <button type="button" className="edu-btn edu-btn--coral edu-btn--sm" style={{ width: '100%', minHeight: 30, fontSize: 12 }} onClick={() => setActiveReaderBook(b)}>
                          <FileText size={13} /> {t('PDF Ридерде ашу', 'Читать в PDF-ридере')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Teacher Dark Spotlight Card */}
              <div className="edu-dark-spotlight" style={{ padding: 18 }}>
                <div>
                  <span className="edu-course-pill" style={{ '--pill-bg': '#ffe066', '--pill-fg': '#18181b', borderColor: '#ffe066' } as React.CSSProperties}>
                    <Crown size={11} style={{ marginRight: 4 }} /> AI Teacher
                  </span>
                  <h3 style={{ margin: '10px 0 6px', fontSize: 16.5, fontWeight: 800 }}>
                    {t('Түсінбеген тақырыпты сұра', 'Не понял тему? Спроси ИИ')}
                  </h3>
                  <p style={{ margin: 0, fontSize: 12.5, color: '#9ca3af', lineHeight: 1.5 }}>
                    {t('Қарапайым түсіндіру тегін, Сократ және ҰБТ-Коуч — PRO.', 'Базовые объяснения бесплатны, Сократ и ҰБТ-Коуч — PRO.')}
                  </p>
                </div>
                <button type="button" className="edu-btn edu-btn--coral edu-btn--sm" style={{ width: '100%' }} onClick={() => setSubView('ai')}>
                  <Brain size={14} /> {t('AI Teacher ашу', 'Открыть AI Teacher')}
                </button>
              </div>

              {/* Direct link to existing REX voice curator for this subject */}
              <button
                type="button"
                className="edu-btn edu-btn--ghost"
                style={{ width: '100%', justifyContent: 'space-between', padding: '10px 14px', height: 'auto' }}
                onClick={() => {
                  try { sessionStorage.setItem(ST_SUBJECT_KEY, subject.id); } catch {}
                  setActiveTab('st_curator');
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Flame size={16} color="#f97316" />
                  <span>{t('Сабақ тапсыру · РЕКС', 'Сдать тему · РЕКС')}</span>
                </span>
                <Sparkles size={14} color="#f59e0b" />
              </button>
            </aside>
          </div>
          </>
        )}

        {/* Admin Course Structure Modal */}
        {adminOpen && (
          <div className="edu-modal-backdrop" onClick={(e) => e.target === e.currentTarget && setAdminOpen(false)}>
            <div className="edu-modal" role="dialog" aria-modal="true" aria-label="Course Admin">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{t('Жаңа тақырып қосу (Admin)', 'Добавить тему в путь (Admin)')}</h2>
                <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => setAdminOpen(false)}><X size={16} /></button>
              </div>
              <form onSubmit={handleAddAdminNode} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <select className="edu-select" value={adminForm.grade} onChange={(e) => setAdminForm((f) => ({ ...f, grade: Number(e.target.value) }))}>
                  {[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g} {t('сынып', 'класс')}</option>)}
                </select>
                <input className="edu-input" placeholder={t('Модуль атауы', 'Модуль')} value={adminForm.moduleTitle} onChange={(e) => setAdminForm((f) => ({ ...f, moduleTitle: e.target.value }))} />
                <input className="edu-input" placeholder={t('Бөлім атауы', 'Раздел')} value={adminForm.sectionTitle} onChange={(e) => setAdminForm((f) => ({ ...f, sectionTitle: e.target.value }))} />
                <input className="edu-input" required placeholder={t('Тақырып атауы*', 'Название темы*')} value={adminForm.topicTitle} onChange={(e) => setAdminForm((f) => ({ ...f, topicTitle: e.target.value }))} />
                <button type="submit" className="edu-btn edu-btn--coral"><Plus size={15} /> {t('Сақтау', 'Сохранить')}</button>
              </form>
            </div>
          </div>
        )}

        {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
      </div>
    </MotionRoot>
  );
};
// ai-studio-resync: 2026-12-14
