import React, { useState } from 'react';
import { X, Mic, MicOff, Sparkles, Check, Globe } from 'lucide-react';
import { Button } from '../ui/Button';
import { VoiceWaveVisualizer } from './VoiceWaveVisualizer';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant';
import type { VoiceLanguage } from '../../hooks/useVoiceAssistant';

export interface VoiceArtisanDictationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyDictation: (text: string) => void;
  initialLanguage?: VoiceLanguage;
}

export const VoiceArtisanDictationModal: React.FC<VoiceArtisanDictationModalProps> = ({
  isOpen,
  onClose,
  onApplyDictation,
  initialLanguage = 'en',
}) => {
  const [selectedLang, setSelectedLang] = useState<VoiceLanguage>(initialLanguage);
  const [manualText, setManualText] = useState('');

  const {
    isListening,
    transcript,
    setTranscript,
    startListening,
    stopListening,
    error,
    isRecognitionSupported,
  } = useVoiceAssistant({
    language: selectedLang,
    onTranscriptChange: (text) => setManualText(text),
  });

  if (!isOpen) return null;

  const currentDisplay = manualText || transcript;

  const handleApply = () => {
    if (currentDisplay.trim()) {
      onApplyDictation(currentDisplay.trim());
      onClose();
    }
  };

  const handleClear = () => {
    setManualText('');
    setTranscript('');
    stopListening();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-craft border border-craft-border max-w-lg w-full p-6 shadow-craft-lg relative flex flex-col space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-craft-border pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-craft-primary/10 text-craft-primary flex items-center justify-center">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-craft-text">
                Voice Craft Dictation
              </h3>
              <p className="text-[11px] text-craft-text-muted">
                Speak naturally in your mother tongue to catalog your craft
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopListening();
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-craft-subtle text-craft-text-muted"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Selector */}
        <div className="flex items-center justify-between bg-craft-bg/60 p-3 rounded-craft border border-craft-border text-xs">
          <span className="font-semibold text-craft-text flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-craft-primary" />
            Select Speaking Language:
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedLang('kn')}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                selectedLang === 'kn'
                  ? 'bg-craft-primary text-white'
                  : 'bg-white border border-craft-border text-craft-text hover:bg-craft-subtle'
              }`}
            >
              ಕನ್ನಡ (Kannada)
            </button>
            <button
              type="button"
              onClick={() => setSelectedLang('hi')}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                selectedLang === 'hi'
                  ? 'bg-craft-primary text-white'
                  : 'bg-white border border-craft-border text-craft-text hover:bg-craft-subtle'
              }`}
            >
              हिन्दी (Hindi)
            </button>
            <button
              type="button"
              onClick={() => setSelectedLang('en')}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                selectedLang === 'en'
                  ? 'bg-craft-primary text-white'
                  : 'bg-white border border-craft-border text-craft-text hover:bg-craft-subtle'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Big Mic Button & Soundwave */}
        <div className="flex flex-col items-center justify-center py-4 space-y-3">
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-craft-md focus-ring ${
              isListening
                ? 'bg-red-500 text-white animate-pulse scale-105 shadow-red-200'
                : 'bg-craft-primary text-white hover:bg-craft-primary/90 hover:scale-105'
            }`}
            aria-label={isListening ? 'Stop listening' : 'Start speaking'}
          >
            {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>

          <VoiceWaveVisualizer isListening={isListening} size="md" />

          <p className="text-xs font-medium text-craft-text text-center">
            {isListening ? (
              <span className="text-craft-primary animate-pulse">
                Listening... Speak your craft details, materials and heritage story
              </span>
            ) : (
              <span className="text-craft-text-muted">
                Tap microphone to begin speaking in{' '}
                {selectedLang === 'kn' ? 'Kannada' : selectedLang === 'hi' ? 'Hindi' : 'English'}
              </span>
            )}
          </p>
        </div>

        {error && (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-craft text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Live Transcription Box */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-craft-text uppercase tracking-wider">
              Live Spoken Transcription
            </span>
            {currentDisplay && (
              <button
                type="button"
                onClick={handleClear}
                className="text-[11px] text-red-600 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            rows={4}
            placeholder={
              selectedLang === 'kn'
                ? 'ಮಾತನಾಡಿ... ನಿಮ್ಮ ಕರಕುಶಲ ಕಥೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.'
                : selectedLang === 'hi'
                ? 'बोलें... आपकी शिल्प कहानी यहाँ दिखाई देगी।'
                : 'Speak... Your spoken story will appear here for review and editing.'
            }
            className="w-full p-3 text-xs rounded-craft bg-craft-bg/40 border border-craft-border focus:outline-none focus:border-craft-primary font-sans leading-relaxed"
          />
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-2 border-t border-craft-border">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              stopListening();
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!currentDisplay.trim()}
            onClick={handleApply}
          >
            <Sparkles className="w-4 h-4 mr-1.5 text-craft-gold" />
            Apply to Product Story
          </Button>
        </div>
      </div>
    </div>
  );
};
