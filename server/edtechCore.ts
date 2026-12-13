/**
 * UBT SQUAD — Education Core, CMS Workflow, AI Course Builder, Textbook Importer,
 * Dynamic Exam Config Registry & Multi-Tenant FSRS / Speaking Bank Sync APIs.
 */
import crypto from 'crypto';
import type { Express } from 'express';
import { serverDb } from './firebaseServer';
import { requireFounder, type AuthenticatedRequest } from './apiAuth';
import { extractTextFromFile } from './aiService';
import { invokeAiGateway, probeAiGatewayStatus } from './aiGateway';
import { answerWithTextbookRag, loadTextbookRagIndex, searchTextbookChunks } from './textbookRag';
import {
  canTransitionEditorialStatus,
  DEFAULT_EXAM_CONFIGS,
  SUBSCRIPTION_CATALOG,
  validateUniversalQuestion,
  type ContentProvenance,
  type DynamicExamConfig,
  type EditorialStatus,
  type EdtechCourseRecord,
  type ExamId,
  type UniversalQuestion,
} from '../src/types/edtechCore';

const memExamConfigs = new Map<ExamId, DynamicExamConfig>([
  ['ent', structuredClone(DEFAULT_EXAM_CONFIGS.ent)],
  ['ielts', structuredClone(DEFAULT_EXAM_CONFIGS.ielts)],
  ['sat', structuredClone(DEFAULT_EXAM_CONFIGS.sat)],
]);

const memCourses = new Map<string, EdtechCourseRecord>();
const memFsrsByUser = new Map<string, any[]>();
const memSpeakingBankByUser = new Map<string, any>();

/** Only invoke Firebase Admin Firestore when running on GCP/Cloud Run, with ADC, or with emulator. */
const hasServerFirestore = (): boolean =>
  Boolean(
    process.env.K_SERVICE ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.FIRESTORE_EMULATOR_HOST,
  );

async function logAudit(actorEmail: string, action: string, targetId: string, details: Record<string, unknown>) {
  if (!hasServerFirestore()) return;
  const entry = {
    actorEmail,
    action,
    targetId,
    details,
    at: new Date().toISOString(),
  };
  try {
    await serverDb.collection('auditLogs').add(entry);
  } catch {
    // Allow clean dev mode without Firebase Admin credentials
  }
}

async function readExamConfig(exam: ExamId): Promise<DynamicExamConfig> {
  if (hasServerFirestore()) {
    try {
      const snap = await serverDb.collection('examConfigs').doc(exam).get();
      if (snap.exists) return snap.data() as DynamicExamConfig;
    } catch {
      // Fallback to in-memory / default config
    }
  }
  return memExamConfigs.get(exam) ?? structuredClone(DEFAULT_EXAM_CONFIGS[exam]);
}

async function saveExamConfig(cfg: DynamicExamConfig): Promise<void> {
  memExamConfigs.set(cfg.exam, cfg);
  if (!hasServerFirestore()) return;
  try {
    await serverDb.collection('examConfigs').doc(cfg.exam).set(cfg, { merge: true });
  } catch {
    // Dev fallback
  }
}

