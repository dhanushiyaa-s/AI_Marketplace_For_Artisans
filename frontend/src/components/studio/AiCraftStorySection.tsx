import React, { useState } from 'react';
import { Sparkles, Globe, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';

export interface MultilingualTranslationSet {
  en: { title: string; story: string; description: string; highlights?: string[] };
  kn: { title: string; story: string; description: string; highlights?: string[] };
  hi: { title: string; story: string; description: string; highlights?: string[] };
}

interface AiCraftStorySectionProps {
  title: string;
  category: string;
  craftTradition: string;
  originState: string;
  materials: string[];
  description: string;
  translationsState: MultilingualTranslationSet | null;
  setTranslationsState: (t: MultilingualTranslationSet | null) => void;
  tags: string[];
  setTags: (tags: string[]) => void;
  currentLanguage: 'en' | 'kn' | 'hi';
  t: any;
}

export const AiCraftStorySection: React.FC<AiCraftStorySectionProps> = ({
  title,
  category,
  craftTradition,
  originState,
  materials,
  description,
  translationsState,
  setTranslationsState,
  tags,
  setTags,
  currentLanguage,
  t,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'en' | 'kn' | 'hi'>(currentLanguage);

  const handleGenerateStory = async () => {
    if (!description && !title) {
      setGenerationError('Please enter a product title and description in the Product Information section first.');
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const res = await api.multilingualElevation({
        raw_notes: description || title,
        craft_title: title,
        category: craftTradition ? `${craftTradition} (${category || ''})`.trim() : (category || 'Handicrafts'),
        materials,
        origin_state: originState,
        artisan_language: currentLanguage,
      });

      if (res && res.translations) {
        setTranslationsState(res.translations as MultilingualTranslationSet);
        if (res.tags && Array.isArray(res.tags)) {
          // Filter out unverified claims from tags
          const cleanTags = res.tags.filter(
            (tag: string) => !tag.toLowerCase().includes('gi certified')
          );
          setTags(cleanTags);
        }
      } else {
        setGenerationError('Could not generate product story. Please verify connection and retry.');
      }
    } catch (err: any) {
      // DO NOT FAKE SUCCESS - Show honest error state
      setGenerationError(
        err?.message || 'AI service is temporarily unavailable. You can retry or proceed using your own entered description.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const currentStoryText = translationsState
    ? translationsState[activeTab]?.story || translationsState[activeTab]?.description || ''
    : description;

  const currentTitleText = translationsState
    ? translationsState[activeTab]?.title || title
    : title;

  const handleUpdateCurrentStory = (val: string) => {
    if (translationsState) {
      setTranslationsState({
        ...translationsState,
        [activeTab]: {
          ...translationsState[activeTab],
          story: val,
          description: val,
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-craft-border pb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-serif font-bold text-lg text-craft-text flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-craft-gold" />
            <span>{t.studio.sectionStory || 'AI Craft Story & Multilingual Elevation'}</span>
          </h3>
          <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
            Optional: Polish your craft notes into multilingual descriptions without inventing unverified claims.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={isGenerating}
          onClick={handleGenerateStory}
          className="shadow-craft-sm text-xs flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
          <span>
            {translationsState
              ? t.studio.regenerateStory || 'Regenerate Story'
              : 'Generate Multilingual Story'}
          </span>
        </Button>
      </div>

      {generationError && (
        <div className="p-3.5 rounded-craft bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            <strong className="block font-semibold">Story Generation Notice</strong>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              {generationError}
            </p>
            <div className="pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateStory}
                className="text-xs border-amber-300"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Retry Generation
              </Button>
            </div>
          </div>
        </div>
      )}

      {translationsState ? (
        <div className="space-y-4 bg-white p-5 rounded-craft border border-craft-border shadow-craft-sm">
          {/* Language Switch Tabs */}
          <div className="flex items-center justify-between border-b border-craft-border/60 pb-2">
            <div className="inline-flex rounded-craft bg-craft-bg p-1 border border-craft-border text-xs">
              {(['en', 'kn', 'hi'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setActiveTab(lang)}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                    activeTab === lang
                      ? 'bg-craft-primary text-white shadow-craft-xs'
                      : 'text-craft-text-muted hover:text-craft-text'
                  }`}
                >
                  {lang === 'en' ? 'English' : lang === 'kn' ? 'ಕನ್ನಡ' : 'हिन्दी'}
                </button>
              ))}
            </div>

            <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Multilingual Ready</span>
            </span>
          </div>

          {/* Localized Title */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase text-craft-text-muted tracking-wider">
              Title ({activeTab.toUpperCase()})
            </label>
            <div className="text-sm font-serif font-bold text-craft-text p-2.5 rounded bg-craft-bg/50 border border-craft-border/60">
              {currentTitleText || title}
            </div>
          </div>

          {/* Localized Story Text Area (Editable) */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase text-craft-text-muted tracking-wider flex items-center justify-between">
              <span>Craft Story ({activeTab.toUpperCase()}) — Editable</span>
              <span className="text-[10px] text-craft-text-muted font-normal">
                Based strictly on your stated materials & craft tradition
              </span>
            </label>
            <textarea
              rows={4}
              value={currentStoryText}
              onChange={(e) => handleUpdateCurrentStory(e.target.value)}
              className="w-full p-3 text-xs rounded-craft border border-craft-border bg-white text-craft-text leading-relaxed focus-ring"
            />
          </div>

          {/* Extracted Tags */}
          {tags.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-bold uppercase text-craft-text-muted tracking-wider block">
                Catalog Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-full bg-craft-gold-light text-yellow-900 border border-craft-gold/40 text-[11px] font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-craft bg-craft-bg/50 border border-dashed border-craft-border text-center space-y-2">
          <Globe className="w-8 h-8 text-craft-primary/60 mx-auto" />
          <h4 className="text-xs font-bold text-craft-text">
            No AI story generated yet
          </h4>
          <p className="text-[11px] text-craft-text-muted max-w-md mx-auto leading-relaxed">
            Click &ldquo;Generate Multilingual Story&rdquo; above to elevate your entered notes into polished descriptions in English, Kannada, and Hindi. If skipped, patrons will see your direct description.
          </p>
        </div>
      )}
    </div>
  );
};
