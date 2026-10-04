import crypto from 'crypto';
import type { DocumentReference } from 'firebase-admin/firestore';
import { removeUndefined } from '../src/utils/firestorePayload';
import { serverDb } from './firebaseServer';
import { INITIAL_QUESTION_BANK } from '../src/data/mockUnt/initialQuestionBank';
import { generateContentSafe, hasApiKey } from './aiService';

// Preserve existing bot operations while using the authenticated server SDK.
const doc = (_db: unknown, ...segments: string[]) => serverDb.doc(segments.join('/'));
const collection = (_db: unknown, name: string) => serverDb.collection(name);
const getDoc = (ref: DocumentReference) => ref.get();
const getDocs = (ref: FirebaseFirestore.Query) => ref.get();
const setDoc = (ref: DocumentReference, data: any, options?: FirebaseFirestore.SetOptions) => options ? ref.set(removeUndefined(data), options) : ref.set(removeUndefined(data));
const updateDoc = (ref: DocumentReference, data: any) => ref.update(removeUndefined(data));

// Fallback public app URL if APP_URL is not set
const DEFAULT_APP_URL = 'https://ais-pre-7m64d637vuvc53wzx36ldh-443436881249.asia-southeast1.run.app';

export function getBotToken(): string {
  return process.env.TELEGRAM_BOT_TOKEN || '';
}

export function getAppUrl(): string {
  const url = process.env.APP_URL || DEFAULT_APP_URL;
  return url.replace(/\/+$/, '');
}

/**
 * Make an HTTP call to the Telegram Bot API
 */
export async function callTelegram(method: string, payload: any): Promise<any> {
  const token = getBotToken();
  if (!token) {
    console.warn(`[TelegramBot] Cannot call ${method}: TELEGRAM_BOT_TOKEN is not configured.`);
    return { ok: false, description: 'TELEGRAM_BOT_TOKEN is not configured' };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!data.ok) {
      console.warn(`[TelegramBot] ${method} returned error:`, data.description);
    }
    return data;
  } catch (error: any) {
    console.error(`[TelegramBot] Network error calling ${method}:`, error.message);
    return { ok: false, description: error.message };
  }
}

/**
 * Set the chat menu button to launch the Mini App
 */
export async function setChatMenuButton(chatId?: number | string): Promise<void> {
  const appUrl = getAppUrl();
  const payload: any = {
    menu_button: {
      type: 'web_app',
      text: 'ҰБТ SQUAD',
      web_app: { url: appUrl }
    }
  };
  if (chatId) {
    payload.chat_id = chatId;
  }
  await callTelegram('setChatMenuButton', payload);
}

/**
 * Verify Telegram Mini App initData HMAC-SHA256 signature
 */
export function verifyTelegramWebAppData(initData: string): {
  isValid: boolean;
  user: any | null;
  error?: string;
} {
  const token = getBotToken();
  if (!token) {
    return { isValid: false, user: null, error: 'TELEGRAM_BOT_TOKEN secret not configured' };
  }

  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) {
      return { isValid: false, user: null, error: 'Missing hash parameter in initData' };
    }

    params.delete('hash');

    // Sort parameters alphabetically
    const keys = Array.from(params.keys()).sort();
    const dataCheckArr: string[] = [];
    for (const key of keys) {
      dataCheckArr.push(`${key}=${params.get(key)}`);
    }
    const dataCheckString = dataCheckArr.join('\n');

    // HMAC-SHA256 calculation
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    if (calculatedHash !== hash) {
      return { isValid: false, user: null, error: 'Invalid HMAC signature' };
    }

    const rawUser = params.get('user');
    const user = rawUser ? JSON.parse(rawUser) : null;

    return { isValid: true, user };
  } catch (err: any) {
    return { isValid: false, user: null, error: err.message };
  }
}

/**
 * Deterministically generate virtual auth credentials for a Telegram user
 */
export function getTelegramVirtualCredentials(telegramId: number | string) {
  const token = getBotToken();
  const idStr = String(telegramId);
  const email = `tg_${idStr}@ubtsquad.kz`;
  const authPassword = crypto
    .createHmac('sha256', token || 'fallback_secret')
    .update(`tg_user_auth_${idStr}`)
    .digest('hex');
  return { email, authPassword };
}

/**
 * Get current date string in Kazakhstan (Astana UTC+5)
 */