async function listCourses(includeDrafts: boolean): Promise<EdtechCourseRecord[]> {
  const map = new Map<string, EdtechCourseRecord>(memCourses);
  if (hasServerFirestore()) {
    try {
      const snap = await serverDb.collection('edtechCourses').limit(100).get();
      for (const d of snap.docs) map.set(d.id, d.data() as EdtechCourseRecord);
    } catch {
      // Dev fallback
    }
  }
  const all = Array.from(map.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return includeDrafts ? all : all.filter((c) => c.status === 'PUBLISHED');
}

async function saveCourse(course: EdtechCourseRecord): Promise<void> {
  memCourses.set(course.id, course);
  if (!hasServerFirestore()) return;
  try {
    await serverDb.collection('edtechCourses').doc(course.id).set(course);
  } catch {
    // Dev fallback
  }
}

/** Deterministic textbook chapter/section splitter for imported PDF/DOCX/Text (zero fake pages). */
export function parseTextbookStructure(rawText: string, fileName: string) {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);
  const chapters: Array<{ title: string; sections: string[]; formulas: string[]; wordCount: number }> = [];

  let current = { title: fileName.replace(/\.(pdf|docx|txt|md)$/i, ''), sections: [] as string[], formulas: [] as string[], wordCount: 0 };
  const headingRe = /^(?:§\s*\d+|глава\s+\d+|бөлім\s+\d+|тарау\s+\d+|chapter\s+\d+|тақырып\s+\d+|\d+\.\d+\s+[А-ЯӘІҢҒҮҰҚӨҺA-Z])/i;
  const formulaRe = /[A-Za-zА-Яа-я]\s*=\s*[^.,;\n]{2,40}/g;

  for (const line of lines) {
    if (headingRe.test(line) && line.length <= 160) {
      if (current.sections.length > 0) chapters.push(current);
      current = { title: line, sections: [], formulas: [], wordCount: 0 };
    } else {
      current.sections.push(line);
      current.wordCount += line.split(/\s+/).length;
      const matches = line.match(formulaRe);
      if (matches) {
        for (const m of matches.slice(0, 4)) {
          if (current.formulas.length < 12 && !current.formulas.includes(m.trim())) {
            current.formulas.push(m.trim());
          }
        }
      }
    }
  }
  if (current.sections.length > 0 || chapters.length === 0) chapters.push(current);

  return {
    chapterCount: chapters.length,
    totalWords: chapters.reduce((acc, c) => acc + c.wordCount, 0),
    chapters: chapters.slice(0, 40).map((c, idx) => ({
      id: `ch-${idx + 1}`,
      title: c.title,
      excerpt: c.sections.join(' ').slice(0, 800),
      formulas: c.formulas,
      wordCount: c.wordCount,
    })),
  };
}

