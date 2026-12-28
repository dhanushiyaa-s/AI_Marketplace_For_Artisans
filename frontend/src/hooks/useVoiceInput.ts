import { useState, useRef, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export interface UseVoiceInputOptions {
  locale?: string; // e.g. 'en-IN', 'kn-IN', 'hi-IN'
  onTranscript?: (text: string) => void;
  onError?: (err: string) => void;
}

export const useVoiceInput = (options: UseVoiceInputOptions = {}) => {
  const { locale = 'en-IN', onTranscript, onError } = options;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isFallbackActive, setIsFallbackActive] = useState(false);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
      mediaRecorderRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Server-side transcription fallback via MediaRecorder & FastAPI endpoint
  const startMediaRecorderFallback = useCallback(async () => {
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone audio recording not supported in this environment.');
      }

      setIsFallbackActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType || 'audio/webm',
        });
        if (audioBlob.size === 0) return;

        try {
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Data = (reader.result as string).split(',')[1];
            if (!base64Data) return;

            const langCode = locale.split('-')[0] || 'en';
            const result = await api.transcribeAudio(base64Data, mimeType || 'audio/webm', langCode);
            const text = result?.transcription || result?.text || '';
            if (text) {
              setTranscript(text);
              onTranscript?.(text);
            }
          };
        } catch (uploadErr: any) {
          const msg = uploadErr?.message || 'Server audio transcription failed';
          setError(msg);
          onError?.(msg);
        } finally {
          setIsFallbackActive(false);
          setIsListening(false);
        }
      };

      recorder.start();
      setIsListening(true);
      setError(null);
    } catch (err: any) {
      const msg = err?.message || 'Microphone access failed. You can type directly instead.';
      setError(msg);
      onError?.(msg);
      setIsListening(false);
      setIsFallbackActive(false);
    }
  }, [locale, onTranscript, onError]);

  const startListening = useCallback(() => {
    setError(null);
    cleanup();

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

    if (!SpeechRecognition) {
      // Fallback automatically to server-side MediaRecorder
      startMediaRecorderFallback();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = locale;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript + ' ';
        }
        const trimmed = currentTranscript.trim();
        if (trimmed) {
          setTranscript(trimmed);
          onTranscript?.(trimmed);
        }
      };

      recognition.onerror = (event: any) => {
        // If locale unsupported or network/permission error occurs, fall back to MediaRecorder
        if (
          event.error === 'language-not-supported' ||
          event.error === 'service-not-allowed' ||
          event.error === 'network'
        ) {
          try {
            recognition.stop();
          } catch {}
          startMediaRecorderFallback();
          return;
        }

        const msg =
          event.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow microphone or type directly.'
            : `Voice input error (${event.error}). You can type directly.`;
        setError(msg);
        onError?.(msg);
        cleanup();
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      startMediaRecorderFallback();
    }
  }, [locale, onTranscript, onError, cleanup, startMediaRecorderFallback]);

  const stopListening = useCallback(() => {
    cleanup();
  }, [cleanup]);

  return {
    isListening,
    transcript,
    error,
    isFallbackActive,
    startListening,
    stopListening,
  };
};

