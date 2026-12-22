import it from './it';
import en from './en';

export const copy = { it, en };
export type Locale = keyof typeof copy;
export const url = (locale: Locale, path = '/') => (locale === 'en' ? '/en' : '') + path;
export const pagePath = (path: string) => path.replace(/^\/en(?=\/|$)/, '').replace(/\/$/, '') || '/';