export function registerEdtechCore(app: Express): void {
  // 1) Ecosystem Overview (Public/Auth safe summary — zero secrets)
  app.get('/api/edtech/overview', async (_req, res) => {
    try {
      const [ent, ielts, sat, gateway] = await Promise.all([
        readExamConfig('ent'),
        readExamConfig('ielts'),
        readExamConfig('sat'),
        probeAiGatewayStatus(),
      ]);
      const ragIdx = loadTextbookRagIndex();
      res.json({
        exams: { ent, ielts, sat },
        rag: {
          indexedSubjects: ragIdx.subjects,
          indexedParagraphs: ragIdx.chunks.length,
        },
        aiGateway: gateway,
        subscriptions: SUBSCRIPTION_CATALOG,
      });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'overview_failed' });
    }
  });

  // 2) Modular AI Gateway status
  app.get('/api/edtech/ai-gateway/status', async (_req, res) => {
    try {
      res.json(await probeAiGatewayStatus());
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'gateway_status_failed' });
    }
  });

  // 3) Grounded Textbook RAG Search & Q&A
  app.post('/api/edtech/rag/query', async (req, res) => {
    const query = String(req.body?.query || '').trim();
    if (!query || query.length < 2 || query.length > 600) {
      return res.status(400).json({ error: 'Сұрақ 2–600 таңба болуы керек / Вопрос должен быть 2–600 символов.' });
    }
    const subjectId = typeof req.body?.subjectId === 'string' ? req.body.subjectId : undefined;
    const grade = Number(req.body?.grade) || undefined;
    const lang = req.body?.lang === 'kk' || req.body?.lang === 'en' ? req.body.lang : 'ru';
    const level = req.body?.level === 'simple' || req.body?.level === 'exam' ? req.body.level : 'standard';
    try {
      const result = await answerWithTextbookRag(query, { subjectId, grade, lang, level });
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'rag_failed' });
    }
  });

  app.get('/api/edtech/rag/search', (req, res) => {
    const q = String(req.query.q || '').trim();
    if (!q) return res.status(400).json({ error: 'q required' });
    const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
    const grade = Number(req.query.grade) || undefined;
    return res.json(searchTextbookChunks(q, { subjectId, grade, limit: 6 }));
  });

  // 4) Universal Question Engine Validator
  app.post('/api/edtech/questions/validate', (req, res) => {
    const q = req.body?.question as UniversalQuestion | undefined;
    if (!q || typeof q !== 'object') return res.status(400).json({ error: 'question object required' });
    const report = validateUniversalQuestion(q);
    return res.json(report);
  });

  // 5) Dynamic Exam Configuration (Public GET; Founder-only PUT with audit log)
  app.get('/api/edtech/exam-config', async (_req, res) => {
    const [ent, ielts, sat] = await Promise.all([readExamConfig('ent'), readExamConfig('ielts'), readExamConfig('sat')]);
    res.json({ ent, ielts, sat });
  });

  app.put('/api/edtech/admin/exam-config/:exam', requireFounder, async (req: AuthenticatedRequest, res) => {
    const exam = req.params.exam as ExamId;
    if (!['ent', 'ielts', 'sat'].includes(exam)) return res.status(400).json({ error: 'Invalid exam id' });
    const incoming = req.body as Partial<DynamicExamConfig>;
    if (!Array.isArray(incoming.subjects) || incoming.subjects.length === 0) {
      return res.status(400).json({ error: 'subjects array required' });
    }
    const prev = await readExamConfig(exam);
    const updated: DynamicExamConfig = {
      ...prev,
      version: String(incoming.version || prev.version),
      totalMinutes: Math.max(10, Math.min(400, Number(incoming.totalMinutes) || prev.totalMinutes)),
      maxScore: Math.max(1, Number(incoming.maxScore) || prev.maxScore),
      subjects: incoming.subjects.slice(0, 30),
      updatedAt: new Date().toISOString(),
    };
    await saveExamConfig(updated);
    await logAudit(req.firebaseUser?.email || 'founder', 'update_exam_config', exam, {
      version: updated.version,
      subjectCount: updated.subjects.length,
    });
    res.json({ ok: true, config: updated });
  });

  // 6) Admin CMS Courses & Editorial Workflow (AI drafts NEVER auto-publish!)
  app.get('/api/edtech/courses', async (req: AuthenticatedRequest, res) => {
    const isAdmin = req.query.includeDrafts === '1' && Boolean(req.firebaseUser);
    const courses = await listCourses(isAdmin);
    res.json({ courses });
  });

  app.post('/api/edtech/admin/build-course', requireFounder, async (req: AuthenticatedRequest, res) => {
    const exam: ExamId = ['ent', 'ielts', 'sat'].includes(req.body?.exam) ? req.body.exam : 'ent';
    const subject = String(req.body?.subject || 'История Казахстана').slice(0, 120);
    const grade = Number(req.body?.grade) || 10;
    const language = req.body?.language === 'kk' || req.body?.language === 'en' ? req.body.language : 'ru';
    const level = req.body?.level === 'beginner' || req.body?.level === 'advanced' ? req.body.level : 'intermediate';
    const goal = String(req.body?.goal || `Подготовка к ${exam.toUpperCase()} по предмету ${subject}`).slice(0, 300);
    const topics: string[] = Array.isArray(req.body?.topics)
      ? req.body.topics.map((x: any) => String(x).trim()).filter(Boolean).slice(0, 12)
      : [String(req.body?.topic || 'Введение и ключевые понятия')];
    const sourceTitle = String(req.body?.sourceTitle || `UBT SQUAD Author Draft (${subject})`).slice(0, 180);
    const license = String(req.body?.license || 'Original / Verified Curriculum Draft').slice(0, 120);

    const now = new Date().toISOString();
    const courseId = `course-${exam}-${crypto.randomBytes(4).toString('hex')}`;
    const provenance: ContentProvenance = {
      sourceUrl: String(req.body?.sourceUrl || ''),
      originalAuthor: String(req.body?.originalAuthor || 'UBT SQUAD Editorial + AI Draft'),
      sourceTitle,
      license,
      copyrightOwner: String(req.body?.copyrightOwner || 'UBT SQUAD'),
      attribution: String(req.body?.attribution || sourceTitle),
      dateImported: now,
      contentVersion: '1.0.0',
      commercialUsagePermission: !/NC|NonCommercial/i.test(license),
      adaptationPermission: true,
      verificationStatus: 'AI_GENERATED',
      reviewer: undefined,
    };

    // Try AI Gateway for rich lesson draft; fall back to clean structured editorial template if offline
    let aiOutline: string | null = null;
    try {
      const resp = await invokeAiGateway({
        task: 'course_builder',
        temperature: 0.35,
        maxTokens: 900,
        systemPrompt: `You are an EdTech curriculum architect. Output concise plain text teaching notes (theory + simple explanation + 3 key concepts + 1 worked example + 2 homework tasks) in ${language} for ${exam.toUpperCase()} (${subject}, grade ${grade}, level ${level}). Never fabricate textbook page citations.`,
        userPrompt: `Topics: ${topics.join('; ')}\nGoal: ${goal}\nSource: ${sourceTitle}`,
      });
      aiOutline = resp.text;
    } catch {
      aiOutline = null;
    }

    const course: EdtechCourseRecord = {
      id: courseId,
      exam,
      subject,
      grade,
      language,
      level,
      title: `${subject} (${exam.toUpperCase()})`,
      goal,
      status: 'AI_GENERATED', // NEVER auto-published!
      provenance,
      modules: [
        {
          id: 'mod-1',
          title: `Модуль 1 · ${subject}`,
          chapters: topics.map((topic, idx) => ({
            id: `ch-${idx + 1}`,
            title: topic,
            lessons: [
              {
                id: `${courseId}-l${idx + 1}`,
                title: topic,
                learningObjective: `Освоить тему «${topic}» для экзамена ${exam.toUpperCase()}`,
                theory: aiOutline && idx === 0 ? aiOutline : `Черновик теории по теме «${topic}» (требует проверки и дополнения редактором).`,
                simpleExplanation: `Краткое объяснение простым языком для уровня ${level}.`,
                keyConcepts: [topic, subject, exam.toUpperCase()],
                formulas: [],
                workedExamples: [
                  {
                    problem: `Типовой разбор по теме «${topic}»`,
                    steps: ['Выделить условие и ключевые данные', 'Применить правило/закон', 'Проверить единицы и ответ'],
                    answer: 'Требует подтверждения редактором (HUMAN_REVIEW)',
                  },
                ],
                exercises: [
                  {
                    prompt: `Практическое задание по теме «${topic}»`,
                    answer: 'Ключ на проверке редактора',
                    detailedSolution: 'Подробное решение заполняется на этапе HUMAN_REVIEW.',
                  },
                ],
                miniTest: [],
                homework: [`Составить 5 карточек FSRS по теме «${topic}»`, `Решить 10 тренировочных задач по «${topic}»`],
              },
            ],
          })),
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    await saveCourse(course);
    await logAudit(req.firebaseUser?.email || 'founder', 'ai_build_course_draft', courseId, {
      exam,
      subject,
      status: course.status,
    });
    return res.status(201).json({ course, requiresHumanReview: true });
  });

  app.post('/api/edtech/admin/import-textbook', requireFounder, async (req: AuthenticatedRequest, res) => {
    const fileName = String(req.body?.fileName || 'textbook.txt').slice(0, 180);
    const mimeType = String(req.body?.mimeType || 'text/plain');
    const exam: ExamId = ['ent', 'ielts', 'sat'].includes(req.body?.exam) ? req.body.exam : 'ent';
    const subject = String(req.body?.subject || 'Предмет').slice(0, 120);
    const grade = Number(req.body?.grade) || 10;
    const license = String(req.body?.license || 'Pending License Verification').slice(0, 120);

    try {
      let rawText = typeof req.body?.text === 'string' ? req.body.text : '';
      if (!rawText && typeof req.body?.fileBase64 === 'string') {
        rawText = await extractTextFromFile(req.body.fileBase64, fileName, mimeType);
      }
      if (!rawText || rawText.trim().length < 20) {
        return res.status(400).json({ error: 'Не удалось извлечь текст (минимум 20 символов).' });
      }
      const parsed = parseTextbookStructure(rawText, fileName);
      const now = new Date().toISOString();
      const courseId = `import-${exam}-${crypto.randomBytes(4).toString('hex')}`;
      const course: EdtechCourseRecord = {
        id: courseId,
        exam,
        subject,
        grade,
        language: req.body?.language === 'kk' || req.body?.language === 'en' ? req.body.language : 'ru',
        level: 'intermediate',
        title: `${subject} · Импорт (${fileName})`,
        goal: `Структурированный черновик из учебника ${fileName}`,
        status: 'DRAFT', // Strictly held for HUMAN_REVIEW!
        provenance: {
          sourceUrl: String(req.body?.sourceUrl || ''),
          originalAuthor: String(req.body?.originalAuthor || 'Unknown — verify before publish'),
          sourceTitle: fileName,
          license,
          copyrightOwner: String(req.body?.copyrightOwner || 'Verify copyright owner'),
          attribution: String(req.body?.attribution || fileName),
          dateImported: now,
          contentVersion: '1.0.0',
          commercialUsagePermission: !/NC|NonCommercial|Pending/i.test(license),
          adaptationPermission: true,
          verificationStatus: 'DRAFT',
        },
        modules: [
          {
            id: 'mod-imported',
            title: fileName,
            chapters: parsed.chapters.map((ch) => ({
              id: ch.id,
              title: ch.title,
              lessons: [
                {
                  id: `${courseId}-${ch.id}`,
                  title: ch.title,
                  learningObjective: `Изучить раздел «${ch.title}»`,
                  theory: ch.excerpt,
                  simpleExplanation: 'Автоматически извлечённый фрагмент — требуется проверка редактора.',
                  keyConcepts: [ch.title],
                  formulas: ch.formulas,
                  workedExamples: [],
                  exercises: [],
                  miniTest: [],
                  homework: [],
                },
              ],
            })),
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      await saveCourse(course);
      await logAudit(req.firebaseUser?.email || 'founder', 'import_textbook_draft', courseId, {
        fileName,
        chapterCount: parsed.chapterCount,
        totalWords: parsed.totalWords,
      });
      return res.status(201).json({ course, parsed, requiresHumanReview: true });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'import_failed' });
    }
  });

  app.post('/api/edtech/admin/courses/:id/transition', requireFounder, async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const nextStatus = req.body?.status as EditorialStatus;
    const all = await listCourses(true);
    const existing = all.find((c) => c.id === id);
    if (!existing) return res.status(404).json({ error: 'Course not found' });
    if (!canTransitionEditorialStatus(existing.status, nextStatus)) {
      return res.status(400).json({
        error: `Invalid editorial transition: ${existing.status} -> ${nextStatus}. AI drafts must pass HUMAN_REVIEW -> VERIFIED before PUBLISHED.`,
      });
    }
    const updated: EdtechCourseRecord = {
      ...existing,
      status: nextStatus,
      provenance: {
        ...existing.provenance,
        verificationStatus: nextStatus,
        reviewer: req.firebaseUser?.email || 'founder',
      },
      updatedAt: new Date().toISOString(),
    };
    await saveCourse(updated);
    await logAudit(req.firebaseUser?.email || 'founder', 'course_status_transition', id, {
      from: existing.status,
      to: nextStatus,
    });
    return res.json({ ok: true, course: updated });
  });

  // 7) Per-User Multi-Tenant FSRS Sync (Strictly uid-isolated!)
  app.get('/api/edtech/fsrs', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Auth required' });
    if (hasServerFirestore()) {
      try {
        const snap = await serverDb.collection('users').doc(uid).collection('edtechState').doc('fsrs').get();
        if (snap.exists && Array.isArray(snap.data()?.cards)) {
          return res.json({ cards: snap.data()!.cards });
        }
      } catch {
        // Dev fallback
      }
    }
    return res.json({ cards: memFsrsByUser.get(uid) ?? [] });
  });

  app.put('/api/edtech/fsrs', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Auth required' });
    const cards = Array.isArray(req.body?.cards) ? req.body.cards.slice(0, 600) : null;
    if (!cards) return res.status(400).json({ error: 'cards array required' });
    memFsrsByUser.set(uid, cards);
    if (hasServerFirestore()) {
      try {
        await serverDb
          .collection('users')
          .doc(uid)
          .collection('edtechState')
          .doc('fsrs')
          .set({ cards, updatedAt: new Date().toISOString() }, { merge: true });
      } catch {
        // Dev fallback
      }
    }
    return res.json({ ok: true, count: cards.length });
  });

  // 8) Per-User IELTS Speaking Answer Bank & Material Bank Sync (Strictly uid-isolated!)
  app.get('/api/edtech/speaking-bank', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Auth required' });
    if (hasServerFirestore()) {
      try {
        const snap = await serverDb.collection('users').doc(uid).collection('edtechState').doc('speakingBank').get();
        if (snap.exists) return res.json({ bank: snap.data()?.bank ?? null });
      } catch {
        // Dev fallback
      }
    }
    return res.json({ bank: memSpeakingBankByUser.get(uid) ?? null });
  });

  app.put('/api/edtech/speaking-bank', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Auth required' });
    const bank = req.body?.bank;
    if (!bank || typeof bank !== 'object') return res.status(400).json({ error: 'bank object required' });
    memSpeakingBankByUser.set(uid, bank);
    if (hasServerFirestore()) {
      try {
        await serverDb
          .collection('users')
          .doc(uid)
          .collection('edtechState')
          .doc('speakingBank')
          .set({ bank, updatedAt: new Date().toISOString() }, { merge: true });
      } catch {
        // Dev fallback
      }
    }
    return res.json({ ok: true });
  });
}
