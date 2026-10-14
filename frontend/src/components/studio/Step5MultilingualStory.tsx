import React, { useState } from 'react';
import { Sparkles, Globe, Tag, Check, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';

interface MultilingualTranslationSet {
  en: { title: string; story: string; description: string; highlights?: string[] };
  kn: { title: string; story: string; description: string; highlights?: string[] };
  hi: { title: string; story: string; description: string; highlights?: string[] };
}

interface Step5MultilingualStoryProps {
  rawNotes: string;
  title: string;
  setTitle: (t: string) => void;
  category: string;
  materials: string[];
  originState: string;
  description: string;
  setDescription: (desc: string) => void;
  tags: string[];
  setTags: (tags: string[]) => void;
  translationsState: MultilingualTranslationSet | null;
  setTranslationsState: (t: MultilingualTranslationSet) => void;
  currentLanguage: 'en' | 'kn' | 'hi';
  voiceTranslations?: MultilingualTranslationSet | null;
  t: any;
}

export const Step5MultilingualStory: React.FC<Step5MultilingualStoryProps> = ({
  rawNotes,
  title,
  setTitle,
  category,
  materials,
  originState,
  description,
  setDescription,
  tags,
  setTags,
  translationsState,
  setTranslationsState,
  currentLanguage,
  voiceTranslations,
  t,
}) => {
  const [generating, setGenerating] = useState(false);
  const [activeLangTab, setActiveLangTab] = useState<'en' | 'kn' | 'hi'>(currentLanguage);

  // Initialize from voiceTranslations if translationsState is empty
  React.useEffect(() => {
    if (!translationsState && voiceTranslations) {
      setTranslationsState(voiceTranslations);
      const activeTrans = voiceTranslations[currentLanguage] || voiceTranslations.en;
      if (activeTrans?.title && !title) setTitle(activeTrans.title);
      if (activeTrans?.description && !description) setDescription(activeTrans.description);
    }
  }, [voiceTranslations, translationsState, currentLanguage]);

  const handleGenerateStory = async () => {
    setGenerating(true);
    try {
      const res = await api.multilingualElevation({
        raw_notes: rawNotes || title,
        craft_title: title || 'Authentic Regional Craft',
        category,
        materials,
        origin_state: originState,
        artisan_language: currentLanguage,
      });

      if (res.translations) {
        setTranslationsState(res.translations as MultilingualTranslationSet);
        const activeTrans = res.translations[currentLanguage] || res.translations.en;
        if (activeTrans?.title) setTitle(activeTrans.title);
        if (activeTrans?.description) setDescription(activeTrans.description);
      }
      if (res.tags?.length) {
        setTags(res.tags);
      }
    } catch (err) {
      console.warn('Multilingual elevation fallback:', err);
      // Local fallback
      const fallbackSet: MultilingualTranslationSet = {
        en: {
          title: title || 'Authentic Channapatna Lacquerware',
          story:
            description ||
            `Hand-turned by master generational artisans in ${originState} using ${materials.join(', ')}. Coated with natural organic vegetable dyes.`,
          description:
            description ||
            `Hand-turned by master generational artisans in ${originState} using ${materials.join(', ')}.`,
        },
        kn: {
          title: title || 'ಸಾಂಪ್ರದಾಯಿಕ ಚನ್ನಪಟ್ಟಣ ಮರದ ಕಲಾಕೃತಿ',
          story: `${originState}ದ ನೈಸರ್ಗಿಕ ${materials.join(', ')} ಬಳಸಿ, ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿಗಳಿಂದ ಕೈಯಿಂದಲೇ ತಯಾರಾದ ಅಧಿಕೃತ ಕಲಾಕೃತಿ.`,
          description: `${originState}ದ ನೈಸರ್ಗಿಕ ${materials.join(', ')} ಬಳಸಿ ತಯಾರಾದ ಅಧಿಕೃತ ಕಲಾಕೃತಿ.`,
        },
        hi: {
          title: title || 'पारंपरिक हस्तनिर्मित कलाकृति',
          story: `${originState} के सिद्धहस्त कारीगरों द्वारा ${materials.join(', ')} से निर्मित शुद्ध हस्तशिल्प।`,
          description: `${originState} के सिद्धहस्त कारीगरों द्वारा निर्मित शुद्ध हस्तशिल्प।`,
        },
      };
      setTranslationsState(fallbackSet);
      if (!description) setDescription(fallbackSet[currentLanguage].description);
      if (!tags.length) setTags(['Handmade', 'GI Certified', category, 'Eco-Friendly']);
    } finally {
      setGenerating(false);
    }
  };

  const currentDisplayTrans = translationsState
    ? translationsState[activeLangTab]
    : { title, description, story: description };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-craft-border pb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-serif font-bold text-xl text-craft-text">
            {t.studio.step5Story}
          </h3>
          <p className="text-xs text-craft-text-muted mt-1 leading-relaxed">
            {t.studio.multilingualReady}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {translationsState && (
            <Button
              type="button"
              variant="outline"
              size="md"
              isLoading={generating}
              onClick={handleGenerateStory}
              className="flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              <span>{t.studio.regenerateStory || 'Regenerate'}</span>
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="md"
            isLoading={generating}
            onClick={handleGenerateStory}
            className="flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-craft-gold" />
            <span>{translationsState ? (t.studio.regenerateStory || 'Regenerate Story') : t.studio.elevateWithGemini}</span>
          </Button>
        </div>
      </div>

      {/* Multilingual Preview Tabs (en, kn, hi) */}
      <div className="flex items-center gap-2 border-b border-craft-border pb-2">
        <Globe className="w-4 h-4 text-craft-primary" />
        <span className="text-xs font-semibold text-craft-text mr-2">Language:</span>
        <div className="inline-flex rounded-craft bg-craft-bg p-1 border border-craft-border">
          <button
            type="button"
            onClick={() => setActiveLangTab('en')}
            className={`px-3 py-1 rounded-sm text-xs font-semibold transition-all ${
              activeLangTab === 'en'
                ? 'bg-white text-craft-primary shadow-craft-xs'
                : 'text-craft-text-muted hover:text-craft-text'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setActiveLangTab('kn')}
            className={`px-3 py-1 rounded-sm text-xs font-semibold transition-all ${
              activeLangTab === 'kn'
                ? 'bg-white text-craft-primary shadow-craft-xs'
                : 'text-craft-text-muted hover:text-craft-text'
            }`}
          >
            ಕನ್ನಡ
          </button>
          <button
            type="button"
            onClick={() => setActiveLangTab('hi')}
            className={`px-3 py-1 rounded-sm text-xs font-semibold transition-all ${
              activeLangTab === 'hi'
                ? 'bg-white text-craft-primary shadow-craft-xs'
                : 'text-craft-text-muted hover:text-craft-text'
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      {/* Story & Description Box */}
      <div className="p-5 rounded-craft bg-white border border-craft-border shadow-craft-sm space-y-4">
        <div>
          <label className="block text-xs font-semibold text-craft-text-muted uppercase tracking-wider mb-1">
            Display Title ({activeLangTab.toUpperCase()})
          </label>
          <input
            type="text"
            value={currentDisplayTrans?.title || title}
            onChange={(e) => {
              const val = e.target.value;
              if (activeLangTab === currentLanguage) setTitle(val);
              if (translationsState) {
                setTranslationsState({
                  ...translationsState,
                  [activeLangTab]: {
                    ...translationsState[activeLangTab],
                    title: val,
                  },
                });
              }
            }}
            className="w-full px-3.5 py-2 text-sm font-serif font-bold rounded-craft border border-craft-border bg-white text-craft-text focus:outline-none focus:border-craft-primary focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-craft-text-muted uppercase tracking-wider mb-1">
            Cultural Heritage Story ({activeLangTab.toUpperCase()})
          </label>
          <textarea
            rows={6}
            value={currentDisplayTrans?.description || description}
            onChange={(e) => {
              const val = e.target.value;
              if (activeLangTab === currentLanguage) setDescription(val);
              if (translationsState) {
                setTranslationsState({
                  ...translationsState,
                  [activeLangTab]: {
                    ...translationsState[activeLangTab],
                    description: val,
                    story: val,
                  },
                });
              }
            }}
            className="w-full p-3.5 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus:outline-none focus:border-craft-primary focus-ring leading-relaxed whitespace-pre-line"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="text-xs font-semibold text-craft-text-muted uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Tag className="w-3.5 h-3.5 text-craft-primary" />
            <span>Search & Discovery Tags</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-full bg-craft-gold-light border border-craft-gold/40 text-yellow-900 text-xs font-semibold shadow-craft-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
