// Offline English for the interface: an exact match first, then numbers as {#}, then {*} values.
// Loaded only when English is chosen.
import { ACCOUNT_EN } from './en/account';
import { LANDING_EN } from './en/landing';
import { SHELL_EN } from './en/shell';

const NUM = /\d+(?:[.,:]\d+)*/g;
const DICTIONARY = new Map(Object.entries({ ...LANDING_EN, ...ACCOUNT_EN, ...SHELL_EN }));

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const WILD = [...DICTIONARY]
  .filter(([source]) => source.includes('{*}'))
  .map(([source, english]) => ({ pattern: new RegExp(`^${source.split('{*}').map(escapeRegExp).join('(.+)')}$`, 'u'), english }));

/** English for one trimmed piece of Kazakh interface text, or null. */
export function toEnglish(core: string): string | null {
  const exact = DICTIONARY.get(core);
  if (exact !== undefined) return exact;

  const numbers = core.match(NUM);
  if (numbers) {
    const template = DICTIONARY.get(core.replace(NUM, '{#}'));
    if (template !== undefined) {
      let i = 0;
      return template.replace(/\{#\}/g, () => numbers[i++] ?? '');
    }
  }

  for (const { pattern, english } of WILD) {
    const found = pattern.exec(core);
    if (!found) continue;
    let i = 1;
    return english.replace(/\{\*\}/g, () => found[i++] ?? '');
  }
  return null;
}