export function getAstanaDateString(): string {
  const now = new Date();
  // UTC+5 for Astana
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const astanaTime = new Date(utc + 5 * 3600000);
  return astanaTime.toISOString().split('T')[0];
}

/**
 * Fast in-memory stores for poll tracking and group state
 */
interface QuizPollState {
  pollId: string;
  chatId: number | string;
  userId?: number | string;
  questionIndex: number;
  dateStr: string;
  isGroup: boolean;
  groupId?: string;
  correctOptionIndex: number;
  explanation: string;
  questionId: string;
}

const activePolls = new Map<string, QuizPollState>();
const userDailyProgress = new Map<
  string,
  {
    dateStr: string;
    currentIndex: number;
    correctCount: number;
    chatId: number | string;
  }
>();

/**
 * Deterministically get or create 5 daily questions for a given date
 */
export async function getOrCreateDailyMission(dateStr = getAstanaDateString()): Promise<any[]> {
  try {
    const docRef = doc(serverDb, 'dailyMissions', dateStr);
    const snap = await getDoc(docRef);
    if (snap.exists) {
      const data = snap.data()!;
      if (Array.isArray(data.questions) && data.questions.length >= 5) {
        return data.questions;
      }
    }
  } catch (e) {
    console.warn('[TelegramBot] Firestore read dailyMissions failed, falling back to local pool:', e);
  }

  // Filter available valid questions
  const validBank = INITIAL_QUESTION_BANK.filter(
    (q) => q.questionText && q.options && q.options.length >= 4 && q.correctAnswer
  );

  // Hash date to get deterministic questions
  let hashNum = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hashNum = (hashNum * 31 + dateStr.charCodeAt(i)) >>> 0;
  }

  const selectedQuestions: any[] = [];
  const totalAvailable = validBank.length;
  const usedIndices = new Set<number>();

  for (let step = 0; step < 5; step++) {
    let index = (hashNum + step * 7) % totalAvailable;
    while (usedIndices.has(index)) {
      index = (index + 1) % totalAvailable;
    }
    usedIndices.add(index);
    const q = validBank[index];
    selectedQuestions.push({
      id: q.id,
      subjectId: q.subjectId,
      subjectName: q.subjectId === 'history' ? 'Қазақстан тарихы' : 'Математикалық сауаттылық',
      topicName: q.topicName || 'ҰБТ пәні',
      questionText: q.questionText,
      options: q.options.slice(0, 4).map((o) => ({ id: o.id, text: o.text })),
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || 'Дұрыс жауап түпнұсқа оқулық бағдарламасына сай.'
    });
  }

  try {
    await setDoc(doc(serverDb, 'dailyMissions', dateStr), {
      date: dateStr,
      questions: selectedQuestions,
      createdAt: new Date().toISOString()
    });
  } catch (e) {
    console.warn('[TelegramBot] Firestore write dailyMissions note:', e);
  }

  return selectedQuestions;
}

/**
 * Send a single Telegram Quiz Poll
 */
