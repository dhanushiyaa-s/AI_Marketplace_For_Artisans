import { useState, useEffect, useRef, useCallback } from 'react';

export type VoiceLanguage = 'en' | 'kn' | 'hi';

export interface VoiceCommand {
  intent: 'OPEN_CART' | 'FILTER_CATEGORY' | 'SEARCH' | 'GENERAL_QUERY';
  payload?: string;
  originalText: string;
}

export interface UseVoiceAssistantOptions {
  language?: VoiceLanguage;
  onTranscriptChange?: (text: string) => void;
  onCommandDetected?: (command: VoiceCommand) => void;
  autoSpeakResponse?: boolean;
}

export const LANGUAGE_LOCALES: Record<VoiceLanguage, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
};

export const parseVoiceCommand = (text: string, lang: VoiceLanguage): VoiceCommand => {
  const lower = text.toLowerCase().trim();

  // 1. Cart Intents
  if (
    lower.includes('open cart') ||
    lower.includes('show cart') ||
    lower.includes('my cart') ||
    lower.includes('ಬುಟ್ಟಿ') ||
    lower.includes('ಕಾರ್ಟ್') ||
    lower.includes('कार्ट') ||
    lower.includes('थैला')
  ) {
    return { intent: 'OPEN_CART', originalText: text };
  }

  // 2. Toys / Channapatna
  if (
    lower.includes('toy') ||
    lower.includes('channapatna') ||
    lower.includes('ಆಟಿಕೆ') ||
    lower.includes('ಚನ್ನಪಟ್ಟಣ') ||
    lower.includes('खिलौने') ||
    lower.includes('चनापटना')
  ) {
    return { intent: 'FILTER_CATEGORY', payload: 'channapatna-toys', originalText: text };
  }

  // 3. Pottery / Jaipur
  if (
    lower.includes('pottery') ||
    lower.includes('blue pottery') ||
    lower.includes('bowl') ||
    lower.includes('ಮಡಕೆ') ||
    lower.includes('ಕುಂಬಾರಿಕೆ') ||
    lower.includes('बर्तन') ||
    lower.includes('मिट्टी')
  ) {
    return { intent: 'FILTER_CATEGORY', payload: 'jaipur-pottery', originalText: text };
  }

  // 4. Bidriware
  if (
    lower.includes('bidri') ||
    lower.includes('silver inlay') ||
    lower.includes('ಬಿದ್ರಿ') ||
    lower.includes('ಬಿದ್ರಿವೇರ್') ||
    lower.includes('बिदरी')
  ) {
    return { intent: 'FILTER_CATEGORY', payload: 'bidriware', originalText: text };
  }

  // 5. Pashmina / Shawl
  if (
    lower.includes('pashmina') ||
    lower.includes('shawl') ||
    lower.includes('kashmir') ||
    lower.includes('ಶಾಲು') ||
    lower.includes('ಕಾಶ್ಮೀರ') ||
    lower.includes('पश्मीना') ||
    lower.includes('शॉल')
  ) {
    return { intent: 'FILTER_CATEGORY', payload: 'pashmina', originalText: text };
  }

  return { intent: 'GENERAL_QUERY', payload: text, originalText: text };
};

export const useVoiceAssistant = (options: UseVoiceAssistantOptions = {}) => {
  const [language, setLanguage] = useState<VoiceLanguage>(options.language || 'en');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechRate, setSpeechRate] = useState(0.95);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  const isRecognitionSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const isSynthesisSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (options.language) {
      setLanguage(options.language);
    }
  }, [options.language]);

  const stopSpeaking = useCallback(() => {
    if (isSynthesisSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isSynthesisSupported]);

  const speak = useCallback(
    (text: string, overrideLang?: VoiceLanguage) => {
      if (isMuted || !isSynthesisSupported || !text) return;

      stopSpeaking();

      try {
        const langCode = LANGUAGE_LOCALES[overrideLang || language];
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        utterance.rate = speechRate;
        utterance.pitch = 1.0;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('Speech synthesis error:', err);
        setIsSpeaking(false);
      }
    },
    [isMuted, isSynthesisSupported, language, speechRate, stopSpeaking]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignored
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!isRecognitionSupported) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }

    stopSpeaking();
    setError(null);

    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.lang = LANGUAGE_LOCALES[language];
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        const currentText = final || interim;
        setTranscript(currentText);
        options.onTranscriptChange?.(currentText);

        if (final && options.onCommandDetected) {
          const cmd = parseVoiceCommand(final, language);
          options.onCommandDetected(cmd);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error !== 'no-speech') {
          setError(`Microphone error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err: any) {
      setIsListening(false);
      setError(err?.message || 'Failed to start microphone');
    }
  }, [isRecognitionSupported, language, options, stopSpeaking]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const toggleMute = useCallback(() => {
    if (!isMuted) {
      stopSpeaking();
    }
    setIsMuted((prev) => !prev);
  }, [isMuted, stopSpeaking]);

  return {
    language,
    setLanguage,
    isListening,
    isSpeaking,
    isMuted,
    transcript,
    setTranscript,
    speechRate,
    setSpeechRate,
    error,
    startListening,
    stopListening,
    toggleListening,
    speak,
    stopSpeaking,
    toggleMute,
    isRecognitionSupported,
    isSynthesisSupported,
  };
};
