/**
 * Automated Verification Suite for UBT SQUAD EdTech Ecosystem (Phases 2–8):
 * 1. Universal Question Engine validation (key existence, ambiguity, explanation consistency, math verification, provenance & NC license check, attempt key redaction)
 * 2. Editorial Lifecycle state machine (AI drafts strictly blocked from jumping directly to PUBLISHED)
 * 3. Modular AI Gateway (Ollama / vLLM routing + STRICT NO-SILENT-CLOUD-FALLBACK guarantee!)
 * 4. Grounded Textbook RAG over real public/courses/* (exact textbook citations + honest refusal for out-of-scope queries — zero fabricated pages)
 * 5. Official MIT `ts-fsrs` Adaptive Scheduler + Weakness Hunter + Confident Mistake Detection + Personal Learning Path
 * 6. Textbook Structure Importer parser
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { PERSONAS } from '../src/features/ielts/voicePersonas';
import { SAT_LESSONS } from '../src/features/sat/data/lessons';
import { DOMAINS } from '../src/features/sat/blueprint';
import { fetchCourseJson } from '../src/features/courseAcademy/fullCourseLoader';
import {
  canTransitionEditorialStatus,
  DEFAULT_EXAM_CONFIGS,
  evaluateSafeArithmetic,
  redactAnswerKeyForAttempt,
  SUBSCRIPTION_CATALOG,
  validateUniversalQuestion,
  type UniversalQuestion,
} from '../src/types/edtechCore';
import { AiGatewayError, invokeAiGateway } from '../server/aiGateway';
import { answerWithTextbookRag, loadTextbookRagIndex, searchTextbookChunks } from '../server/textbookRag';
import { parseTextbookStructure } from '../server/edtechCore';
import {
  buildPersonalLearningPath,
  buildStarterFsrsDeck,
  createFsrsStudyCard,
  getCardRetention,
  huntWeaknesses,
  previewFsrsIntervals,
  reviewFsrsCard,
} from '../src/lib/fsrsEngine';

const validSampleQuestion: UniversalQuestion = {
  id: 'ent-phys-kin-1',
  exam: 'ent',
  subject: 'physics',
  topic: 'Кинематика',
  language: 'ru',
  difficulty: 'medium',
  questionType: 'multiple_choice',
  questionText: 'Тело движется со скоростью 15 м/с в течение 4 секунд. Найдите пройденный путь.',
  options: [
    { id: 'A', text: '30 м' },
    { id: 'B', text: '60 м' },
    { id: 'C', text: '45 м' },
    { id: 'D', text: '19 м' },
  ],
  correctAnswer: 'B',
  mathCheck: { expression: '15 * 4', expected: 60 },
  detailedExplanation: 'По формуле равномерного движения S = v * t = 15 * 4 = 60 м. Правильный ответ: B.',
  skillTags: ['kinematics', 'uniform-motion'],
  provenance: {
    sourceUrl: 'https://www.gov.kz/org/edu/documents/details/892700?lang=ru',
    originalAuthor: 'UBT SQUAD Editorial',
    sourceTitle: 'Физика 7 кл., Атамұра (2025)',
    license: 'CC BY 4.0',
    copyrightOwner: 'UBT SQUAD',
    attribution: 'UBT SQUAD Physics Bank',
    dateImported: '2026-12-13T00:00:00.000Z',
    contentVersion: '1.0.0',
    commercialUsagePermission: true,
    adaptationPermission: true,
    verificationStatus: 'VERIFIED',
  },
};

test('Question Engine: valid question passes all programmatic checks and redacts key during attempts', () => {
  const report = validateUniversalQuestion(validSampleQuestion);
  assert.equal(report.valid, true, `Unexpected errors: ${report.errors.join('; ')}`);
  assert.ok(report.checksPassed.includes('correct_answer_exists'));
  assert.ok(report.checksPassed.includes('options_unique'));
  assert.ok(report.checksPassed.includes('explanation_key_consistent'));
  assert.ok(report.checksPassed.includes('math_verified'));

  const redacted = redactAnswerKeyForAttempt(validSampleQuestion) as Record<string, unknown>;
  assert.equal('correctAnswer' in redacted, false);
  assert.equal('detailedExplanation' in redacted, false);
});

test('Question Engine: rejects broken math, duplicate options, contradictory explanation, and NC commercial conflicts', () => {
  const broken: UniversalQuestion = {
    ...validSampleQuestion,
    options: [
      { id: 'A', text: '60 м' },
      { id: 'B', text: '60 м' }, // duplicate text!
    ],
    correctAnswer: 'B',
    mathCheck: { expression: '15 * 4', expected: 99 }, // wrong expected math!
    detailedExplanation: 'Вычисляем путь и получаем правильный ответ: A.', // contradicts key B!
    provenance: {
      ...validSampleQuestion.provenance,
      license: 'CC BY-NC-SA 4.0',
      commercialUsagePermission: true, // illegal NC commercial conflict!
    },
  };
  const report = validateUniversalQuestion(broken);
  assert.equal(report.valid, false);
  assert.ok(report.errors.some((e) => /duplicate option/i.test(e)));
  assert.ok(report.errors.some((e) => /contradicts answer key/i.test(e)));
  assert.ok(report.errors.some((e) => /Math verification failed/i.test(e)));
  assert.ok(report.errors.some((e) => /NonCommercial/i.test(e)));
  assert.equal(evaluateSafeArithmetic('(2 + 3) * 4^2 / 8'), 10);
  assert.equal(evaluateSafeArithmetic('process.exit(1)'), null);
});

test('Editorial Lifecycle: AI_GENERATED drafts CANNOT skip HUMAN_REVIEW and VERIFIED before PUBLISHED', () => {
  assert.equal(canTransitionEditorialStatus('AI_GENERATED', 'PUBLISHED'), false);
  assert.equal(canTransitionEditorialStatus('DRAFT', 'PUBLISHED'), false);
  assert.equal(canTransitionEditorialStatus('HUMAN_REVIEW', 'PUBLISHED'), false);
  assert.equal(canTransitionEditorialStatus('AI_GENERATED', 'HUMAN_REVIEW'), true);
  assert.equal(canTransitionEditorialStatus('HUMAN_REVIEW', 'VERIFIED'), true);
  assert.equal(canTransitionEditorialStatus('VERIFIED', 'PUBLISHED'), true);
});

test('Modular AI Gateway: routes cleanly to Ollama & vLLM and BLOCKS silent fallback to paid cloud API', async () => {
  // 1) Local Ollama mock success
  const mockOllamaFetch = (async (url: any, init: any) => {
    assert.ok(String(url).endsWith('/api/chat'));
    const body = JSON.parse(String(init.body));
    assert.equal(body.model, 'qwen3.5:4b');
    return new Response(JSON.stringify({ message: { content: 'Локальный ответ Qwen3.5-4B готов!' } }), { status: 200 });
  }) as typeof fetch;

  const okResp = await invokeAiGateway({
    task: 'tutor',
    userPrompt: 'Объясни закон Ома',
    configOverride: { provider: 'ollama', allowCloudFallback: false, ollamaDefaultModel: 'qwen3.5:4b' },
    fetchImpl: mockOllamaFetch,
  });
  assert.equal(okResp.provider, 'ollama');
  assert.equal(okResp.model, 'qwen3.5:4b');
  assert.equal(okResp.usedCloudFallback, false);

  // 2) Strict no-silent-cloud-fallback when local Ollama is down
  const failingFetch = (async () => {
    throw new Error('ECONNREFUSED 127.0.0.1:11434');
  }) as typeof fetch;

  await assert.rejects(
    () =>
      invokeAiGateway({
        task: 'tutor',
        userPrompt: 'Test strict lock',
        configOverride: { provider: 'ollama', allowCloudFallback: false },
        fetchImpl: failingFetch,
      }),
    (err: any) => err instanceof AiGatewayError && err.code === 'local_provider_unavailable',
  );

  // 3) Explicit cloud block if caller tries to force gemini while local-only lock is active
  await assert.rejects(
    () =>
      invokeAiGateway({
        task: 'tutor',
        userPrompt: 'Force cloud test',
        providerOverride: 'gemini',
        configOverride: { provider: 'ollama', allowCloudFallback: false },
      }),
    (err: any) => err instanceof AiGatewayError && err.code === 'cloud_disabled',
  );
});

test('Grounded Textbook RAG: indexes real public/courses (Physics, Geography, History, Biology), cites exact paragraphs, and honestly refuses ungrounded queries', async () => {
  const idx = loadTextbookRagIndex();
  assert.ok(idx.chunks.length >= 600, `Expected >= 600 real indexed textbook paragraphs, got ${idx.chunks.length}`);
  assert.ok(idx.subjects.includes('physics'));
  assert.ok(idx.subjects.includes('geography'));
  assert.ok(idx.subjects.includes('history'));
  assert.ok(idx.subjects.includes('biology'));

  // Grounded query against Physics textbook
  const phys = searchTextbookChunks('Физика наука о природе затмение Солнца', { subjectId: 'physics' });
  assert.ok(phys.citations.length > 0, 'Expected real Physics textbook citation');
  assert.equal(phys.citations[0].subjectId, 'physics');
  assert.ok(phys.citations[0].sourceBook.length > 5);

  const ragAnswer = await answerWithTextbookRag('Физика наука о природе затмение Солнца', {
    subjectId: 'physics',
    lang: 'ru',
    skipLlm: true,
  });
  assert.equal(ragAnswer.grounded, true);
  assert.ok(ragAnswer.citations.length > 0);

  // Anti-hallucination test: out-of-scope nonsense MUST return grounded=false with 0 fake citations
  const ungrounded = await answerWithTextbookRag('квантовая телепортация розовых драконов на Марсе xz99', {
    lang: 'ru',
    skipLlm: true,
  });
  assert.equal(ungrounded.grounded, false);
  assert.equal(ungrounded.citations.length, 0);
});

test('FSRS-6 Adaptive Learning Engine (MIT ts-fsrs) + Weakness Hunter + Personal Learning Path', () => {
  const t0 = new Date('2026-12-13T10:00:00.000Z');
  const starter = buildStarterFsrsDeck(t0);
  assert.ok(starter.length >= 8);

  const card = createFsrsStudyCard({
    id: 'test-c1',
    exam: 'ent',
    subjectId: 'history',
    subjectLabel: 'История Казахстана',
    topic: 'Қазақ хандығы',
    prompt: 'Қазақ хандығы қашан құрылды?',
    answer: '1465–1466 жж.',
    explanation: 'Жәнібек пен Керей сұлтандар Шу-Талас бойында құрды.',
    now: t0,
  });

  const preview = previewFsrsIntervals(card, t0, 'ru');
  assert.ok(preview.again.label && preview.good.label && preview.easy.label);

  // 1) Simulate a confident mistake -> Weakness Hunter must flag it as critical with confidentMistakes=1
  const missed = reviewFsrsCard(card, 'again', { confidence: 5, responseTimeMs: 22_000, now: t0 });
  assert.equal(missed.incorrectAttempts, 1);
  assert.equal(missed.confidentMistakes, 1);
  const weak = huntWeaknesses([missed], new Date(t0.getTime() + 60_000));
  assert.equal(weak[0].severity, 'critical');
  assert.equal(weak[0].confidentMistakes, 1);

  // 2) Simulate successful recalls -> FSRS schedules further out & retention rises
  const t1 = new Date(t0.getTime() + 15 * 60_000);
  const r1 = reviewFsrsCard(missed, 'good', { confidence: 4, responseTimeMs: 5_000, now: t1 });
  const t2 = new Date(r1.fsrs.due);
  const r2 = reviewFsrsCard(r1, 'easy', { confidence: 5, responseTimeMs: 4_000, now: t2 });
  assert.ok(new Date(r2.fsrs.due).getTime() > t2.getTime(), 'FSRS must schedule next review into the future');
  assert.ok(getCardRetention(r2, t2) > 0.85, 'Retention right after review should be high');

  const path = buildPersonalLearningPath([r2, ...starter], t2);
  assert.equal(path.totalCards, starter.length + 1);
  assert.ok(path.examReadiness.ent.estimatedPercent > 0);
});

test('Dynamic Exam Config, Subscription Catalog & Textbook Structure Importer work deterministically', () => {
  assert.ok(DEFAULT_EXAM_CONFIGS.ent.subjects.length >= 10);
  assert.equal(DEFAULT_EXAM_CONFIGS.ielts.maxScore, 9);
  assert.equal(DEFAULT_EXAM_CONFIGS.sat.maxScore, 1600);
  assert.ok(SUBSCRIPTION_CATALOG.some((p) => p.tier === 'all_in_one'));

  const parsed = parseTextbookStructure(
    '§1. Кинематика\nСкорость вычисляется по формуле v = s / t.\n§2. Динамика\nВторой закон Ньютона F = m * a.',
    'physics_9.txt',
  );
  assert.equal(parsed.chapterCount, 2);
  assert.ok(parsed.chapters[0].formulas.some((f) => f.includes('v = s / t')));
  assert.ok(parsed.chapters[1].formulas.some((f) => f.includes('F = m * a')));
});

test('Voice Personas & Gemini Live Schema: 3D multi-emotion Emma, clean UI copy, and hang-free Live token config', () => {
  const emma = PERSONAS.find((p) => p.id === 'sweet');
  assert.ok(emma, 'Emma persona (id=sweet) must exist');
  assert.equal(emma.name, 'Emma');
  assert.equal(emma.voice, 'Aoede');

  // Verify ALL 4 3D emotion portraits exist in public/images/
  for (const img of ['emma-3d.jpg', 'emma-happy.jpg', 'emma-strict.jpg', 'emma-thinking.jpg']) {
    const full = path.resolve(process.cwd(), 'public/images', img);
    assert.ok(fs.existsSync(full), `Missing 3D Emma emotion image: ${img}`);
    assert.ok(fs.statSync(full).size > 50_000, `3D Emma emotion image looks corrupt/empty: ${img}`);
  }

  // Ensure persona card UI copy stays classy and professional (no awkward flirt-description leaks)
  for (const p of PERSONAS) {
    const allUi = [...p.title, ...p.text].join(' ');
    assert.doesNotMatch(allUi, /подкатыва|подкат|ставит на место/i, `Cringy UI wording leaked into persona ${p.id}`);
  }

  // Regression guard: Gemini Live ephemeral token constraints must NOT include unsupported setup fields
  // (safetySettings / thinkingConfig / realtimeInputConfig) that trigger WS 1007 & hang setupComplete!
  const ieltsVoiceSrc = fs.readFileSync(path.resolve(process.cwd(), 'server/ieltsVoice.ts'), 'utf8');
  const stCuratorSrc = fs.readFileSync(path.resolve(process.cwd(), 'server/stCurator.ts'), 'utf8');
  const voiceLiveSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/features/ielts/voiceLive.ts'), 'utf8');
  assert.doesNotMatch(ieltsVoiceSrc, /safetySettings\s*:/);
  assert.doesNotMatch(ieltsVoiceSrc, /realtimeInputConfig\s*:/);
  assert.doesNotMatch(stCuratorSrc, /safetySettings\s*:/);
  assert.doesNotMatch(stCuratorSrc, /realtimeInputConfig\s*:/);
  assert.ok(voiceLiveSrc.includes('live_connect_timeout'), 'voiceLive.ts must guard against hanging setupComplete');
});

test('Full ҰБТ КІТАП Course Library: all 14 book-backed subjects, History grades 5-11 (incl. Grade 11), maps, visuals & quizzes', () => {
  const coursesRoot = path.resolve(process.cwd(), 'public/courses');
  const expectedSubjects = [
    'history', 'world_history', 'physics', 'geography', 'biology', 'chemistry',
    'math', 'math_literacy', 'cs', 'law', 'kazakh_lang', 'kazakh_literature',
    'russian_lang', 'russian_literature',
  ];

  let totalParagraphs = 0;
  let totalQuestions = 0;
  for (const sid of expectedSubjects) {
    const mPath = path.join(coursesRoot, sid, 'manifest.json');
    assert.ok(fs.existsSync(mPath), `Missing manifest.json for ${sid}`);
    const m = JSON.parse(fs.readFileSync(mPath, 'utf8'));
    assert.ok(m.totalParagraphs >= 50, `Expected >=50 paragraphs for ${sid}, got ${m.totalParagraphs}`);
    assert.ok(m.totalQuestions >= 250, `Expected >=250 quizzes for ${sid}, got ${m.totalQuestions}`);
    totalParagraphs += m.totalParagraphs;
    totalQuestions += m.totalQuestions;
  }

  // Verify History of Kazakhstan covers ALL 7 grades including Grade 11 (specifically requested!)
  const histManifest = JSON.parse(fs.readFileSync(path.join(coursesRoot, 'history/manifest.json'), 'utf8'));
  const histGrades = histManifest.grades.map((g: any) => g.grade);
  assert.deepEqual(histGrades, [5, 6, 7, 8, 9, 10, 11], 'History of Kazakhstan must include grades 5–11');

  // Verify Grade 11 History has rich sections, interactive Kazakhstan map, factBank, and verified quizzes
  const histG11 = JSON.parse(fs.readFileSync(path.join(coursesRoot, 'history/grade-11.json'), 'utf8'));
  assert.ok(histG11.length >= 8, `Expected >=8 History Grade 11 paragraphs, got ${histG11.length}`);
  const firstG11 = histG11[0].kk;
  assert.ok(firstG11.sections.length >= 2, 'Grade 11 History lesson must have multiple structured sections');
  assert.ok(firstG11.sections.some((s: any) => s.visual?.kind === 'map'), 'Grade 11 History lesson must include an interactive Kazakhstan map');
  assert.ok(firstG11.factBank.length >= 5, 'Grade 11 History lesson must include a ҰБТ factBank');
  assert.ok(firstG11.quiz.length >= 4, 'Grade 11 History lesson must include verified MCQs');

  assert.ok(totalParagraphs >= 2000, `Expected >=2000 total paragraphs, got ${totalParagraphs}`);
  assert.ok(totalQuestions >= 10000, `Expected >=10000 total quizzes, got ${totalQuestions}`);
});

test('Open-Licensed English (7-11), IELTS Open Vault (5,800+ items) & Digital SAT 24-Lesson Course integrity', () => {
  const coursesRoot = path.resolve(process.cwd(), 'public/courses');

  // 1) English 7-11 full CEFR A1-C1 course
  const engManifest = JSON.parse(fs.readFileSync(path.join(coursesRoot, 'english/manifest.json'), 'utf8'));
  assert.equal(engManifest.totalParagraphs, 156);
  assert.ok(engManifest.totalQuestions >= 600);
  assert.deepEqual(engManifest.grades.map((g: any) => g.grade), [7, 8, 9, 10, 11]);

  // 2) IELTS Open Bank (CC0-1.0 / MIT BandReady Core + 16 verified YouTube videos)
  const ieltsBank = path.join(coursesRoot, 'ielts-bank');
  const speaking = JSON.parse(fs.readFileSync(path.join(ieltsBank, 'speaking_cards.json'), 'utf8'));
  const grammar = JSON.parse(fs.readFileSync(path.join(ieltsBank, 'grammar_lessons.json'), 'utf8'));
  const writing = JSON.parse(fs.readFileSync(path.join(ieltsBank, 'writing_prompts.json'), 'utf8'));
  const reading = JSON.parse(fs.readFileSync(path.join(ieltsBank, 'reading_passages.json'), 'utf8'));
  const vocab = JSON.parse(fs.readFileSync(path.join(ieltsBank, 'vocab_bank.json'), 'utf8'));
  const videos = JSON.parse(fs.readFileSync(path.join(ieltsBank, 'videos.json'), 'utf8'));

  assert.equal(speaking.length, 496);
  assert.equal(grammar.length, 156);
  assert.equal(writing.length, 102);
  assert.equal(reading.length, 44);
  assert.equal(vocab.length, 4995);
  assert.equal(videos.length, 16);

  // Every reading question must have an accepted answer & evidence quote!
  const allReadingQs = reading.flatMap((p: any) => p.questions);
  assert.ok(allReadingQs.length >= 500);
  assert.ok(allReadingQs.every((q: any) => Array.isArray(q.answers) && q.answers.length > 0), 'Every IELTS Reading Q must have accepted answers');
  assert.ok(writing.every((w: any) => typeof w.modelAnswer === 'string' && w.modelAnswer.length > 60), 'Every IELTS Writing prompt must include a Band 8-9 model answer');

  // 3) Digital SAT 24-Lesson Course (all 8 domains, valid SkillIds matching domain, valid drill answer indices, 12 verified videos)
  assert.equal(SAT_LESSONS.length, 24);
  const domainSkillMap = new Map(DOMAINS.map((d) => [d.id, new Set(d.skills)]));
  const coveredDomains = new Set<string>();
  let videoCount = 0;
  let drillCount = 0;
  for (const l of SAT_LESSONS) {
    const allowedSkills = domainSkillMap.get(l.domain);
    assert.ok(allowedSkills, `Unknown SAT domain in lesson ${l.id}: ${l.domain}`);
    assert.ok(allowedSkills.has(l.skill), `Skill ${l.skill} does not belong to domain ${l.domain} in lesson ${l.id}`);
    coveredDomains.add(l.domain);
    if (l.video) videoCount += 1;
    assert.ok(l.drills.length >= 2, `SAT lesson ${l.id} must have >=2 interactive drills`);
    for (const d of l.drills) {
      assert.ok(d.options.length === 4, `SAT drill in ${l.id} must have 4 options`);
      assert.ok(d.answer >= 0 && d.answer < d.options.length, `Invalid drill answer index in ${l.id}`);
      drillCount += 1;
    }
  }
  assert.equal(coveredDomains.size, 8, 'SAT lessons must cover ALL 8 official Digital SAT domains');
  assert.equal(videoCount, 12, 'SAT lessons must include all 12 oEmbed-verified YouTube masterclasses');
  assert.ok(drillCount >= 48);
});

test('Resilient Course Loader: skips Vite HTML 200 SPA fallback and seamlessly loads from CDN mirror (AI Studio fix)', async () => {
  const origFetch = globalThis.fetch;
  const seenUrls: string[] = [];
  globalThis.fetch = (async (url: any) => {
    const s = String(url);
    seenUrls.push(s);
    if (s.startsWith('/courses/')) {
      return new Response('<!doctype html><html><body>SPA Fallback</body></html>', { status: 200 });
    }
    return new Response(JSON.stringify({ subject: 'english', totalParagraphs: 156 }), { status: 200 });
  }) as typeof fetch;

  try {
    const data = await fetchCourseJson<{ subject: string; totalParagraphs: number }>('english/manifest.json');
    assert.equal(data.subject, 'english');
    assert.equal(data.totalParagraphs, 156);
    assert.equal(seenUrls.length, 2, 'Should try local /courses/ first, skip HTML, and succeed on CDN mirror');
    assert.ok(seenUrls[0].startsWith('/courses/'));
    assert.ok(seenUrls[1].includes('cdn.jsdelivr.net/gh/azynx/ubt-squad@main/public/courses/'));
  } finally {
    globalThis.fetch = origFetch;
  }
});
// ai-studio-resync: 2026-12-14