export async function sendQuestionPoll(params: {
  chatId: number | string;
  userId?: number | string;
  question: any;
  questionIndex: number;
  dateStr: string;
  isGroup: boolean;
  groupId?: string;
}): Promise<string | null> {
  const { chatId, userId, question, questionIndex, dateStr, isGroup, groupId } = params;

  // Telegram limits: question <= 300 chars, option <= 100 chars, explanation <= 200 chars
  const rawQText = question.questionText || '';
  const prefix = `[${questionIndex + 1}/5] `;
  const maxQLen = 295 - prefix.length;
  const questionTitle = prefix + (rawQText.length > maxQLen ? rawQText.slice(0, maxQLen) + '...' : rawQText);

  const optionsArr: string[] = question.options.map((opt: any) => {
    const rawText = `${opt.id}) ${opt.text}`;
    return rawText.length > 95 ? rawText.slice(0, 92) + '...' : rawText;
  });

  // Calculate correct option index (0 for 'A', 1 for 'B', etc.)
  const letter = (question.correctAnswer || 'A').toUpperCase();
  const optionLetters = ['A', 'B', 'C', 'D'];
  let correctOptionIndex = optionLetters.indexOf(letter);
  if (correctOptionIndex === -1) correctOptionIndex = 0;

  // Format explanation for poll
  const rawExp = question.explanation || 'ҰБТ бағдарламасы бойынша түсіндірме.';
  const pollExplanation = rawExp.length > 195 ? rawExp.slice(0, 190) + '...' : rawExp;

  const result = await callTelegram('sendPoll', {
    chat_id: chatId,
    question: questionTitle,
    options: optionsArr,
    type: 'quiz',
    is_anonymous: false,
    correct_option_id: correctOptionIndex,
    explanation: pollExplanation,
    explanation_parse_mode: 'HTML'
  });

  if (result.ok && result.result?.poll?.id) {
    const pollId = result.result.poll.id;
    const state: QuizPollState = {
      pollId,
      chatId,
      userId,
      questionIndex,
      dateStr,
      isGroup,
      groupId,
      correctOptionIndex,
      explanation: rawExp,
      questionId: question.id
    };

    activePolls.set(pollId, state);

    // Save to Firestore for cross-restart resilience
    try {
      await setDoc(doc(serverDb, 'telegramQuizState', pollId), {
        ...state,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      // non-fatal
    }

    return pollId;
  }

  return null;
}

/**
 * Handle incoming Telegram webhook updates
 */
export async function handleTelegramWebhook(update: any): Promise<void> {
  if (!update) return;

  const appUrl = getAppUrl();

  // 1. User answered a poll
  if (update.poll_answer) {
    await handlePollAnswer(update.poll_answer);
    return;
  }

  const message = update.message || update.edited_message;
  if (!message) return;

  const chatId = message.chat?.id;
  const isGroup = message.chat?.type === 'group' || message.chat?.type === 'supergroup';
  const fromUser = message.from;
  const text = (message.text || '').trim();

  // Save/update user profile in telegramUsers
  if (fromUser && fromUser.id) {
    syncTelegramUserDoc(fromUser, chatId);
  }

  // Handle Photo message -> AI Solver
  if (message.photo && Array.isArray(message.photo) && message.photo.length > 0) {
    await handlePhotoAiSolver(chatId, message.photo, fromUser);
    return;
  }

  // Handle commands
  if (text.startsWith('/start')) {
    await handleStartCommand(chatId, fromUser, isGroup);
    return;
  }

  if (text.startsWith('/mission')) {
    await handleMissionCommand(chatId, isGroup, fromUser);
    return;
  }

  if (text.startsWith('/top')) {
    await handleTopCommand(chatId, message.chat?.title || 'Топ');
    return;
  }

  if (text.startsWith('/help')) {
    const helpText = `📚 <b>ҰБТ SQUAD ботының көмегі:</b>

• <b>/mission</b> — «Бүгінгі миссия» (күн сайын 5 ҰБТ сұрағы)
• <b>/top</b> — Топтағы бүгінгі және апталық рейтинг
• <b>Фото жіберу 📸</b> — Кез келген есептің немесе сұрақтың суретін жіберіңіз, AI қазақша толық шешімін береді!
• <b>ҰБТ SQUAD ашу</b> — Толық 140 сұрақтық сынақ, Алидың авторлық курсы, қателер банкі.`;

    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: helpText,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[{ text: '🚀 ҰБТ SQUAD қолданбасын ашу', web_app: { url: appUrl } }]]
      }
    });
    return;
  }
}

/**
 * Command: /start
 */
async function handleStartCommand(chatId: number | string, fromUser: any, isGroup: boolean): Promise<void> {
  const appUrl = getAppUrl();
  const firstName = fromUser?.first_name || 'Сайыскер';

  // Set chat menu button to the Mini App
  await setChatMenuButton(chatId);

  if (isGroup) {
    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: `👋 Сәлем, достар! Мен <b>ҰБТ SQUAD</b> көмекшісімін.\n\nБұл чатта бірге ҰБТ-ға дайындалып, күнделікті миссия орындай аласыздар!\n\n• <b>/mission</b> — Бүгінгі 5 сұрақты бастау\n• <b>/top</b> — Топтың рейтингін көру\n• ҰБТ есебінің суретін жіберсеңіз, AI қазақша талдап береді! 🎯`,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[{ text: '🚀 ҰБТ SQUAD тобын ашу', web_app: { url: appUrl } }]]
      }
    });
    return;
  }

  const welcomeText = `Сәлем, <b>${firstName}</b>! ҰБТ SQUAD ботына қош келдіңіз! 🎯

Мұнда сіз:
• Күн сайын ҰБТ-ның 5 сұрағынан тұратын <b>«Бүгінгі миссияны»</b> орындайсыз
• Стрик жинап, күнделікті дайындықты әдетке айналдырасыз 🔥
• Күрделі есептердің фотосын жіберіп, <b>AI көмегімен қазақша толық талдау</b> аласыз 🧠
• Достармен топта жарысып, рейтингте көш бастайсыз

Төмендегі түймені басып, толық интерактивті ҰБТ SQUAD қолданбасын ашыңыз! 👇`;

  await callTelegram('sendMessage', {
    chat_id: chatId,
    text: welcomeText,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🚀 ҰБТ SQUAD ашу', web_app: { url: appUrl } }],
        [{ text: '🎯 Бүгінгі миссияны осында бастау', callback_data: 'start_mission' }]
      ]
    }
  });

  // Prompt today's first question automatically if private chat
  const dateStr = getAstanaDateString();
  const questions = await getOrCreateDailyMission(dateStr);
  if (questions.length > 0) {
    userDailyProgress.set(String(fromUser.id), {
      dateStr,
      currentIndex: 0,
      correctCount: 0,
      chatId
    });
    await sendQuestionPoll({
      chatId,
      userId: fromUser.id,
      question: questions[0],
      questionIndex: 0,
      dateStr,
      isGroup: false
    });
  }
}

