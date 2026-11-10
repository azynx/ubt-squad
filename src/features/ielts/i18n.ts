import { useCallback } from 'react';
import { useShellLanguage, type ShellLanguage } from '../../components/shell/navigation';
import type { Text } from './types';

export const pick = (text: Text, lang: ShellLanguage): string =>
  typeof text === 'string' ? text : lang === 'ru' ? text[0] : text[1];

/** Course language follows the app-wide interface language (KZ / RU). */
export function useIeltsLang() {
  const [lang, setLang] = useShellLanguage();
  const t = useCallback((text: Text) => pick(text, lang), [lang]);
  return { lang, setLang, t };
}

export type Translate = (text: Text) => string;

/** Russian noun form after a number: ruForm(3, ['урок', 'урока', 'уроков']) → 'урока'. Kazakh nouns do not change. */
export function ruForm(count: number, forms: readonly [one: string, few: string, many: string]): string {
  const n = Math.abs(Math.trunc(count));
  if (!Number.isInteger(count)) return forms[1];
  const tens = n % 100;
  const ones = n % 10;
  if (tens >= 11 && tens <= 14) return forms[2];
  if (ones === 1) return forms[0];
  if (ones >= 2 && ones <= 4) return forms[1];
  return forms[2];
}

export const RU_LESSON = ['урок', 'урока', 'уроков'] as const;
export const RU_WORD = ['слово', 'слова', 'слов'] as const;
export const RU_TASK = ['задание', 'задания', 'заданий'] as const;
export const RU_QUESTION = ['вопрос', 'вопроса', 'вопросов'] as const;
export const RU_TOPIC = ['тема', 'темы', 'тем'] as const;
export const RU_CHECK = ['проверка', 'проверки', 'проверок'] as const;
