import { packedClient } from './server/packedClient';
import { serveCourse } from './server/packedCourses';
import express from 'express';
import crypto from 'crypto';
import { askAliTutor, askAliVisual, parseTutorRequest, takeTutorRequest } from './server/aliTutor';
import type { AuthenticatedRequest } from './server/apiAuth';
import { requireFirebaseAuth, requireFounder, requireTelegramWebhookSecret, createUserRateLimit } from './server/apiAuth';
import { registerTrustedMutations } from './server/trustedMutations';
import { registerClans } from './server/clans';
import { registerSchool } from './server/school';
import { registerI18n } from './server/i18n';
import { registerSquadChat, takeAiQuota } from './server/squadChat';
import { registerPayments } from './server/payments';
import { registerContentFactory } from './server/contentFactory/routes';
import { registerIeltsAi } from './server/ieltsAiService';
import { registerIeltsVoice } from './server/ieltsVoice';
import { registerTts } from './server/tts';
import { registerPaidContent } from './server/paidContent';
import { registerSat } from './server/sat';
import { registerPythonCourseAi } from './server/pythonCourseAi';
import { registerSquadOmni } from './server/squadOmni';
import { registerSquadRadio } from './server/squadRadio';
import { registerIeltsTranslate } from './server/ieltsTranslate';
import { registerFounderEventRoutes } from './server/founderEvent';
import { registerStCuratorRoutes } from './server/stCurator';
import { registerCachedReads } from './server/cachedReads';
import { registerEduLibrary } from './server/eduLibrary';
import { registerAiTeacher } from './server/aiTeacher';
import { registerEdtechCore } from './server/edtechCore';
import { blockPrivateArtifacts } from './server/privateArtifacts';
import path from 'path';
import dotenv from 'dotenv';
import { apiNotFound } from './server/apiNotFound';
import {
  hasApiKey,
  extractTextFromFile,
  detectExistingQuestions,
  generateFullStudyPackage,
  askAboutMaterial,
  evaluateFeynmanExplanation,
  getAiClient,
  generateContentSafe,
  evaluateTeacherQuestion,
  evaluateFriendAnswer,
  analyzeDebate,
  chatWithCuratorAli
} from './server/aiService';
import {
  parseSourceMaterialForUnt,
  generateAiOriginalQuestions
} from './server/mockUntAiService';
import {
  handleTelegramWebhook,
  sendDailyMissionsToAllUsers,
  notifyCoursePurchased,
  getAstanaDateString
} from './server/telegramBotService';

dotenv.config();

const app = express();
app.use('/courses', serveCourse);
const PORT = process.env.NODE_ENV !== 'production' && process.env.PORT === '8080'
  ? 3000 : Number(process.env.PORT || 3000);