/**
 * Command: /mission
 */
async function handleMissionCommand(chatId: number | string, isGroup: boolean, fromUser: any): Promise<void> {
  const dateStr = getAstanaDateString();
  const questions = await getOrCreateDailyMission(dateStr);
  if (!questions || questions.length === 0) {
    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: '⚠️ Бүгінгі миссия әзірленуде. Сәлден соң қайта тексеріңіз.'
    });
    return;
  }

  const targetUserId = fromUser ? String(fromUser.id) : String(chatId);
  userDailyProgress.set(targetUserId, {
    dateStr,
    currentIndex: 0,
    correctCount: 0,
    chatId
  });

  await callTelegram('sendMessage', {
    chat_id: chatId,
    text: `🎯 <b>Бүгінгі ҰБТ миссиясы (${dateStr}) басталды!</b>\nБарлығы 5 сұрақ. Әр сұрақтың өз нұсқасын таңдаңыз 👇`,
    parse_mode: 'HTML'
  });

  await sendQuestionPoll({
    chatId,
    userId: fromUser?.id,
    question: questions[0],
    questionIndex: 0,
    dateStr,
    isGroup,
    groupId: isGroup ? String(chatId) : undefined
  });
}

/**
 * Command: /top
 */
async function handleTopCommand(chatId: number | string, groupTitle: string): Promise<void> {
  const dateStr = getAstanaDateString();
  const groupIdStr = String(chatId);

  let scoresList: Array<{ userName: string; score: number; date: string }> = [];

  try {
    const qRef = serverDb.collection('telegramGroupScores').where('groupId', '==', groupIdStr);
    const snap = await getDocs(qRef);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      scoresList.push({
        userName: d.userName || 'Оқушы',
        score: Number(d.score) || 0,
        date: d.date || ''
      });
    });
  } catch (e) {
    console.warn('[TelegramBot] Could not read telegramGroupScores:', e);
  }

  // Today's scores
  const todayScores: Record<string, number> = {};
  // Weekly scores
  const weekScores: Record<string, number> = {};

  for (const item of scoresList) {
    // Today
    if (item.date === dateStr) {
      todayScores[item.userName] = (todayScores[item.userName] || 0) + item.score;
    }
    // Week
    weekScores[item.userName] = (weekScores[item.userName] || 0) + item.score;
  }

  const sortedToday = Object.entries(todayScores).sort((a, b) => b[1] - a[1]);
  const sortedWeek = Object.entries(weekScores).sort((a, b) => b[1] - a[1]);

  let msg = `🏆 <b>«${groupTitle}» ТОП рейтингі</b>\n\n`;

  msg += `📅 <b>Бүгінгі көшбасшылар (${dateStr}):</b>\n`;
  if (sortedToday.length === 0) {
    msg += `<i>Бүгін әлі ешкім тест тапсырмады. /mission жазып, алғашқы болып балл жинаңыз!</i>\n\n`;
  } else {
    sortedToday.slice(0, 5).forEach(([name, sc], idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '•';
      msg += `${medal} <b>${name}</b> — ${sc} балл\n`;
    });
    msg += `\n`;
  }

  msg += `🔥 <b>Осы аптадағы ТОП:</b>\n`;
  if (sortedWeek.length === 0) {
    msg += `<i>Осы аптадағы сұрақтарды шешіп, бірінші орынға шығыңыз!</i>\n`;
  } else {
    sortedWeek.slice(0, 5).forEach(([name, sc], idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '•';
      msg += `${medal} <b>${name}</b> — ${sc} балл\n`;
    });
  }

  const appUrl = getAppUrl();
  await callTelegram('sendMessage', {
    chat_id: chatId,
    text: msg,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[{ text: '🚀 ҰБТ SQUAD ашу', web_app: { url: appUrl } }]]
    }
  });
}

