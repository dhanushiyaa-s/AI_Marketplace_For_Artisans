import type { MultilingualTranslationSet } from '../components/studio/AiCraftStorySection';
import type { ProductCreationSection } from '../components/marketplace/ArtisanStudio';

export interface StudioDraftData {
  title: string;
  broadCategory: string;
  craftTradition: string;
  originState: string;
  materials: string[];
  technique: string;
  description: string;
  translationsState: MultilingualTranslationSet | null;
  tags: string[];
  price: string;
  stockQuantity: string;
  dimensions: string;
  activeSection: ProductCreationSection;
  imagePreviewUrl?: string | null;
  savedAt: number;
}

const STORAGE_KEY_PREFIX = 'kalakrit_studio_draft_';

export const getDraftStorageKey = (artisanId?: string): string => {
  return `${STORAGE_KEY_PREFIX}${artisanId || 'anonymous'}`;
};

export const saveStudioDraft = (artisanId: string | undefined, data: Omit<StudioDraftData, 'savedAt'>): void => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const payload: StudioDraftData = {
      ...data,
      savedAt: Date.now(),
    };
    window.localStorage.setItem(getDraftStorageKey(artisanId), JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to save studio draft to localStorage:', err);
  }
};

export const loadStudioDraft = (artisanId?: string): StudioDraftData | null => {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(getDraftStorageKey(artisanId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioDraftData;
    // Basic structural validation
    if (typeof parsed !== 'object' || parsed === null) return null;
    return parsed;
  } catch (err) {
    console.warn('Failed to read studio draft from localStorage:', err);
    return null;
  }
};

export const clearStudioDraft = (artisanId?: string): void => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(getDraftStorageKey(artisanId));
  } catch (err) {
    console.warn('Failed to clear studio draft from localStorage:', err);
  }
};

export const formatDraftTime = (timestamp: number, lang: string = 'en'): string => {
  try {
    const date = new Date(timestamp);
    const localeMap: Record<string, string> = {
      kn: 'kn-IN',
      hi: 'hi-IN',
      en: 'en-IN',
    };
    return date.toLocaleTimeString(localeMap[lang] || 'en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};
