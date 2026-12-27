export type Language = 'en' | 'tr';
let current: Language = 'en';
/** Each language has its own page. English is the default. */
export const setLanguage = (language: Language) => { current = language; };
/** Choose a text. Both versions sit side by side, so one cannot change without the other in view. */
export const t = (en: string, tr: string) => current === 'tr' ? tr : en;
