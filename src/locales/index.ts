import { en } from './en';
import { mr } from './mr';
import { hi } from './hi';
import type { LanguageCode } from '@/types';

export const messages = { en, mr, hi };

export function getTranslations(lang: LanguageCode) {
  return messages[lang] || messages.en;
}
