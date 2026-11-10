// Client for the AI examiner endpoints (server/ieltsAiService.ts).
import { apiFetch } from '../../lib/apiFetch';

export interface Criterion {
  band: number;
  comment: string;
}

export interface WritingFeedback {
  overall: number;
  criteria: { task: Criterion; coherence: Criterion; lexical: Criterion; grammar: Criterion };
  strengths: string[];
  fixes: Array<{ quote: string; issue: string; better: string }>;
  nextStep: string;
}

export interface SpeakingFeedback {
  overall: number;
  criteria: { fluency: Criterion; lexical: Criterion; grammar: Criterion };
  strengths: string[];
  fixes: Array<{ quote: string; issue: string; better: string }>;
  betterAnswer: string;
  nextStep: string;
}

export type AiFailure = 'auth' | 'paywall' | 'rate' | 'unavailable' | 'invalid' | 'network';

export type AiResult<T> =
  | { ok: true; feedback: T; freeLeft: number | null }
  | { ok: false; reason: AiFailure };

async function post<T>(path: string, body: unknown): Promise<AiResult<T>> {
  let response: Response;
  try {
    response = await apiFetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, reason: 'network' };
  }
  if (response.status === 401) return { ok: false, reason: 'auth' };
  if (response.status === 402) return { ok: false, reason: 'paywall' };
  if (response.status === 429) return { ok: false, reason: 'rate' };
  if (response.status === 400 || response.status === 422) return { ok: false, reason: 'invalid' };
  if (!response.ok) return { ok: false, reason: 'unavailable' };
  try {
    const data = await response.json();
    if (!data || typeof data.feedback !== 'object') return { ok: false, reason: 'unavailable' };
    return { ok: true, feedback: data.feedback as T, freeLeft: typeof data.freeLeft === 'number' ? data.freeLeft : null };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export const checkWriting = (input: { task: 1 | 2; prompt: string; essay: string; language: 'ru' | 'kk' }) =>
  post<WritingFeedback>('/api/ai/ielts/writing', input);

export const checkSpeaking = (input: { part: 1 | 2 | 3; question: string; transcript: string; seconds: number; language: 'ru' | 'kk' }) =>
  post<SpeakingFeedback>('/api/ai/ielts/speaking', input);

export const AI_FAILURE_TEXT: Record<AiFailure, readonly [string, string]> = {
  auth: ['Войди в аккаунт, чтобы AI-экзаменатор проверил ответ.', 'AI-емтихан алушы жауабыңды тексеруі үшін аккаунтқа кір.'],
  paywall: ['Бесплатные проверки закончились. В полном курсе AI-экзаменатор без лимита.', 'Тегін тексерулер бітті. Толық курста AI-емтихан алушы шектеусіз.'],
  rate: ['Слишком много запросов подряд. Подожди минуту и попробуй снова.', 'Қатарынан тым көп сұраныс. Бір минут күтіп, қайта байқап көр.'],
  unavailable: ['AI-экзаменатор сейчас недоступен. Быстрый разбор выше работает всегда.', 'AI-емтихан алушы қазір қолжетімсіз. Жоғарыдағы жылдам талдау әрқашан жұмыс істейді.'],
  invalid: ['Текст слишком короткий или слишком длинный для проверки.', 'Мәтін тексеруге тым қысқа немесе тым ұзын.'],
  network: ['Нет связи с сервером. Проверь интернет и попробуй снова.', 'Сервермен байланыс жоқ. Интернетті тексеріп, қайта байқап көр.'],
};
