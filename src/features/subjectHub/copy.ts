import type { HubLanguage } from './types';

export function tr(language: HubLanguage, kk: string, ru: string): string {
  return language === 'ru' ? ru : kk;
}