// Authenticate before parsing large uploads or invoking resource-consuming handlers.
app.use('/api', (req, res, next) => {
  if (req.method === 'GET' && req.path === '/health') return next();
  if (req.method === 'GET' && (req.path === '/ielts/translate' || req.path === '/ielts/subtitles')) return next();
  if (req.method === 'GET' && (req.path === '/founder-event/state' || req.path === '/st-curator/santa-voice')) return next();
  if (req.method === 'POST' && (req.path === '/founder-event/contribute' || req.path === '/st-curator/turn' || req.path === '/st-curator/tts' || req.path === '/st-curator/live-token')) return next();
  if (process.env.NODE_ENV !== 'production' && req.header('x-dev-founder-preview') === '1' && (req.path === '/founder-event/launch' || req.path === '/founder-event/stop')) return next();
  // Authorized public official school textbooks (gov.kz) streamed safely by ID
  if (req.method === 'GET' && /^\/edu\/library\/pdf\/[a-z0-9-]{4,80}$/.test(req.path)) return next();
  if (req.method === 'GET' && (req.path === '/edtech/overview' || req.path === '/edtech/exam-config' || req.path === '/edtech/ai-gateway/status' || req.path === '/edtech/rag/search')) return next();
  if (req.method === 'POST' && (req.path === '/edtech/rag/query' || req.path === '/edtech/questions/validate')) return next();
  if (process.env.NODE_ENV !== 'production' && (req.path === '/edu/ai-teacher/quota' || req.path === '/edu/ai-teacher/ask')) return next();
  if (req.method === 'GET' && req.path === '/webrtc/ice-servers') return next();
  // Clan logos are public images; <img> cannot send a token.
  if (req.method === 'GET' && /^\/clans\/logo\/[A-Za-z0-9_-]{4,64}$/.test(req.path)) return next();
  if (req.method === 'POST' && req.path === '/telegram-webhook') return requireTelegramWebhookSecret(req, res, next);
  return requireFirebaseAuth(req, res, next);
});
app.use(['/api/send-daily-missions', '/api/telegram-notify-purchase', '/api/question-bank', '/api/mock-unt', '/api/content-factory', '/api/edu/ai-teacher/admin-metrics'], requireFounder);
app.use(['/api/ai', '/api/question-bank', '/api/mock-unt'], createUserRateLimit(20));
// Daily ceiling per account across every AI route, so one script cannot drain the Gemini quota.
app.use('/api/ai', createUserRateLimit(400, 24 * 60 * 60 * 1000));
app.use('/api/groups/join', createUserRateLimit(10));
const clanLimit = createUserRateLimit(60);
// Logo images are cached GETs (a list shows many); every other clan route is limited.
app.use('/api/clans', (req, res, next) => (req.method === 'GET' && req.path.startsWith('/logo/') ? next() : clanLimit(req, res, next)));
// XP, Flow, story and payment writes: generous for people, too slow for a script.
app.use(['/api/learning', '/api/flow', '/api/story'], createUserRateLimit(90));
app.use('/api/payments', createUserRateLimit(15));
app.use('/api/school', createUserRateLimit(30));
// Course voice: cached phrases are cheap, new ones cost; generous per minute, capped per day.
app.use('/api/tts', createUserRateLimit(150));
app.use('/api/tts', createUserRateLimit(3000, 24 * 60 * 60 * 1000));
// Paid lessons are fetched one at a time; this is plenty for a person, slow for a scraper.
app.use('/api/content', createUserRateLimit(60));

