import { useState, useEffect, useCallback } from 'react';
import type { AppLanguage } from '../translations/i18n';
import { translations } from '../translations/i18n';

const LANGUAGE_STORAGE_KEY = 'kalakrit_pref_lang';

export const useLanguage = () => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY) as AppLanguage | null;
      if (stored && (stored === 'en' || stored === 'kn' || stored === 'hi')) {
        return stored;
      }
    }
    return 'en';
  });

  const setLanguage = useCallback((newLang: AppLanguage) => {
    setLanguageState(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    }
  }, []);

  useEffect(() => {
    // Sync html lang attribute
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  return {
    language,
    setLanguage,
    t: translations[language] || translations.en,
  };
};
