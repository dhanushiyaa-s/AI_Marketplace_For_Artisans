import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Plus, X, Globe, Sparkles, Volume2, Edit3, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';

export interface VoiceFacts {
  material: string;
  size: string;
  technique: string;
  time_taken_hours: number | null;
  colors: string[];
  uses: string[];
  story: string;
  price_hint: number | null;
}

export interface VoiceListingResult {
  transcript_native: string;
  detected_language: string;
  facts: VoiceFacts;
  missing_facts: string[];
  title: { en: string; kn: string; hi: string };
  description: { en: string; kn: string; hi: string };
  tags: string[];
}

interface Step4VoiceNarrationProps {
  rawNotes: string;
  setRawNotes: (notes: string) => void;
  title: string;
  setTitle: (t: string) => void;
  materials: string[];
  onAddMaterial: (m: string) => void;
  onRemoveMaterial: (m: string) => void;
  originState: string;
  setOriginState: (s: string) => void;
  currentLanguage: 'en' | 'kn' | 'hi';
  category?: string;
  imageBase64?: string;
  onVoiceResult?: (result: VoiceListingResult) => void;
  t: any;
}

export const Step4VoiceNarration: React.FC<Step4VoiceNarrationProps> = ({
  rawNotes,
  setRawNotes,
  title,
  setTitle,
  materials,
  onAddMaterial,
  onRemoveMaterial,
  originState,
  setOriginState,
  currentLanguage,
  category = '',
  imageBase64,
  onVoiceResult,
  t,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [newMaterialInput, setNewMaterialInput] = useState('');
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioWaveHeights, setAudioWaveHeights] = useState<number[]>([12, 24, 18, 32, 20, 16, 28, 22]);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [sendingToAI, setSendingToAI] = useState<boolean>(false);
  const [voiceResult, setVoiceResult] = useState<VoiceListingResult | null>(null);
  const [editingFact, setEditingFact] = useState<string | null>(null);
  const [editingFactValue, setEditingFactValue] = useState<string>('');

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Live waveform animation loop
  useEffect(() => {
    let timer: any;
    if (isListening) {
      timer = setInterval(() => {
        setAudioWaveHeights(
          Array.from({ length: 16 }, () => Math.floor(Math.random() * 38) + 8)
        );
      }, 120);
    } else {
      setAudioWaveHeights([12, 18, 14, 20, 16, 12, 14, 16]);
    }
    return () => clearInterval(timer);
  }, [isListening]);

  // Clean up timer and streams on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const langCode =
    currentLanguage === 'kn' ? 'kn-IN' : currentLanguage === 'hi' ? 'hi-IN' : 'en-IN';

  const callListingFromVoice = async (audioB64?: string, textOverride?: string) => {
    setSendingToAI(true);
    try {
      const textPayload = textOverride !== undefined ? textOverride : rawNotes;
      const res = await api.listingFromVoice({
        audio_base64: audioB64,
        text_input: textPayload,
        image_base64: imageBase64,
        category: category,
        ui_language: currentLanguage,
      });

      if (res) {
        if (res.transcript_native && res.transcript_native.trim()) {
          setRawNotes(res.transcript_native);
        }
        setVoiceResult(res);

        if (res.title && res.title[currentLanguage] && !title) {
          setTitle(res.title[currentLanguage]);
        }
        if (res.facts?.material && !materials.includes(res.facts.material)) {
          onAddMaterial(res.facts.material);
        }
        if (onVoiceResult) {
          onVoiceResult(res);
        }
      }
    } catch (err) {
      console.warn('Listing from voice pipeline fallback:', err);
    } finally {
      setSendingToAI(false);
    }
  };

  const startListening = async () => {
    setIsListening(true);
    setRecordingSeconds(0);

    // 60-second limit countdown timer
    timerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => {
        if (prev >= 59) {
          stopListening();
          return 60;
        }
        return prev + 1;
      });
    }, 1000);

    // Optional Live Preview via Web Speech API
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = langCode;
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event: any) => {
          let fullTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            fullTranscript += event.results[i][0].transcript + ' ';
          }
          if (fullTranscript.trim()) {
            setRawNotes(fullTranscript.trim());
          }
        };

        recognition.onerror = () => {
          console.warn('SpeechRecognition preview error, continuing with MediaRecorder.');
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (err) {
        console.warn('Web speech preview failed to initialize:', err);
      }
    }

    // Primary: MediaRecorder (with Gemini audio input)
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        const chunks: Blob[] = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = async () => {
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          try {
            const reader = new FileReader();
            reader.onloadend = async () => {
              const b64 = reader.result as string;
              await callListingFromVoice(b64);
            };
            reader.readAsDataURL(audioBlob);
          } catch (readErr) {
            console.warn('Audio blob encoding error, falling back to text:', readErr);
            await callListingFromVoice(undefined);
          }
        };

        recorder.start();
        setMediaRecorder(recorder);
      } catch (mediaErr) {
        console.warn('Microphone access denied:', mediaErr);
      }
    }
  };

  const stopListening = () => {
    setIsListening(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop();
      } catch {}
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMaterialInput.trim()) {
      onAddMaterial(newMaterialInput.trim());
      setNewMaterialInput('');
    }
  };

  const translateFactKey = (key: string): string => {
    const map: Record<string, { en: string; kn: string; hi: string }> = {
      material: { en: 'Material', kn: 'ಕಚ್ಚಾ ಸಾಮಗ್ರಿ', hi: 'कच्चा माल' },
      size: { en: 'Size / Dimensions', kn: 'ಗಾತ್ರ', hi: 'आकार' },
      technique: { en: 'Craft Technique', kn: 'ಕಲೆ / ವಿಧಾನ', hi: 'शिल्प तकनीक' },
      time_taken_hours: { en: 'Crafting Hours', kn: 'ತಯಾರಿಸಲು ತಗಲಿದ ಸಮಯ', hi: 'बनाने में लगा समय' },
      colors: { en: 'Colors', kn: 'ಬಣ್ಣಗಳು', hi: 'रंग' },
      uses: { en: 'Uses', kn: 'ಉಪಯೋಗಗಳು', hi: 'उपयोग' },
    };
    return map[key]?.[currentLanguage] || key;
  };

  const handleSaveFactEdit = (key: string) => {
    if (!voiceResult) return;
    const updatedFacts = { ...voiceResult.facts };
    if (key === 'time_taken_hours') {
      const num = parseFloat(editingFactValue);
      updatedFacts.time_taken_hours = isNaN(num) ? null : num;
    } else if (key === 'colors' || key === 'uses') {
      (updatedFacts as any)[key] = editingFactValue.split(',').map((s) => s.trim()).filter(Boolean);
    } else {
      (updatedFacts as any)[key] = editingFactValue;
    }

    // Also remove from missing_facts if now populated
    const updatedMissing = voiceResult.missing_facts.filter((f) => f !== key);
    const updatedResult = {
      ...voiceResult,
      facts: updatedFacts,
      missing_facts: updatedMissing,
    };
    setVoiceResult(updatedResult);
    if (key === 'material' && editingFactValue.trim()) {
      onAddMaterial(editingFactValue.trim());
    }
    if (onVoiceResult) {
      onVoiceResult(updatedResult);
    }
    setEditingFact(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-craft-border pb-3">
        <h3 className="font-serif font-bold text-xl text-craft-text">
          {t.studio.step4Voice}
        </h3>
        <p className="text-xs text-craft-text-muted mt-1 leading-relaxed">
          {t.studio.voiceSubtitle}
        </p>
      </div>

      {/* Hero Voice Recording Studio Box */}
      <div className="p-6 sm:p-8 rounded-craft bg-white border border-craft-border shadow-craft-md text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-craft-bg text-craft-text text-xs font-semibold border border-craft-border">
          <Globe className="w-3.5 h-3.5 text-craft-primary" />
          <span>Active Dialect: {langCode}</span>
        </div>

        {/* Big Mic Button with Pulsing Wave */}
        <div className="relative inline-flex items-center justify-center">
          {isListening && (
            <span className="absolute w-28 h-28 rounded-full bg-red-400/30 animate-ping pointer-events-none" />
          )}
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-craft-md focus-ring z-10 ${
              isListening
                ? 'bg-red-600 text-white hover:bg-red-700 ring-4 ring-red-300'
                : 'bg-craft-primary text-white hover:bg-craft-primary/90'
            }`}
            aria-label={isListening ? t.studio.stopListening : t.studio.speakButton}
          >
            {isListening ? (
              <MicOff className="w-10 h-10 animate-pulse" />
            ) : (
              <Mic className="w-10 h-10" />
            )}
          </button>
        </div>

        {/* Live Audio Acoustic Waveform Visualizer */}
        <div className="flex items-center justify-center gap-1.5 h-12 py-2">
          {audioWaveHeights.map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}px` }}
              className={`w-1.5 rounded-full transition-all duration-100 ${
                isListening ? 'bg-craft-primary' : 'bg-craft-border'
              }`}
            />
          ))}
        </div>

        {/* Recording Timer / Status */}
        <p className="text-xs text-craft-text-muted">
          {isListening ? (
            <strong className="text-red-700">
              {t.studio.recordingTimer ? t.studio.recordingTimer.replace('{s}', String(recordingSeconds)) : `Recording: ${recordingSeconds}s / 60s`}
            </strong>
          ) : (
            t.studio.speechFallbackNote
          )}
        </p>

        {/* AI Processing Banner */}
        {sendingToAI && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-craft bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
            <span>{t.studio.sendingToAI || 'Sending to Gemini AI...'}</span>
          </div>
        )}
      </div>

      {/* Extracted Facts Section (Editable Chips) */}
      {voiceResult && (
        <div className="p-5 rounded-craft bg-white border border-craft-border shadow-craft-sm space-y-4">
          <div className="flex items-center justify-between border-b border-craft-border pb-2.5">
            <h4 className="text-xs font-bold text-craft-text uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-craft-gold" />
              <span>{t.studio.extractedFacts || 'Extracted Facts'}</span>
            </h4>
            <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.studio.factsConfirmed || 'Facts confirmed'}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Material */}
            <div className="p-3 rounded-craft bg-craft-bg border border-craft-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-craft-text-muted">{translateFactKey('material')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFact('material');
                    setEditingFactValue(voiceResult.facts.material || '');
                  }}
                  className="text-craft-primary hover:underline text-[11px] flex items-center gap-0.5"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              {editingFact === 'material' ? (
                <div className="flex gap-1 mt-1">
                  <input
                    type="text"
                    value={editingFactValue}
                    onChange={(e) => setEditingFactValue(e.target.value)}
                    className="flex-1 px-2 py-1 text-xs border rounded bg-white"
                  />
                  <Button size="sm" variant="primary" onClick={() => handleSaveFactEdit('material')}>Save</Button>
                </div>
              ) : (
                <p className="text-xs font-semibold text-craft-text">
                  {voiceResult.facts.material || <span className="text-amber-700 font-normal italic">Not specified</span>}
                </p>
              )}
            </div>

            {/* Size */}
            <div className="p-3 rounded-craft bg-craft-bg border border-craft-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-craft-text-muted">{translateFactKey('size')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFact('size');
                    setEditingFactValue(voiceResult.facts.size || '');
                  }}
                  className="text-craft-primary hover:underline text-[11px] flex items-center gap-0.5"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              {editingFact === 'size' ? (
                <div className="flex gap-1 mt-1">
                  <input
                    type="text"
                    value={editingFactValue}
                    onChange={(e) => setEditingFactValue(e.target.value)}
                    className="flex-1 px-2 py-1 text-xs border rounded bg-white"
                  />
                  <Button size="sm" variant="primary" onClick={() => handleSaveFactEdit('size')}>Save</Button>
                </div>
              ) : (
                <p className="text-xs font-semibold text-craft-text">
                  {voiceResult.facts.size || <span className="text-amber-700 font-normal italic">Not specified</span>}
                </p>
              )}
            </div>

            {/* Technique */}
            <div className="p-3 rounded-craft bg-craft-bg border border-craft-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-craft-text-muted">{translateFactKey('technique')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFact('technique');
                    setEditingFactValue(voiceResult.facts.technique || '');
                  }}
                  className="text-craft-primary hover:underline text-[11px] flex items-center gap-0.5"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              {editingFact === 'technique' ? (
                <div className="flex gap-1 mt-1">
                  <input
                    type="text"
                    value={editingFactValue}
                    onChange={(e) => setEditingFactValue(e.target.value)}
                    className="flex-1 px-2 py-1 text-xs border rounded bg-white"
                  />
                  <Button size="sm" variant="primary" onClick={() => handleSaveFactEdit('technique')}>Save</Button>
                </div>
              ) : (
                <p className="text-xs font-semibold text-craft-text">
                  {voiceResult.facts.technique || <span className="text-amber-700 font-normal italic">Not specified</span>}
                </p>
              )}
            </div>

            {/* Crafting Hours */}
            <div className="p-3 rounded-craft bg-craft-bg border border-craft-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-craft-text-muted">{translateFactKey('time_taken_hours')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFact('time_taken_hours');
                    setEditingFactValue(voiceResult.facts.time_taken_hours ? String(voiceResult.facts.time_taken_hours) : '');
                  }}
                  className="text-craft-primary hover:underline text-[11px] flex items-center gap-0.5"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              {editingFact === 'time_taken_hours' ? (
                <div className="flex gap-1 mt-1">
                  <input
                    type="number"
                    step="0.5"
                    value={editingFactValue}
                    onChange={(e) => setEditingFactValue(e.target.value)}
                    className="flex-1 px-2 py-1 text-xs border rounded bg-white"
                  />
                  <Button size="sm" variant="primary" onClick={() => handleSaveFactEdit('time_taken_hours')}>Save</Button>
                </div>
              ) : (
                <p className="text-xs font-semibold text-craft-text">
                  {voiceResult.facts.time_taken_hours !== null ? `${voiceResult.facts.time_taken_hours} hrs` : <span className="text-amber-700 font-normal italic">Not specified</span>}
                </p>
              )}
            </div>

            {/* Colors */}
            <div className="p-3 rounded-craft bg-craft-bg border border-craft-border">
              <span className="block text-[11px] font-semibold text-craft-text-muted mb-1">{translateFactKey('colors')}</span>
              <p className="text-xs font-semibold text-craft-text">
                {voiceResult.facts.colors?.length ? voiceResult.facts.colors.join(', ') : <span className="text-craft-text-muted font-normal italic">—</span>}
              </p>
            </div>

            {/* Uses */}
            <div className="p-3 rounded-craft bg-craft-bg border border-craft-border">
              <span className="block text-[11px] font-semibold text-craft-text-muted mb-1">{translateFactKey('uses')}</span>
              <p className="text-xs font-semibold text-craft-text">
                {voiceResult.facts.uses?.length ? voiceResult.facts.uses.join(', ') : <span className="text-craft-text-muted font-normal italic">—</span>}
              </p>
            </div>
          </div>

          {/* Missing Facts Follow-up Question Prompt */}
          {voiceResult.missing_facts && voiceResult.missing_facts.length > 0 && (
            <div className="p-3.5 rounded-craft bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">
                  {t.studio.missingFactsPrompt || 'Could you also tell us:'}{' '}
                  <span className="text-amber-800">
                    {voiceResult.missing_facts.map((f) => translateFactKey(f)).join(', ')}?
                  </span>
                </p>
                <p className="text-[11px] text-amber-700">
                  You can speak into the microphone again or type directly into the notes box below.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transcript Textarea & Title */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-craft-text mb-1">
            {t.studio.productTitleLabel}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Traditional Channapatna Lathe Horse"
            className="w-full px-3.5 py-2.5 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus:outline-none focus:border-craft-primary focus-ring"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-craft-text flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-craft-primary" />
              <span>{t.studio.transcriptLabel}</span>
            </label>
            <span className="text-[11px] text-craft-text-muted">
              {t.studio.orTypeNotes}
            </span>
          </div>
          <textarea
            rows={4}
            value={rawNotes}
            onChange={(e) => setRawNotes(e.target.value)}
            placeholder="Speak or type craft notes (wood type, lacquer dyeing, carving time)..."
            className="w-full p-3.5 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus:outline-none focus:border-craft-primary focus-ring leading-relaxed"
          />
          {rawNotes.trim() && !voiceResult && (
            <div className="mt-2 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={sendingToAI}
                onClick={() => callListingFromVoice(undefined, rawNotes)}
                className="flex items-center gap-1.5 text-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
                <span>Extract Facts from Typed Notes</span>
              </Button>
            </div>
          )}
        </div>

        {/* Materials Chips */}
        <div>
          <label className="block text-xs font-semibold text-craft-text mb-1.5">
            {t.studio.materialsLabel}
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {materials.map((mat, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-craft-bg border border-craft-border text-xs text-craft-text"
              >
                <span>{mat}</span>
                <button
                  type="button"
                  onClick={() => onRemoveMaterial(mat)}
                  className="hover:text-red-600 focus-ring rounded-full"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newMaterialInput}
              onChange={(e) => setNewMaterialInput(e.target.value)}
              placeholder="Add authentic material (e.g., Multani Mitti, Pure Silver Wire)..."
              className="flex-1 px-3 py-2 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus:outline-none focus:border-craft-primary focus-ring"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddMaterial}
              className="flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