// High payload limits only where PDF / image / material uploads arrive; everything else stays small.
const bigBodyRoutes = ['/api/ai', '/api/question-bank', '/api/mock-unt', '/api/content-factory', '/api/edtech/admin/import-textbook'];
app.use(bigBodyRoutes, express.json({ limit: '50mb' }));
app.use(bigBodyRoutes, express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

registerTrustedMutations(app);
registerClans(app);
registerSchool(app);
registerSquadChat(app);
registerI18n(app);
registerPayments(app);
registerContentFactory(app);
registerIeltsAi(app);
registerIeltsVoice(app);
registerTts(app);
registerPaidContent(app);
registerSat(app);
registerPythonCourseAi(app);
registerSquadOmni(app);
registerSquadRadio(app);
registerIeltsTranslate(app);
registerFounderEventRoutes(app);
registerStCuratorRoutes(app);
registerCachedReads(app);
registerEduLibrary(app);
registerAiTeacher(app);
registerEdtechCore(app);

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// WebRTC ICE & Temporary TURN Credentials (RFC 5766 / REST API)
app.get('/api/webrtc/ice-servers', (req, res) => {
  const stunUrl = process.env.STUN_SERVER_URL || process.env.VITE_STUN_SERVER_URL || 'stun:stun.l.google.com:19302';
  const turnServerUrl = process.env.TURN_SERVER_URL;
  const turnSharedSecret = process.env.TURN_SHARED_SECRET;
  const turnUsername = process.env.TURN_USERNAME;
  const turnCredential = process.env.TURN_CREDENTIAL;

  const defaultIceServers = [
    { urls: [stunUrl, 'stun:stun1.l.google.com:19302'] }
  ];

  // Hosted TURN services hand out a fixed username and password instead of a shared secret.
  if (turnServerUrl && turnUsername && turnCredential) {
    return res.json({
      mode: 'turn-enabled',
      iceServers: [
        ...defaultIceServers,
        { urls: turnServerUrl.split(',').map((u) => u.trim()), username: turnUsername, credential: turnCredential }
      ]
    });
  }

  if (!turnServerUrl || !turnSharedSecret) {
    // Development fallback: STUN-only mode with development warning
    return res.json({
      mode: 'stun-only',
      iceServers: defaultIceServers,
      warning:
        '[WebRTC DEV WARNING] TURN server is not configured in environment (TURN_SERVER_URL / TURN_SHARED_SECRET missing). Operating in STUN-only mode. Direct peer-to-peer connections will work on standard Wi-Fi/networks, but symmetric NAT/strict mobile firewalls require temporary TURN credentials in production.'
    });
  }

  try {
    const ttl = 3600 * 12; // 12 hours
    const expiryTimestamp = Math.floor(Date.now() / 1000) + ttl;
    const userId = `u_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const username = `${expiryTimestamp}:${userId}`;
    const hmac = crypto.createHmac('sha1', turnSharedSecret);
    hmac.update(username);
    const credential = hmac.digest('base64');

    const urls = turnServerUrl.split(',').map((u) => u.trim());
    const iceServers = [
      ...defaultIceServers,
      {
        urls,
        username,
        credential
      }
    ];

    return res.json({
      mode: 'turn-enabled',
      iceServers,
      ttl
    });
  } catch (err: any) {
    return res.json({
      mode: 'stun-only',
      iceServers: defaultIceServers,
      warning: `[WebRTC DEV WARNING] Failed to generate TURN credentials: ${err.message}. Using STUN-only mode.`
    });
  }
});

// YouTube Public oEmbed metadata endpoint
app.get('/api/youtube-metadata', async (req, res) => {
  try {
    const rawUrl = req.query.url as string;
    if (!rawUrl) {
      return res.status(400).json({ error: 'YouTube сілтемесі берілмеген' });
    }

    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const response = await fetch(oembedUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    });
    clearTimeout(timeout);

    if (response.ok) {
      const data: any = await response.json();
      return res.json({
        success: true,
        title: data.title || '',
        authorName: data.author_name || '',
        thumbnailUrl: data.thumbnail_url || ''
      });
    }

    return res.json({
      success: false,
      title: '',
      thumbnailUrl: ''
    });
  } catch (error: any) {
    return res.json({
      success: false,
      title: '',
      thumbnailUrl: '',
      message: error?.message
    });
  }
});

// 2. AI Status check
app.get('/api/ai/status', (req, res) => {
  const available = hasApiKey();
  res.json({
    hasKey: available,
    message: available
      ? 'Gemini AI қызметі дайын'
      : 'AI функцияларын пайдалану үшін Gemini API key қажет.'
  });
});

// 3. Extract text from uploaded document (PDF, TXT, DOCX, Image)
app.post('/api/ai/extract-text', async (req, res) => {
  try {
    const { base64, fileName, mimeType } = req.body;
    if (!base64 || !fileName) {
      return res.status(400).json({ error: 'Файл деректері толық емес.' });
    }

    const text = await extractTextFromFile(base64, fileName, mimeType || '');
    res.json({ text, length: text.length });
  } catch (error: any) {
    console.error('Extract text error:', error);
    res.status(500).json({
      error: error.message || 'Файлды оқу барысында қате орын алды.'
    });
  }
});

// 4. Detect existing questions in uploaded text
app.post('/api/ai/detect-questions', async (req, res) => {
  try {
    if (!hasApiKey()) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const { text, subjectId, sourceMaterialId, sourceFileName } = req.body;
    if (!text || text.length < 30) {
      return res.status(400).json({ error: 'Мәтін тым қысқа.' });
    }

    const questions = await detectExistingQuestions(
      text,
      subjectId || 'history',
      sourceMaterialId || `mat-${Date.now()}`,
      sourceFileName || 'құжат'
    );

    res.json({ questions, count: questions.length });
  } catch (error: any) {
    console.error('Detect questions error:', error);
    res.status(500).json({
      error: error.message || 'Сұрақтарды тану барысында қате орын алды.'
    });
  }
});

// 5. AI Material Engine: Process material into complete study package
app.post('/api/ai/process-material', async (req, res) => {
  try {
    if (!hasApiKey()) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const { text, subjectId, topic, questionCount, sourceMaterialId, sourceFileName } = req.body;

    if (!text || text.length < 50) {
      return res.status(400).json({
        error: 'Материалдың мәтіні оқу пакетін жасау үшін тым қысқа (кемінде 50 таңба қажет).'
      });
    }

    // Free plan: 1 generation a day; Pro: 15 (server-enforced).
    const uid = (req as AuthenticatedRequest).firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    const quota = await takeAiQuota(uid, 'material', 1, 15);
    if (!quota.ok) {
      return res.status(429).json({
        error: quota.plan === 'pro'
          ? 'Бүгінгі 15 генерация таусылды. Ертең қайта жаса.'
          : 'Тегін тарифте күніне 1 генерация. Pro-да күніне 15 генерация.',
        limitReached: true, plan: quota.plan,
      });
    }

    const count = [10, 20, 30, 50].includes(Number(questionCount)) ? Number(questionCount) : 10;

    const studyPackage = await generateFullStudyPackage({
      text,
      subjectId: subjectId || 'history',
      topic: topic || 'Жаңа оқу материалы',
      questionCount: count,
      sourceMaterialId: sourceMaterialId || `mat-${Date.now()}`,
      sourceFileName: sourceFileName || 'материал.txt'
    });

    res.json({ studyPackage });
  } catch (error: any) {
    console.error('Process material error:', error);
    res.status(500).json({
      error: error.message || 'Оқу курсын генерациялау барысында қате орын алды.'
    });
  }
});

// 6. Ask about material (Context-grounded QA)
app.post('/api/ai/chat-material', async (req, res) => {
  try {
    if (!hasApiKey()) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const { materialTitle, materialContent, question, chatHistory } = req.body;
    if (!materialContent || !question) {
      return res.status(400).json({ error: 'Сұрақ пен материал мазмұны қажет.' });
    }

    const answer = await askAboutMaterial({
      materialTitle: materialTitle || 'Оқу материалы',
      materialContent,
      question,
      chatHistory
    });

    res.json({ answer });
  } catch (error: any) {
    console.error('Chat material error:', error);
    res.status(500).json({
      error: error.message || 'Сұраққа жауап беруде қате орын алды.'
    });
  }
});

// 7. Feynman explanation evaluation
app.post('/api/ai/evaluate-feynman', async (req, res) => {
  try {
    if (!hasApiKey()) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const { topic, materialSnippet, userExplanation } = req.body;
    if (!userExplanation || userExplanation.length < 10) {
      return res.status(400).json({ error: 'Түсіндірме мәтіні тым қысқа.' });
    }

    const evaluation = await evaluateFeynmanExplanation({
      topic: topic || 'Тақырып',
      materialSnippet: materialSnippet || '',
      userExplanation
    });

    res.json(evaluation);
  } catch (error: any) {
    console.error('Feynman evaluation error:', error);
    res.status(500).json({
      error: error.message || 'Фейнман талдауын жасауда қате орын алды.'
    });
  }
});

// 8. Regenerate single question
app.post('/api/ai/regenerate-question', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const { topic, subjectId, difficulty, sourceSnippet } = req.body;

    const prompt = `Тақырып: "${topic}".
Пән: ${subjectId === 'history' ? 'Қазақстан тарихы' : 'Математикалық сауаттылық'}.
Күрделілік: ${difficulty || 'medium'}.
Түпнұсқа дереккөз үзіндісі:
"""
${(sourceSnippet || '').slice(0, 3000)}
"""

Осы дереккөз негізінде жаңа 1 ҰБТ сұрағын (4 нұсқа: A, B, C, D, нақты дұрыс жауап және толық қазақша түсіндірмесі) құрастырыңыз.
JSON форматында қайтарыңыз:
{
  "question": "...",
  "optionA": "...",
  "optionB": "...",
  "optionC": "...",
  "optionD": "...",
  "correctAnswerId": "A|B|C|D",
  "explanation": "..."
}`;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    const newQ = {
      id: `ai-regen-${Date.now()}`,
      subjectId: subjectId || 'history',
      topic: topic || 'Тақырып',
      difficulty: difficulty || 'medium',
      question: parsed.question,
      options: [
        { id: 'A', text: parsed.optionA },
        { id: 'B', text: parsed.optionB },
        { id: 'C', text: parsed.optionC },
        { id: 'D', text: parsed.optionD }
      ],
      correctAnswerId: parsed.correctAnswerId || 'A',
      explanation: parsed.explanation || 'Түпнұсқа материал бойынша.',
      xpReward: difficulty === 'hard' ? 30 : difficulty === 'medium' ? 20 : 15,
      isPublicToGroup: false
    };

    res.json({ question: newQ });
  } catch (error: any) {
    console.error('Regenerate question error:', error);
    res.status(500).json({
      error: error.message || 'Сұрақты қайта генерациялауда қате шықты.'
    });
  }
});

// 8.5. Question Bank AI Generator endpoint
app.post('/api/question-bank/generate-ai', async (req, res) => {
  try {
    if (!hasApiKey()) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const { subjectId, sectionId, topicId, topicName, count, difficulty } = req.body;
    const requestedCount = Math.min(Math.max(Number(count) || 10, 1), 30);

    const isMath = subjectId === 'math_literacy' || subjectId === 'math';
    const subjName = isMath ? 'Математикалық сауаттылық' : 'Қазақстан тарихы';

    const prompt = `Сіз — Қазақстан Ұлттық Бірыңғай Тестілеуінің (ҰБТ) кәсіби тест құрастырушы сарапшысысыз.
ҰБТ стандартына толық сай келетін ${requestedCount} ТЫҢ, ЖАҢА, АВТОРЛЫҚ сұрақ құрастырыңыз.

Пән: ${subjName}
Тақырып: ${topicName || topicId}
Күрделілік: ${difficulty || 'аралас (easy/medium/hard)'}

${
  isMath
    ? `МАТЕМАТИКАЛЫҚ САУАТТЫЛЫҚ ТАЛАПТАРЫ:
1. Әр есептің шешімін, формуласын және сандық есептеуін ДӘЛ және ТӘУЕЛСІЗ ТЕКСЕРІП шығыңыз! Қате есептеулерге жол берілмейді.
2. Сандарды ғана ауыстыра салмай, шынайы өмірлік логиканы қолданыңыз (бағалар, жеңілдіктер, жылдамдық, уақыт, арақашықтық, диаграммалар, кестелер, жиындар, геометриялық фигуралар).
3. Нақты 1 ғана дұрыс жауап болуы тиіс. Қалған 3 нұсқа — типтік қателерден туындайтын логикалық дистракторлар.
4. "explanation" өрісінде: қадамдық толық шешу жолы жазылсын.`
    : `ҚАЗАҚСТАН ТАРИХЫ ТАЛАПТАРЫ:
1. Ешқандай тарихи оқиғаларды, даталарды, тұлғаларды ойдан шығармаңыз! Ресми ҰБТ мектеп оқулықтарына сүйеніңіз.
2. 4 нақты жауап нұсқасы (A, B, C, D) және тек 1 дұрыс жауап.
3. Түсіндірмеде (explanation): неге осы жауап дұрыс екенін және тарихи фактіні толық ашып жазыңыз.`
}

Барлық сұрақтар 100% САУАТТЫ ҚАЗАҚ ТІЛІНДЕ болуы шарт.

Жауапты ТЕК келесі JSON форматында қайтарыңыз:
{
  "questions": [
    {
      "questionText": "Сұрақтың мәтіні",
      "options": [
        { "id": "A", "text": "Нұсқа A" },
        { "id": "B", "text": "Нұсқа B" },
        { "id": "C", "text": "Нұсқа C" },
        { "id": "D", "text": "Нұсқа D" }
      ],
      "correctAnswer": "A",
      "explanation": "Толық түсіндірме және шешу жолы",
      "difficulty": "easy"
    }
  ]
}`;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const rawJson = response.text?.trim() || '{}';
    let parsed: any = { questions: [] };
    try {
      parsed = JSON.parse(rawJson);
    } catch (e) {
      console.error('Error parsing AI generated questions JSON:', e);
    }

    const cleanQuestions = (parsed.questions || []).map((q: any, idx: number) => ({
      id: `qb_ai_${topicId}_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
      subjectId: isMath ? 'math_literacy' : 'history',
      sectionId: sectionId || 'general',
      topicId,
      topicName: topicName || 'Жалпы тақырып',
      questionText: q.questionText || 'Сұрақ мәтіні',
      options: (q.options || []).map((opt: any, optIdx: number) => ({
        id: (['A', 'B', 'C', 'D'][optIdx] || 'A') as 'A' | 'B' | 'C' | 'D',
        text: opt.text || String(opt)
      })),
      correctAnswer: (['A', 'B', 'C', 'D'].includes(q.correctAnswer) ? q.correctAnswer : 'A') as 'A' | 'B' | 'C' | 'D',
      explanation: q.explanation || 'ҰБТ стандартына сәйкес дайындалған сұрақ.',
      difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : (difficulty === 'mixed' ? 'medium' : difficulty || 'medium'),
      sourceType: 'ai_generated',
      status: 'needs_review',
      createdAt: new Date().toISOString(),
      usageCount: 0
    }));

    res.json({ questions: cleanQuestions, count: cleanQuestions.length });
  } catch (error: any) {
    console.error('Question Bank AI generate error:', error);
    res.status(500).json({
      error: error.message || 'Сұрақтарды генерациялау барысында қате орын алды.'
    });
  }
});