/**
 * Handle poll answer update
 */
async function handlePollAnswer(answer: any): Promise<void> {
  const pollId = answer.poll_id;
  const user = answer.user;
  const selectedOptionIndex = Array.isArray(answer.option_ids) && answer.option_ids.length > 0 ? answer.option_ids[0] : -1;

  let state = activePolls.get(pollId);
  if (!state) {
    // Try to load from Firestore
    try {
      const snap = await getDoc(doc(serverDb, 'telegramQuizState', pollId));
      if (snap.exists) {
        state = snap.data() as QuizPollState;
      }
    } catch (e) {}
  }

  if (!state) return;

  const isCorrect = selectedOptionIndex === state.correctOptionIndex;
  const userIdStr = String(user.id);

  // If group quiz: record score in telegramGroupScores
  if (state.isGroup && state.groupId) {
    try {
      const scoreDocId = `${state.groupId}_${user.id}_${state.dateStr}_${state.questionIndex}`;
      await setDoc(doc(serverDb, 'telegramGroupScores', scoreDocId), {
        groupId: state.groupId,
        userId: user.id,
        userName: user.first_name || user.username || 'Оқушы',
        score: isCorrect ? 1 : 0,
        date: state.dateStr,
        questionIndex: state.questionIndex,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.warn('[TelegramBot] Could not record group score:', e);
    }
    return;
  }

  // Personal quiz progression: 1 by 1
  const dateStr = state.dateStr;
  const questions = await getOrCreateDailyMission(dateStr);

  let progress = userDailyProgress.get(userIdStr);
  if (!progress || progress.dateStr !== dateStr) {
    progress = {
      dateStr,
      currentIndex: state.questionIndex,
      correctCount: isCorrect ? 1 : 0,
      chatId: state.chatId
    };
  } else {
    if (isCorrect) progress.correctCount += 1;
    progress.currentIndex = state.questionIndex;
  }
  userDailyProgress.set(userIdStr, progress);

  const nextIndex = state.questionIndex + 1;

  if (nextIndex < 5 && nextIndex < questions.length) {
    // Send next question poll
    await sendQuestionPoll({
      chatId: state.chatId,
      userId: user.id,
      question: questions[nextIndex],
      questionIndex: nextIndex,
      dateStr,
      isGroup: false
    });
  } else {
    // Finished all 5 questions!
    const correctScore = progress.correctCount;
    const todayStr = getAstanaDateString();
    let newStreak = 1;

    try {
      const userRef = doc(serverDb, 'telegramUsers', userIdStr);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists) {
        const uData = userSnap.data()!;
        const prevStreak = Number(uData.streak) || 0;
        const lastDate = uData.lastActivityDate;

        if (lastDate === todayStr) {
          newStreak = Math.max(1, prevStreak);
        } else if (lastDate) {
          const diffDays = Math.round((new Date(todayStr).getTime() - new Date(lastDate).getTime()) / (1000 * 3600 * 24));
          if (diffDays === 1) {
            newStreak = prevStreak + 1;
          } else {
            newStreak = 1;
          }
        } else {
          newStreak = 1;
        }

        await updateDoc(userRef, {
          streak: newStreak,
          lastActivityDate: todayStr,
          lastMissionScore: correctScore,
          lastMissionCompletedAt: new Date().toISOString()
        });
      } else {
        await setDoc(userRef, {
          telegram_id: userIdStr,
          firstName: user.first_name || '',
          username: user.username || '',
          streak: 1,
          lastActivityDate: todayStr,
          lastMissionScore: correctScore,
          lastMissionCompletedAt: new Date().toISOString()
        });
      }
    } catch (e) {
      console.warn('[TelegramBot] Could not update user streak:', e);
    }

    const appUrl = getAppUrl();
    const summaryMsg = `🎉 <b>Бүгінгі миссия аяқталды!</b>

Бүгін: <b>${correctScore}/5</b> ✅
Стрик: <b>${newStreak} күн</b> 🔥

Жарайсың! Күн сайын 5 сұрақ шешу — ҰБТ-да 130+ балл жинаудың кепілі. Толық сынақтар үшін төмендегі түймені басыңыз! 👇`;

    await callTelegram('sendMessage', {
      chat_id: state.chatId,
      text: summaryMsg,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[{ text: '🚀 ҰБТ SQUAD ашу', web_app: { url: appUrl } }]]
      }
    });
  }
}

