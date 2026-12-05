import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from '@vong/shared';
import { kmDictionary, type TranslationDictionary } from './km';
import { enDictionary } from './en';

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationDictionary;
  pick: (km: string | null | undefined, en: string | null | undefined) => string;
}

const STORAGE_KEY = 'vong_lang';
const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' ? 'en' : 'km';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Language) => {
    setLangState(next);
  };

  const t = lang === 'en' ? enDictionary : kmDictionary;

  const pick = (km: string | null | undefined, en: string | null | undefined): string => {
    if (lang === 'en') return en?.trim() || km?.trim() || '';
    return km?.trim() || en?.trim() || '';
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t, pick }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
