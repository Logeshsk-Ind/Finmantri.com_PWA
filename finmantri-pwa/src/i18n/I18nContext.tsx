import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getSavedLanguage, setSavedLanguage, type AppLanguage } from '../api/auth';
import enDict from './en.json';
import taDict from './ta.json';

type Dictionary = Record<string, string>;

// TODO: Tamil wording is draft. Reviewer to confirm.
const DICTS: Record<AppLanguage, Dictionary> = {
  en: enDict,
  ta: taDict
};

type I18nContextValue = {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => getSavedLanguage());

  useEffect(() => {
    setSavedLanguage(lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => {
    const dict = DICTS[lang];
    return {
      lang,
      setLang: setLangState,
      toggleLang: () => setLangState((prev) => (prev === 'en' ? 'ta' : 'en')),
      t: (key: string) => {
        const value = dict[key];
        if (!value || (lang === 'ta' && value === '[TAMIL CONTENT PENDING]')) {
          return DICTS.en[key] ?? key;
        }
        return value;
      }
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