// 9. Evaluate Teacher Questions (You Are The Teacher mode)
app.post('/api/ai/evaluate-teacher-question', async (req, res) => {
  try {
    const { topic, questionText, options, correctAnswerId, explanation } = req.body;
    if (!topic || !questionText || !options) {
      return res.status(400).json({ error: 'Тақырып пен сұрақ толық толтырылуы тиіс.' });
    }

    const result = await evaluateTeacherQuestion({
      topic,
      questionText,
      options,
      correctAnswerId: correctAnswerId || 'A',
      explanation: explanation || ''
    });

    res.json(result);
  } catch (error: any) {
    console.error('evaluate-teacher-question error:', error);
    res.status(500).json({
      error: error.message || 'Сұрақты бағалауда қате шықты.'
    });
  }
});

// 10. Evaluate Friend Answer (Question of the day / direct question)
app.post('/api/ai/evaluate-friend-answer', async (req, res) => {
  try {
    const { questionText, answerText, topic, materialSnippet } = req.body;
    if (!questionText || !answerText) {
      return res.status(400).json({ error: 'Сұрақ пен оқушы жауабы берілуі керек.' });
    }

    const result = await evaluateFriendAnswer({
      questionText,
      answerText,
      topic,
      materialSnippet
    });

    res.json(result);
  } catch (error: any) {
    console.error('evaluate-friend-answer error:', error);
    res.status(500).json({
      error: error.message || 'Жауапты бағалауда қате шықты.'
    });
  }
});

