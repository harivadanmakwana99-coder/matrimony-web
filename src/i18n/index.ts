import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, type Language } from '@/shared';
import en from './locales/en.json';
import gu from './locales/gu.json';

export const LANGUAGE_STORAGE_KEY = 'lang';

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { gu: { translation: gu }, en: { translation: en } },
    supportedLngs: [...SUPPORTED_LANGUAGES],
    fallbackLng: DEFAULT_LANGUAGE,
    // Gujarati is the default: only an explicit user choice (stored) overrides it,
    // not the browser language.
    detection: { order: ['localStorage'], lookupLocalStorage: LANGUAGE_STORAGE_KEY, caches: ['localStorage'] },
    interpolation: { escapeValue: false }, // React already escapes
    returnNull: false,
    // Re-render when admin translation overrides are merged in at runtime.
    react: { bindI18nStore: 'added' },
  });

const syncHtmlLang = (lng: string) => {
  document.documentElement.lang = lng;
};
syncHtmlLang(i18n.resolvedLanguage ?? DEFAULT_LANGUAGE);
i18n.on('languageChanged', syncHtmlLang);

export const currentLanguage = (): Language =>
  (SUPPORTED_LANGUAGES as readonly string[]).includes(i18n.resolvedLanguage ?? '')
    ? (i18n.resolvedLanguage as Language)
    : DEFAULT_LANGUAGE;

export default i18n;
