import messages from './messages.json';

export type Locale = 'ka' | 'en' | 'ru';
export const locales: Locale[] = ['ka', 'en', 'ru'];
export const localeNames = { ka: 'ქარ', en: 'EN', ru: 'RU' };
export const getLocale = (path: string): Locale => (/^\/(en|ru)(\/|$)/.exec(path)?.[1] as Locale | undefined) ?? 'ka';
export const localePath = (locale: Locale, path = '/') => {
  const base = path.replace(/^\/(en|ru)(?=\/|$)/, '') || '/';
  return locale === 'ka' ? base : `/${locale}${base}`;
};
export const intlLocale = (locale: Locale) => ({ ka: 'ka-GE', en: 'en-GB', ru: 'ru-RU' })[locale];
const dictionary = messages as Record<string, { en: string; ru: string }>;
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = new RegExp(`(?<![ა-ჰ])(?:${Object.keys(dictionary).sort((a, b) => b.length - a.length).map(escapeRegex).join('|')})(?![ა-ჰ])`, 'g');

/** Shared by pre-rendered pages and client-side UI. User-supplied content is never translated. */
export function translate(text: string, locale: Locale): string {
  if (locale === 'ka' || !/[ა-ჰ]/.test(text)) return text;
  return text.replace(pattern, (source) => dictionary[source]?.[locale] ?? source);
}
export const translator = (locale: Locale) => (text: string) => translate(text, locale);
export const clientLocale = (): Locale => {
  const lang = document.documentElement.lang;
  return lang === 'en' || lang === 'ru' ? lang : 'ka';
};