/**
 * Handle Photo message: Download image and solve with Gemini AI
 */
async function handlePhotoAiSolver(chatId: number | string, photos: any[], fromUser: any): Promise<void> {
  const token = getBotToken();
  const appUrl = getAppUrl();

  if (!hasApiKey()) {
    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: '⚠️ AI қызметі уақытша қолжетімсіз (Gemini API key орнатылмаған). ҰБТ SQUAD қолданбасына өтіңіз.',
      reply_markup: {
        inline_keyboard: [[{ text: '🚀 ҰБТ SQUAD ашу', web_app: { url: appUrl } }]]
      }
    });
    return;
  }

  await callTelegram('sendChatAction', {
    chat_id: chatId,
    action: 'typing'
  });

  const waitMsg = await callTelegram('sendMessage', {
    chat_id: chatId,
    text: '🔍 Фото алынды! ҰБТ AI сарапшысы тапсырманы талдауда... Сәл күтіңіз ⏳'
  });

  try {
    // Pick largest photo
    const bestPhoto = photos[photos.length - 1];
    const fileRes = await callTelegram('getFile', { file_id: bestPhoto.file_id });

    if (!fileRes.ok || !fileRes.result?.file_path) {
      throw new Error('Telegram серверінен сурет жүктелмеді');
    }

    const fileUrl = `https://api.telegram.org/file/bot${token}/${fileRes.result.file_path}`;
    const imgFetch = await fetch(fileUrl);
    const arrayBuffer = await imgFetch.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString('base64');

    const prompt = `Сіз ҰБТ (Ұлттық Бірыңғай Тестілеу) сарапшысысыз. Оқушы ҰБТ сұрағы/есебінің фотосын жіберді. Осы тапсырманы оқып, қазақ тілінде кезең-кезеңімен егжей-тегжейлі талдап, дұрыс шешімін беріңіз.

Міндетті құрылым (HTML тегтерімен көркемделген <b>, <i>, <code>):
📌 <b>Тапсырма шарты:</b>
(Сұрақтың мәтіні мен нұсқалары)

💡 <b>Дұрыс жауап және толық шешу жолы:</b>
(Қадам-қадаммен қалай шығарылатыны, неге дәл осы нұсқа дұрыс екендігі)

⚠️ <b>ҰБТ-да жиі кездесетін тұзақ немесе лайфхак:</b>
(Оқушылар осы тақырыпта қандай қателік жібереді)

Тіліңіз қазақ тілінде өте жатық, достық әрі жігерлендіретін болсын!`;

    const aiRes = await generateContentSafe({
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Data
              }
            }
          ]
        }
      ]
    });

    const aiText = aiRes.text || 'Тапсырманы талдау сәтті аяқталды.';

    // Delete wait message
    if (waitMsg?.result?.message_id) {
      await callTelegram('deleteMessage', {
        chat_id: chatId,
        message_id: waitMsg.result.message_id
      }).catch(() => {});
    }

    // Telegram message text limit is 4096 chars
    const cleanText = aiText.length > 4000 ? aiText.slice(0, 3950) + '...' : aiText;

    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: cleanText,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [{ text: '📱 ҰБТ SQUAD-та толық сынақ тапсыру', web_app: { url: appUrl } }]
        ]
      }
    });
  } catch (err: any) {
    console.error('[TelegramBot] Photo AI solver error:', err);
    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: `❌ Суретті талдау барысында қате шықты: ${err.message || 'Сәлден соң қайталап көріңіз.'}\n\nҰБТ SQUAD қолданбасын ашып, сұрақтар банкінен іздеп көріңіз 👇`,
      reply_markup: {
        inline_keyboard: [[{ text: '🚀 ҰБТ SQUAD ашу', web_app: { url: appUrl } }]]
      }
    });
  }
}

/**
 * Sync user profile to Firestore telegramUsers collection
 */