// 11. Analyze Debate (Friend Debate mode)
app.post('/api/ai/analyze-debate', async (req, res) => {
  try {
    const { topic, positionA, positionB, transcript } = req.body;
    if (!topic || !transcript) {
      return res.status(400).json({ error: 'Тақырып пен пікірталас транскрипті қажет.' });
    }

    const result = await analyzeDebate({
      topic,
      positionA: positionA || 'Позиция А',
      positionB: positionB || 'Позиция Б',
      transcript
    });

    res.json(result);
  } catch (error: any) {
    console.error('analyze-debate error:', error);
    res.status(500).json({
      error: error.message || 'Пікірталасты талдауда қате шықты.'
    });
  }
});

// 12. Generate Smart Question from Material
app.post('/api/ai/generate-smart-question', async (req, res) => {
  try {
    const { sourceMaterialSnippet, topic, subjectId, difficulty } = req.body;
    if (!sourceMaterialSnippet) {
      return res.status(400).json({ error: 'Дереккөз материал мәтіні қажет.' });
    }

    const prompt = `Сіз ҰБТ сарапшысысыз. Төмендегі түпнұсқа оқу материалынан ҒАНА 1 нақты тесттік сұрақ құрастырыңыз.
Материалда ЖОҚ ақпараттан ешқашан сұрақ ойлап таппаңыз.
Пән: ${subjectId === 'history' ? 'Қазақстан тарихы' : 'Математикалық сауаттылық'}.
Тақырып: "${topic || 'Материал бойынша'}".
Күрделілік: ${difficulty || 'medium'}.

Материал:
"""
${sourceMaterialSnippet.slice(0, 4000)}
"""

JSON форматында қайтарыңыз:
{
  "question": "...",
  "optionA": "...",
  "optionB": "...",
  "optionC": "...",
  "optionD": "...",
  "correctAnswerId": "A|B|C|D",
  "explanation": "...",
  "needsReview": boolean
}`;

    const response = await generateContentSafe({
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    const newQ = {
      id: `smart-q-${Date.now()}`,
      subjectId: subjectId || 'history',
      topic: topic || 'Материал бойынша сұрақ',
      difficulty: difficulty || 'medium',
      question: parsed.question,
      options: [
        { id: 'A', text: parsed.optionA },
        { id: 'B', text: parsed.optionB },
        { id: 'C', text: parsed.optionC },
        { id: 'D', text: parsed.optionD }
      ],
      correctAnswerId: parsed.correctAnswerId || 'A',
      explanation: parsed.explanation || 'Түпнұсқа материал мәтінінен алынған.',
      xpReward: difficulty === 'hard' ? 30 : difficulty === 'medium' ? 20 : 15,
      needsReview: !!parsed.needsReview
    };

    res.json({ question: newQ });
  } catch (error: any) {
    console.error('generate-smart-question error:', error);
    res.status(500).json({
      error: error.message || 'Сұрақ құрастыруда қате шықты.'
    });
  }
});

// 13. Interactive Live AI Curator: "Куратор Али"
// Али AI: explains one quiz question, for signed-in students only.
app.post('/api/ai/tutor', async (req: AuthenticatedRequest, res) => {
  const request = parseTutorRequest(req.body);
  if (!request) return res.status(400).json({ error: 'Сұрақ толық жіберілмеді.' });
  if (!hasApiKey()) return res.status(503).json({ error: 'Али AI уақытша қолжетімсіз.' });
  if (!takeTutorRequest(req.firebaseUser?.uid ?? '')) {
    return res.status(429).json({ error: 'Бүгінгі лимит бітті. Ертең қайта кел!' });
  }
  try {
    if (request.mode === 'visual') {
      const visual = await askAliVisual(request);
      if (visual) return res.json({ visual });
    }
    const message = await askAliTutor(request);
    if (!message) return res.status(502).json({ error: 'Али AI жауап бере алмады. Қайта көр.' });
    res.json({ message });
  } catch (error) {
    console.error('tutor error:', error);
    res.status(502).json({ error: 'Али AI жауап бере алмады. Қайта көр.' });
  }
});

app.post('/api/ai/curator-chat', async (req, res) => {
  try {
    const { userMessage, userContext, chatHistory } = req.body;
    const response = await chatWithCuratorAli({
      userMessage,
      userContext,
      chatHistory
    });
    res.json(response);
  } catch (error: any) {
    console.error('curator-chat error:', error);
    res.status(500).json({
      message: 'Бауырым, байланыс сәл нашарлап кетті, бірақ мен қасыңдамын! Тоқтамаймыз! 🔥',
      emotion: 'motivation',
      animation: 'wave',
      actions: ['show_xp']
    });
  }
});

// 14. Mock UNT: Parse source material and extract questions
app.post('/api/mock-unt/parse-source', async (req, res) => {
  try {
    if (!hasApiKey()) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const {
      fileBase64,
      fileName,
      fileMime,
      rawText,
      subjectId,
      subjectName,
      topicName,
      sourceType,
      yearOrVersion
    } = req.body;

    const result = await parseSourceMaterialForUnt({
      fileBase64,
      fileName,
      fileMime,
      rawText,
      subjectId: subjectId || 'history',
      subjectName: subjectName || 'Қазақстан тарихы',
      topicName,
      sourceType,
      yearOrVersion
    });

    res.json(result);
  } catch (error: any) {
    console.error('mock-unt parse-source error:', error);
    res.status(500).json({
      error: error.message || 'Материалды талдауда қате орын алды.'
    });
  }
});

// 15. Mock UNT: Generate original questions in bulk
app.post('/api/mock-unt/generate-questions', async (req, res) => {
  try {
    if (!hasApiKey()) {
      return res.status(400).json({
        error: 'AI функцияларын пайдалану үшін Gemini API key қажет.'
      });
    }

    const { subjectId, subjectName, topicName, count, difficulty, materialContext } = req.body;

    const questions = await generateAiOriginalQuestions({
      subjectId: subjectId || 'history',
      subjectName: subjectName || 'Қазақстан тарихы',
      topicName,
      count: Number(count) || 10,
      difficulty,
      materialContext
    });

    res.json({ questions });
  } catch (error: any) {
    console.error('mock-unt generate-questions error:', error);
    res.status(500).json({
      error: error.message || 'Сұрақтарды генерациялауда қате орын алды.'
    });
  }
});

// ==========================================
// 16. TELEGRAM INTEGRATION ENDPOINTS
// ==========================================

// Webhook receiver (only webhook, no long polling)
app.post('/api/telegram-webhook', async (req, res) => {
  try {
    // Immediately return 200 to Telegram
    res.json({ ok: true });
    // Process update asynchronously
    await handleTelegramWebhook(req.body);
  } catch (error: any) {
    console.error('[TelegramWebhook] Processing error:', error);
  }
});

// Endpoint to trigger daily missions (can be triggered by cron-job.org or manual test)
app.post('/api/send-daily-missions', async (req, res) => {
  try {
    const result = await sendDailyMissionsToAllUsers();
    res.json({ success: true, timestamp: new Date().toISOString(), result });
  } catch (error: any) {
    console.error('send-daily-missions error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Trigger Telegram notification when Ali course access is unlocked
app.post('/api/telegram-notify-purchase', async (req, res) => {
  try {
    const { telegramId, userName } = req.body;
    if (!telegramId) {
      return res.status(400).json({ error: 'telegramId қажет' });
    }
    const notified = await notifyCoursePurchased(telegramId, userName);
    res.json({ success: true, notified });
  } catch (error: any) {
    console.error('telegram-notify-purchase error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Vite & Static Serving
async function start() {
  app.use('/api', apiNotFound);
  app.use(blockPrivateArtifacts);
  if (process.env.NODE_ENV !== 'production') {
    // Loaded only in development, so production does not need vite installed.
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(packedClient);
    app.use(express.static(distPath));
    // Files from public/ are not copied into dist (see vite.config.ts), so serve them from public/.
    app.use(express.static(path.join(process.cwd(), 'public')));
    app.get('*', (req, res) => {
      // Only "/" (served by express.static above) is a public page; app deep links
      // need sign-in or show personal data, so search engines must not index them.
      res.setHeader('X-Robots-Tag', 'noindex');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ҰБТ SQUAD Server running on http://0.0.0.0:${PORT}`);

    // Daily 08:00 Astana time background runner (UTC+5 -> 03:00 UTC)
    let lastSentDate = '';
    setInterval(async () => {
      const now = new Date();
      const utcHours = now.getUTCHours();
      const utcMinutes = now.getUTCMinutes();
      const todayStr = getAstanaDateString();

      // 03:00 UTC is exactly 08:00 AM Astana time
      if (utcHours === 3 && utcMinutes === 0 && lastSentDate !== todayStr) {
        lastSentDate = todayStr;
        console.log(`[TelegramBot] Automatically triggering 08:00 AM Astana daily missions for ${todayStr}`);
        try {
          await sendDailyMissionsToAllUsers();
        } catch (err: any) {
          console.error('[TelegramBot] Scheduled daily mission error:', err.message);
        }
      }
    }, 60000);
  });
}

start();
// source of truth: main (squad-omni-1.0)
