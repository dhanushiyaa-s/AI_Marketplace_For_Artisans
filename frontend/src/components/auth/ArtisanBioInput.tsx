import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Edit3, Sparkles, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { translations } from '../../translations/i18n';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import type { AppLanguage } from '../../translations/i18n';

export interface ArtisanBioInputProps {
  currentLanguage: AppLanguage;
  originalBio: string;
  onOriginalBioChange: (val: string) => void;
  originalLanguage: string;
  onOriginalLanguageChange: (val: string) => void;
  translatedBio: string;
  onTranslatedBioChange: (val: string) => void;
  enhancedBio: string;
  onEnhancedBioChange: (val: string) => void;
  error?: string;
}

export const ArtisanBioInput: React.FC<ArtisanBioInputProps> = ({
  currentLanguage = 'en',
  originalBio,
  onOriginalBioChange,
  originalLanguage,
  onOriginalLanguageChange,
  translatedBio,
  onTranslatedBioChange,
  enhancedBio,
  onEnhancedBioChange,
  error,
}) => {
  const t = translations[currentLanguage] || translations.en;

  const [inputMode, setInputMode] = useState<'voice' | 'type'>('type');
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [voiceLang, setVoiceLang] = useState<'kn-IN' | 'hi-IN' | 'en-IN'>(
    currentLanguage === 'kn' ? 'kn-IN' : currentLanguage === 'hi' ? 'hi-IN' : 'en-IN'
  );

  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceError, setEnhanceError] = useState<string | null>(null);
  const [isEditingEnhanced, setIsEditingEnhanced] = useState(false);
  const [hasEnhanced, setHasEnhanced] = useState(Boolean(enhancedBio || translatedBio));

  const recognitionRef = useRef<any>(null);

  // Sync default speech locale when language changes
  useEffect(() => {
    if (currentLanguage === 'kn') setVoiceLang('kn-IN');
    else if (currentLanguage === 'hi') setVoiceLang('hi-IN');
    else setVoiceLang('en-IN');
  }, [currentLanguage]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const {
    isListening: isSharedListening,
    startListening: startSharedListening,
    stopListening: stopSharedListening,
  } = useVoiceInput({
    locale: voiceLang,
    onTranscript: (trimmed) => {
      if (trimmed) {
        onOriginalBioChange(trimmed);
        const detectedName =
          voiceLang === 'kn-IN' ? 'Kannada' : voiceLang === 'hi-IN' ? 'Hindi' : 'English';
        onOriginalLanguageChange(detectedName);
      }
    },
    onError: (err) => {
      setSpeechError(err);
      setIsListening(false);
    },
  });

  const startListening = () => {
    setSpeechError(null);
    setIsListening(true);
    startSharedListening();
  };

  const stopListening = () => {
    stopSharedListening();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      setInputMode('voice');
      startListening();
    }
  };

  const handleTranslateAndEnhance = async () => {
    if (!originalBio.trim()) {
      setEnhanceError('Please speak or type your bio before translating.');
      return;
    }

    setIsEnhancing(true);
    setEnhanceError(null);

    try {
      const res = await api.enhanceArtisanBio({
        bio: originalBio.trim(),
        input_language: voiceLang.split('-')[0],
      });

      if (res && res.success) {
        onOriginalLanguageChange(res.detected_language || 'English');
        onTranslatedBioChange(res.translated_bio || originalBio.trim());
        onEnhancedBioChange(res.enhanced_bio || res.translated_bio || originalBio.trim());
        setHasEnhanced(true);
        setIsEditingEnhanced(false);
      } else {
        throw new Error('Enhancement unsuccessful');
      }
    } catch {
      // Rule: Do NOT display a fabricated bio on failure.
      setEnhanceError('Unable to translate or enhance the bio right now.');
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="space-y-3.5 p-3.5 rounded-craft bg-craft-bg border border-craft-border shadow-craft-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-bold text-craft-text uppercase tracking-wider">
            Artisan Bio
          </label>
          <p className="text-[11px] text-craft-text-muted">
            Tell us about yourself and your craft experience
          </p>
        </div>

        {/* Input Mode Selector: Speak or Type */}
        <div className="flex items-center gap-1 bg-white p-0.5 rounded-craft border border-craft-border shadow-craft-sm">
          <button
            type="button"
            onClick={() => {
              setInputMode('voice');
              if (!isListening) startListening();
            }}
            className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-all ${
              inputMode === 'voice' || isListening
                ? 'bg-craft-primary text-white shadow-craft-sm'
                : 'text-craft-text-muted hover:text-craft-text'
            }`}
            title="Speak in your mother tongue"
          >
            {isListening ? (
              <MicOff className="w-3.5 h-3.5 animate-pulse text-craft-gold" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
            <span>Speak</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (isListening) stopListening();
              setInputMode('type');
            }}
            className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-all ${
              inputMode === 'type' && !isListening
                ? 'bg-craft-primary text-white shadow-craft-sm'
                : 'text-craft-text-muted hover:text-craft-text'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Type</span>
          </button>
        </div>
      </div>

      {/* Voice Language Selector when Voice mode is active */}
      {inputMode === 'voice' && (
        <div className="flex items-center justify-between gap-2 p-2 rounded bg-white border border-craft-border text-xs">
          <span className="text-[11px] font-medium text-craft-text-muted">
            Speaking Language:
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setVoiceLang('kn-IN');
                if (isListening) {
                  stopListening();
                  setTimeout(startListening, 150);
                }
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                voiceLang === 'kn-IN'
                  ? 'bg-craft-secondary text-white font-bold'
                  : 'bg-craft-subtle text-craft-text hover:bg-craft-border'
              }`}
            >
              ಕನ್ನಡ (Kannada)
            </button>
            <button
              type="button"
              onClick={() => {
                setVoiceLang('hi-IN');
                if (isListening) {
                  stopListening();
                  setTimeout(startListening, 150);
                }
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                voiceLang === 'hi-IN'
                  ? 'bg-craft-secondary text-white font-bold'
                  : 'bg-craft-subtle text-craft-text hover:bg-craft-border'
              }`}
            >
              हिन्दी (Hindi)
            </button>
            <button
              type="button"
              onClick={() => {
                setVoiceLang('en-IN');
                if (isListening) {
                  stopListening();
                  setTimeout(startListening, 150);
                }
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                voiceLang === 'en-IN'
                  ? 'bg-craft-secondary text-white font-bold'
                  : 'bg-craft-subtle text-craft-text hover:bg-craft-border'
              }`}
            >
              English
            </button>
          </div>
        </div>
      )}

      {/* Speech Error Banner */}
      {speechError && (
        <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Primary Editable Textbox */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] text-craft-text-muted">
          <span>Speak or type in your preferred language:</span>
          {isListening && (
            <span className="text-red-600 font-bold animate-pulse flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-600"></span> Listening...
            </span>
          )}
        </div>
        <div className="relative">
          <textarea
            value={originalBio}
            onChange={(e) => {
              onOriginalBioChange(e.target.value);
              setHasEnhanced(false);
            }}
            placeholder="Tell us about yourself, your craft journey, traditional knowledge, techniques, or what inspires your work..."
            rows={3}
            className={`w-full p-2.5 text-xs rounded-craft bg-white border ${
              error ? 'border-red-400' : 'border-craft-border'
            } text-craft-text focus:outline-none focus:border-craft-primary focus-ring shadow-craft-sm`}
          />
          {inputMode === 'voice' && (
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`absolute bottom-2.5 right-2.5 p-1.5 rounded-full shadow-craft-sm transition-colors ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-craft-primary text-white hover:bg-craft-primary-hover'
              }`}
              title={isListening ? 'Stop listening' : 'Start microphone'}
              aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {error && <span className="text-[11px] text-red-600 block">{error}</span>}
      </div>

      {/* Detected Language Indicator & Translate/Enhance Action */}
      {originalBio.trim().length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-craft-border/60">
          <div className="text-[11px] text-craft-text-muted flex items-center gap-1.5">
            <span className="font-semibold text-craft-text">Detected language:</span>
            <span className="px-2 py-0.5 rounded-full bg-craft-gold/20 text-yellow-900 font-bold">
              {originalLanguage || (voiceLang === 'kn-IN' ? 'Kannada' : voiceLang === 'hi-IN' ? 'Hindi' : 'English')}
            </span>
          </div>

          <button
            type="button"
            onClick={handleTranslateAndEnhance}
            disabled={isEnhancing || !originalBio.trim()}
            className="px-3 py-1.5 rounded-craft bg-craft-primary text-white text-xs font-semibold hover:bg-craft-primary-hover transition-colors shadow-craft-sm flex items-center gap-1.5 disabled:opacity-50"
          >
            {isEnhancing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
            )}
            <span>{isEnhancing ? 'Translating & Polishing...' : 'Translate & Enhance'}</span>
          </button>
        </div>
      )}

      {/* Enhancement Error Notice */}
      {enhanceError && (
        <div className="p-2.5 rounded bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{enhanceError}</span>
          </div>
          <button
            type="button"
            onClick={handleTranslateAndEnhance}
            className="text-xs font-bold text-craft-primary underline hover:text-craft-primary-hover flex-shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Multi-version Results Presentation */}
      {hasEnhanced && (
        <div className="space-y-3 pt-2 border-t border-craft-border">
          {/* Faithful English Translation */}
          {translatedBio && translatedBio !== originalBio && (
            <div className="p-2.5 rounded bg-white border border-craft-border text-xs space-y-1">
              <span className="text-[11px] font-bold text-craft-text-muted uppercase tracking-wider block">
                English Translation (Faithful)
              </span>
              <p className="text-craft-text leading-relaxed italic">
                "{translatedBio}"
              </p>
            </div>
          )}

          {/* Enhanced Marketplace Bio */}
          <div className="p-3 rounded-craft bg-craft-gold-light border border-craft-gold/40 shadow-craft-sm space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span className="text-xs font-bold text-craft-text">
                  English Marketplace Bio
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingEnhanced(!isEditingEnhanced)}
                  className="text-[11px] font-semibold text-craft-primary hover:underline flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEditingEnhanced ? 'Done Editing' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleTranslateAndEnhance}
                  disabled={isEnhancing}
                  className="text-[11px] font-semibold text-craft-secondary hover:underline flex items-center gap-1"
                  title="Regenerate English Bio"
                >
                  <RefreshCw className={`w-3 h-3 ${isEnhancing ? 'animate-spin' : ''}`} />
                  <span>Regenerate</span>
                </button>
              </div>
            </div>

            {isEditingEnhanced ? (
              <textarea
                value={enhancedBio}
                onChange={(e) => onEnhancedBioChange(e.target.value)}
                rows={3}
                className="w-full p-2 text-xs rounded bg-white border border-craft-border text-craft-text focus:outline-none focus:border-craft-primary focus-ring"
              />
            ) : (
              <p className="text-xs text-craft-text leading-relaxed">
                {enhancedBio}
              </p>
            )}

            <p className="text-[10px] text-craft-text-muted">
              Patrons will see this English version on your artisan showcase page. Your original bio remains safely stored.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