export async function syncTelegramUserDoc(fromUser: any, chatId?: number | string): Promise<void> {
  if (!fromUser?.id) return;
  const userIdStr = String(fromUser.id);
  const nowIso = new Date().toISOString();
  const todayStr = getAstanaDateString();

  try {
    const userRef = doc(serverDb, 'telegramUsers', userIdStr);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists) {
      await updateDoc(userRef, {
        firstName: fromUser.first_name || '',
        username: fromUser.username || '',
        chatId: chatId || fromUser.id,
        lastSeen: nowIso
      });
    } else {
      await setDoc(userRef, {
        telegram_id: userIdStr,
        chatId: chatId || fromUser.id,
        firstName: fromUser.first_name || '',
        username: fromUser.username || '',
        streak: 1,
        lastActivityDate: todayStr,
        createdAt: nowIso,
        lastSeen: nowIso
      });
    }
  } catch (e) {
    // Non-fatal
  }
}

/**
 * Dispatch daily missions to all registered Telegram users (08:00 AM)
 */
export async function sendDailyMissionsToAllUsers(): Promise<{
  totalSent: number;
  remindersSent: number;
  errors: number;
}> {
  const dateStr = getAstanaDateString();
  const questions = await getOrCreateDailyMission(dateStr);

  if (!questions || questions.length === 0) {
    return { totalSent: 0, remindersSent: 0, errors: 1 };
  }

  let totalSent = 0;
  let remindersSent = 0;
  let errors = 0;

  try {
    const snap = await getDocs(collection(serverDb, 'telegramUsers'));
    const users: any[] = [];
    snap.forEach((d) => users.push(d.data()));

    const todayMs = new Date(dateStr).getTime();

    for (const u of users) {
      const chatId = u.chatId || u.telegram_id;
      if (!chatId) continue;

      try {
        const lastDate = u.lastActivityDate;
        let inactiveDays = 0;
        if (lastDate) {
          const lastMs = new Date(lastDate).getTime();
          inactiveDays = Math.round((todayMs - lastMs) / (1000 * 3600 * 24));
        }

        // Initialize daily progress
        userDailyProgress.set(String(u.telegram_id), {
          dateStr,
          currentIndex: 0,
          correctCount: 0,
          chatId
        });

        if (inactiveDays >= 2) {
          // Gentle inactivity reminder with 1 question
          remindersSent++;
          await callTelegram('sendMessage', {
            chat_id: chatId,
            text: `Сен <b>${inactiveDays} күн</b> жаттықпадың! Бір сұрақ шешіп көр 🎯`,
            parse_mode: 'HTML'
          });
        } else {
          // Normal daily mission greeting
          await callTelegram('sendMessage', {
            chat_id: chatId,
            text: `☀️ <b>Қайырлы таң! Бүгінгі ҰБТ миссиясы дайын! (5 сұрақ) 🎯</b>\nСтрикті үзбей, біліміңді шыңда! Сұрақ 1/5 👇`,
            parse_mode: 'HTML'
          });
        }

        // Send Question 1
        await sendQuestionPoll({
          chatId,
          userId: u.telegram_id,
          question: questions[0],
          questionIndex: 0,
          dateStr,
          isGroup: false
        });

        totalSent++;
      } catch (err) {
        errors++;
      }
    }
  } catch (err: any) {
    console.error('[TelegramBot] sendDailyMissionsToAllUsers error:', err);
    return { totalSent, remindersSent, errors: errors + 1 };
  }

  return { totalSent, remindersSent, errors };
}

/**
 * Trigger: notify user that Ali's Course has been unlocked
 */
export async function notifyCoursePurchased(telegramId: string | number, userName?: string): Promise<boolean> {
  const appUrl = getAppUrl();
  const token = getBotToken();
  if (!token) return false;

  const msg = `Құттықтаймыз! <b>Алидың курсы ашылды 🎉</b>

Енді барлық 8+ ауқымды параграф, 200+ ҰБТ сұрағы, интервалды қателер банкі, <b>Фейнман AI әдісі</b> және интерактивті флэш-карталар сізге толық қолжетімді!

140 баллға бірге жетеміз! 🚀`;

  const result = await callTelegram('sendMessage', {
    chat_id: telegramId,
    text: msg,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🚀 Алидың курсын ашу', web_app: { url: `${appUrl}?tab=ali-course` } }]
      ]
    }
  });

  return !!result.ok;
}
