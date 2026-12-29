import React, { useState, useRef, useEffect } from 'react';
import {
  Package,
  Mic,
  MicOff,
  Plus,
  X,
  MapPin,
  Sparkles,
  Layers,
  Wrench,
  AlertCircle,
  RefreshCw,
  Edit3,
  CheckCircle2,
  Volume2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { api } from '../../services/api';
import {
  BROAD_CATEGORIES,
  POPULAR_CRAFT_TRADITIONS,
  INDIAN_STATES,
  COMMON_MATERIALS,
  COMMON_TECHNIQUES,
} from '../../utils/categories';

interface ProductInfoSectionProps {
  title: string;
  setTitle: (t: string) => void;
  broadCategory: string;
  setBroadCategory: (cat: string) => void;
  craftTradition: string;
  setCraftTradition: (trad: string) => void;
  originState: string;
  setOriginState: (state: string) => void;
  materials: string[];
  onAddMaterial: (mat: string) => void;
  onRemoveMaterial: (mat: string) => void;
  technique: string;
  setTechnique: (tech: string) => void;
  description: string;
  setDescription: (desc: string) => void;
  currentLanguage: 'en' | 'kn' | 'hi';
  t: any;
}

export const ProductInfoSection: React.FC<ProductInfoSectionProps> = ({
  title,
  setTitle,
  broadCategory,
  setBroadCategory,
  craftTradition,
  setCraftTradition,
  originState,
  setOriginState,
  materials,
  onAddMaterial,
  onRemoveMaterial,
  technique,
  setTechnique,
  description,
  setDescription,
  currentLanguage,
  t,
}) => {
  const [newMaterialInput, setNewMaterialInput] = useState('');
  const [customCategoryMode, setCustomCategoryMode] = useState(false);

  // Active voice recording field: 'title' | 'technique' | 'notes' | null
  const [recordingField, setRecordingField] = useState<'title' | 'technique' | 'notes' | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const activeFieldRef = useRef<'title' | 'technique' | 'notes' | null>(null);

  // Spoken language selector for dictation (defaults to app dialect)
  const [voiceLang, setVoiceLang] = useState<'kn-IN' | 'hi-IN' | 'en-IN'>(
    currentLanguage === 'kn' ? 'kn-IN' : currentLanguage === 'hi' ? 'hi-IN' : 'en-IN'
  );

  const {
    isListening: isSharedVoiceListening,
    startListening: startSharedVoice,
    stopListening: stopSharedVoice,
  } = useVoiceInput({
    locale: voiceLang,
    onTranscript: (trimmed) => {
      if (trimmed && activeFieldRef.current) {
        if (activeFieldRef.current === 'title') {
          setTitle(trimmed);
        } else if (activeFieldRef.current === 'technique') {
          setTechnique(trimmed);
        } else if (activeFieldRef.current === 'notes') {
          setDescription(trimmed);
          setOriginalNotesTranscript(trimmed);
        }
      }
    },
    onError: (err) => {
      setSpeechError(err);
      setRecordingField(null);
      activeFieldRef.current = null;
    },
  });

  // Title translation state
  const [isTranslatingTitle, setIsTranslatingTitle] = useState(false);
  const [titleTranslateError, setTitleTranslateError] = useState<string | null>(null);

  // Craft Notes input mode & enhancement state
  const [notesInputMode, setNotesInputMode] = useState<'voice' | 'type'>('type');
  const [originalNotesTranscript, setOriginalNotesTranscript] = useState<string>('');
  const [isEnhancingNotes, setIsEnhancingNotes] = useState(false);
  const [enhanceNotesError, setEnhanceNotesError] = useState<string | null>(null);
  const [notesResult, setNotesResult] = useState<{
    detected_language: string;
    translated_text: string;
    enhanced_text: string;
  } | null>(null);

  const recognitionRef = useRef<any>(null);

  // Sync default speech locale when app language changes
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

  const handleAddCustomMaterial = () => {
    const trimmed = newMaterialInput.trim();
    if (trimmed && !materials.includes(trimmed)) {
      onAddMaterial(trimmed);
      setNewMaterialInput('');
    }
  };

  const stopActiveRecording = () => {
    stopSharedVoice();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    setRecordingField(null);
    activeFieldRef.current = null;
  };

  const startFieldRecording = (field: 'title' | 'technique' | 'notes') => {
    setSpeechError(null);
    if (recordingField) {
      stopActiveRecording();
    }
    activeFieldRef.current = field;
    setRecordingField(field);
    startSharedVoice();
  };

  // Toggle handlers for title, technique, notes
  const handleToggleTitleVoice = () => {
    if (recordingField === 'title') {
      stopActiveRecording();
    } else {
      startFieldRecording('title');
    }
  };

  const handleToggleTechniqueVoice = () => {
    if (recordingField === 'technique') {
      stopActiveRecording();
    } else {
      startFieldRecording('technique');
    }
  };

  const handleToggleNotesVoice = () => {
    if (recordingField === 'notes') {
      stopActiveRecording();
    } else {
      setNotesInputMode('voice');
      startFieldRecording('notes');
    }
  };

  // Explicit title translation into English
  const handleTranslateTitle = async () => {
    if (!title.trim()) return;
    setIsTranslatingTitle(true);
    setTitleTranslateError(null);
    try {
      const res = await api.translateText({ text: title.trim(), target_language: 'en' });
      if (res && res.translated_text) {
        setTitle(res.translated_text);
      }
    } catch {
      setTitleTranslateError('Could not translate title right now. You can edit it manually.');
    } finally {
      setIsTranslatingTitle(false);
    }
  };

  // Explicit Translate & Enhance for Craft Notes
  const handleTranslateAndEnhanceNotes = async () => {
    const textToEnhance = description.trim() || originalNotesTranscript.trim();
    if (!textToEnhance) {
      setEnhanceNotesError('Please type or speak your craft notes first.');
      return;
    }

    setIsEnhancingNotes(true);
    setEnhanceNotesError(null);

    try {
      const res = await api.enhanceCraftNotes({
        notes: textToEnhance,
        input_language: 'auto',
      });

      if (res && (res.enhanced_text || res.translated_text)) {
        setNotesResult({
          detected_language: res.detected_language || 'Detected dialect',
          translated_text: res.translated_text || textToEnhance,
          enhanced_text: res.enhanced_text || res.translated_text || textToEnhance,
        });
        if (!originalNotesTranscript) {
          setOriginalNotesTranscript(textToEnhance);
        }
      } else {
        setEnhanceNotesError(
          t.studio.unableToEnhance || 'Unable to translate or enhance this content right now.'
        );
      }
    } catch (error) {
      console.error('Translate & Enhance failed:', error);
      const detail = error instanceof Error ? error.message : 'Unknown AI service error';
      setEnhanceNotesError(`${t.studio.unableToEnhance || 'Unable to translate or enhance this content right now.'} (${detail})`);
    } finally {
      setIsEnhancingNotes(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-craft-border pb-3">
        <h3 className="font-serif font-bold text-lg text-craft-text flex items-center gap-2">
          <Package className="w-5 h-5 text-craft-primary" />
          <span>{t.studio.sectionInfo || 'Product Information'}</span>
        </h3>
        <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
          {t.studio.detailsTitle || 'Enter product details, lineage, and craft materials.'}
        </p>
      </div>

      {speechError && (
        <div className="p-3 rounded-craft bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span>{speechError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSpeechError(null)}
            className="text-amber-700 hover:text-amber-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1. Product Title with Voice Support */}
        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-semibold text-craft-text flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span>{t.studio.productTitleLabel || 'Product Name / Title'} *</span>
            </span>
            <span className="text-[10px] text-craft-text-muted">Clear & descriptive</span>
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Handmade Wooden Peacock Figurine"
              className="w-full px-3.5 py-2 pr-11 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring font-medium"
            />
            <button
              type="button"
              onClick={handleToggleTitleVoice}
              className={`absolute right-2 p-1.5 rounded-full transition-all focus-ring ${
                recordingField === 'title'
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'text-craft-text-muted hover:text-craft-primary hover:bg-craft-subtle'
              }`}
              aria-label="Speak product title"
              title="Speak product title in your preferred language"
            >
              {recordingField === 'title' ? (
                <MicOff className="w-3.5 h-3.5" />
              ) : (
                <Mic className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {recordingField === 'title' && (
            <div className="text-[11px] text-red-600 font-medium flex items-center gap-1.5 pt-0.5">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping inline-block" />
              <span>{t.studio.listening || 'Listening...'} Speak product name in your preferred language</span>
            </div>
          )}

          {title.trim().length > 0 && (
            <div className="flex items-center justify-between text-[11px] pt-0.5">
              <span className="text-[10px] text-craft-text-muted">
                Artisan title is never automatically overwritten
              </span>
              <button
                type="button"
                onClick={handleTranslateTitle}
                disabled={isTranslatingTitle}
                className="font-semibold text-craft-primary hover:text-craft-primary-hover hover:underline inline-flex items-center gap-1 focus-ring rounded"
              >
                {isTranslatingTitle ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>{t.studio.translating || 'Translating...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-craft-gold" />
                    <span>{t.studio.translateToEnglish || 'Translate to English'}</span>
                  </>
                )}
              </button>
            </div>
          )}
          {titleTranslateError && (
            <p className="text-[11px] text-amber-700">{titleTranslateError}</p>
          )}
        </div>

        {/* 2. Broad Category Selection (STRUCTURED - NO VOICE) */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-craft-text flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-craft-primary" />
            <span>{t.studio.broadCategory || 'Broad Product Category'} *</span>
          </label>
          <select
            value={customCategoryMode ? '__custom__' : broadCategory}
            onChange={(e) => {
              const value = e.target.value;
              setCustomCategoryMode(value === '__custom__');
              if (value !== '__custom__') setBroadCategory(value);
              else setBroadCategory('');
            }}
            className="w-full px-3 py-2 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring font-medium"
          >
            <option value="">Select broad category...</option>
            {BROAD_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.name}>{cat.name}</option>
            ))}
            <option value="__custom__">＋ Suggest a new category...</option>
          </select>
          {customCategoryMode && (
            <input
              type="text"
              value={broadCategory}
              onChange={(e) => setBroadCategory(e.target.value)}
              placeholder="Enter a new category for review..."
              className="w-full mt-2 px-3 py-2 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring"
            />
          )}
          <span className="text-[10px] text-craft-text-muted block">
            Choose an existing category or suggest a new one for review.
          </span>
        </div>

        {/* 3. Craft Tradition */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-craft-text flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
            <span>{t.studio.craftTradition || 'Craft Tradition'} *</span>
          </label>
          <input
            type="text"
            value={craftTradition}
            onChange={(e) => setCraftTradition(e.target.value)}
            placeholder="e.g. Channapatna, Madhubani, Bidriware..."
            list="traditions-list"
            className="w-full px-3 py-2 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring font-medium"
          />
          <datalist id="traditions-list">
            {POPULAR_CRAFT_TRADITIONS.map((trad) => (
              <option key={trad} value={trad} />
            ))}
          </datalist>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {POPULAR_CRAFT_TRADITIONS.slice(0, 5).map((trad) => (
              <button
                key={trad}
                type="button"
                onClick={() => setCraftTradition(trad)}
                className={`text-[10px] px-2 py-0.5 rounded-full border transition-all ${
                  craftTradition === trad
                    ? 'bg-craft-primary text-white border-craft-primary'
                    : 'bg-craft-bg text-craft-text-muted border-craft-border hover:bg-craft-subtle'
                }`}
              >
                {trad}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Region / State of Origin (STRUCTURED - NO VOICE) */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-craft-text flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-craft-secondary" />
            <span>{t.studio.originRegion || 'Region / State of Origin'} *</span>
          </label>
          <input
            type="text"
            value={originState}
            onChange={(e) => setOriginState(e.target.value)}
            placeholder="Enter state / UT / region..."
            list="origin-states-list"
            className="w-full px-3 py-2 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring font-medium"
          />
          <datalist id="origin-states-list">
            {INDIAN_STATES.map((st) => <option key={st} value={st} />)}
            {['Arunachal Pradesh', 'Delhi', 'Goa', 'Haryana', 'Jharkhand', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura', 'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu', 'Lakshadweep', 'Ladakh', 'Puducherry'].map((st) => <option key={st} value={st} />)}
          </datalist>
          <span className="text-[10px] text-craft-text-muted">Select a suggestion or type a state, UT, or region.</span>
        </div>

        {/* 5. Crafting Technique with Voice Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-craft-text flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-craft-text-muted" />
              <span>{t.studio.technique || 'Crafting Technique'}</span>
            </span>
            <span className="text-[10px] text-craft-text-muted">Type or speak</span>
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={technique}
              onChange={(e) => setTechnique(e.target.value)}
              placeholder="e.g. Hand-turned Lathe, Wheel-thrown..."
              list="techniques-list"
              className="w-full px-3.5 py-2 pr-11 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring font-medium"
            />
            <button
              type="button"
              onClick={handleToggleTechniqueVoice}
              className={`absolute right-2 p-1.5 rounded-full transition-all focus-ring ${
                recordingField === 'technique'
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'text-craft-text-muted hover:text-craft-primary hover:bg-craft-subtle'
              }`}
              aria-label="Speak crafting technique"
              title="Speak crafting technique"
            >
              {recordingField === 'technique' ? (
                <MicOff className="w-3.5 h-3.5" />
              ) : (
                <Mic className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <datalist id="techniques-list">
            {COMMON_TECHNIQUES.map((tech) => (
              <option key={tech} value={tech} />
            ))}
          </datalist>
          {recordingField === 'technique' && (
            <div className="text-[11px] text-red-600 font-medium flex items-center gap-1.5 pt-0.5">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping inline-block" />
              <span>{t.studio.listening || 'Listening...'} Speak technique</span>
            </div>
          )}
        </div>

        {/* 6. Materials Used (Tags - STRUCTURED) */}
        <div className="space-y-2 md:col-span-2">
          <label className="text-xs font-semibold text-craft-text flex items-center justify-between">
            <span>{t.studio.materialsLabel || 'Materials Used'} *</span>
            <span className="text-[10px] text-craft-text-muted">Authentic raw materials</span>
          </label>

          <div className="flex flex-wrap gap-1.5 min-h-[32px] p-2 rounded-craft bg-craft-bg/70 border border-craft-border">
            {materials.length === 0 ? (
              <span className="text-xs text-craft-text-muted italic">
                No materials selected. Add below or pick suggestions.
              </span>
            ) : (
              materials.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-craft-border text-craft-text shadow-craft-xs"
                >
                  <span>{m}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveMaterial(m)}
                    className="p-0.5 text-craft-text-muted hover:text-red-600 rounded"
                    aria-label={`Remove material ${m}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newMaterialInput}
              onChange={(e) => setNewMaterialInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomMaterial();
                }
              }}
              placeholder="Add another material..."
              className="flex-1 px-3 py-1.5 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddCustomMaterial}
              className="text-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add
            </Button>
          </div>

          <div className="flex flex-wrap gap-1 pt-1">
            {COMMON_MATERIALS.map((mat) => {
              const isSelected = materials.includes(mat);
              return (
                <button
                  key={mat}
                  type="button"
                  onClick={() => (isSelected ? onRemoveMaterial(mat) : onAddMaterial(mat))}
                  className={`text-[10px] px-2 py-0.5 rounded-full border transition-all ${
                    isSelected
                      ? 'bg-craft-secondary text-white border-craft-secondary'
                      : 'bg-white text-craft-text-muted border-craft-border hover:bg-craft-subtle'
                  }`}
                >
                  {mat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 7. Artisan Craft Notes / Description (PRIMARY VOICE-ENABLED FIELD) */}
        <div className="space-y-3 md:col-span-2 pt-2 border-t border-craft-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <label className="text-xs font-bold text-craft-text flex items-center gap-1.5">
                <span>{t.studio.rawNotesLabel || 'Artisan Craft Notes / Description'} *</span>
              </label>
              <p className="text-[11px] text-craft-text-muted mt-0.5">
                {t.studio.speakPrompt || 'Speak in your preferred language or type your notes.'}
              </p>
            </div>

            {/* Voice / Type Mode Toggle & Dialect Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-craft bg-craft-bg p-0.5 border border-craft-border">
                <button
                  type="button"
                  onClick={() => {
                    setNotesInputMode('voice');
                    if (recordingField !== 'notes') {
                      startFieldRecording('notes');
                    }
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    notesInputMode === 'voice'
                      ? 'bg-white text-craft-primary shadow-craft-xs'
                      : 'text-craft-text-muted hover:text-craft-text'
                  }`}
                >
                  <Mic className="w-3 h-3 text-craft-primary" />
                  <span>{t.studio.speakNotes || 'Speak'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNotesInputMode('type');
                    if (recordingField === 'notes') {
                      stopActiveRecording();
                    }
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    notesInputMode === 'type'
                      ? 'bg-white text-craft-primary shadow-craft-xs'
                      : 'text-craft-text-muted hover:text-craft-text'
                  }`}
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{t.studio.typeNotes || 'Type'}</span>
                </button>
              </div>

              {/* Language Selector for Speech */}
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setVoiceLang('kn-IN')}
                  className={`px-2 py-0.5 rounded border text-[10px] font-medium transition-all ${
                    voiceLang === 'kn-IN'
                      ? 'bg-craft-primary text-white border-craft-primary'
                      : 'bg-white text-craft-text-muted border-craft-border hover:bg-craft-subtle'
                  }`}
                >
                  ಕನ್ನಡ
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceLang('hi-IN')}
                  className={`px-2 py-0.5 rounded border text-[10px] font-medium transition-all ${
                    voiceLang === 'hi-IN'
                      ? 'bg-craft-primary text-white border-craft-primary'
                      : 'bg-white text-craft-text-muted border-craft-border hover:bg-craft-subtle'
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceLang('en-IN')}
                  className={`px-2 py-0.5 rounded border text-[10px] font-medium transition-all ${
                    voiceLang === 'en-IN'
                      ? 'bg-craft-primary text-white border-craft-primary'
                      : 'bg-white text-craft-text-muted border-craft-border hover:bg-craft-subtle'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>

          {/* Active Listening Indicator */}
          {recordingField === 'notes' && (
            <div className="p-3 rounded-craft bg-red-50 border border-red-200 text-xs text-red-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                <span className="font-semibold">
                  ● {t.studio.listening || 'Listening...'} ({voiceLang})
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={stopActiveRecording}
                className="text-xs bg-white border-red-300 text-red-800 hover:bg-red-100"
              >
                <MicOff className="w-3.5 h-3.5 mr-1" />
                <span>{t.studio.stopListening || 'Stop'}</span>
              </Button>
            </div>
          )}

          {/* Editable Text Area (Always Editable) */}
          <div className="space-y-1.5">
            <textarea
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (!originalNotesTranscript) {
                  setOriginalNotesTranscript(e.target.value);
                }
              }}
              placeholder={
                t.studio.orTypeNotes ||
                'Describe how you make this piece, traditional materials used, and care instructions...'
              }
              className="w-full p-3 text-xs rounded-craft border border-craft-border bg-white text-craft-text leading-relaxed focus-ring font-sans"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                {description && (
                  <button
                    type="button"
                    onClick={() => {
                      setDescription('');
                      setNotesResult(null);
                    }}
                    className="text-[11px] text-craft-text-muted hover:text-red-700 underline focus-ring rounded"
                  >
                    {t.studio.clear || 'Clear notes'}
                  </button>
                )}
                {recordingField !== 'notes' && notesInputMode === 'voice' && (
                  <button
                    type="button"
                    onClick={() => startFieldRecording('notes')}
                    className="text-[11px] text-craft-primary hover:text-craft-primary-hover font-semibold inline-flex items-center gap-1 focus-ring rounded"
                  >
                    <Mic className="w-3 h-3" />
                    <span>{t.studio.retry || 'Record again'}</span>
                  </button>
                )}
              </div>

              {/* Translate & Enhance Action Button */}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleTranslateAndEnhanceNotes}
                disabled={isEnhancingNotes || !description.trim()}
                className="text-xs flex items-center gap-1.5 shadow-craft-xs"
              >
                {isEnhancingNotes ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{t.studio.enhancing || 'Translating & Enhancing...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
                    <span>{t.studio.translateAndEnhance || 'Translate & Enhance'}</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Error State for Gemini Translation / Enhancement */}
          {enhanceNotesError && (
            <div className="p-3 rounded-craft bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start justify-between gap-2 animate-in fade-in duration-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{enhanceNotesError}</p>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Your entered craft notes are preserved safely. You can retry or proceed directly.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleTranslateAndEnhanceNotes}
                className="text-xs bg-white border-amber-300 text-amber-900 hover:bg-amber-100 flex-shrink-0"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                <span>{t.studio.retry || 'Retry'}</span>
              </Button>
            </div>
          )}

          {/* AI Multilingual Review Card (Never Overwrites Silently) */}
          {notesResult && !isEnhancingNotes && (
            <div className="p-4 rounded-craft bg-craft-bg border border-craft-secondary/30 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-craft-border pb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-craft-secondary" />
                  <span className="text-xs font-bold text-craft-text">
                    Multilingual Craft Notes Ready
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-craft-primary/10 text-craft-primary">
                    {notesResult.detected_language}
                  </span>
                </div>
                <span className="text-[10px] text-craft-text-muted">
                  Strict zero-fabrication applied
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* 1. Faithful English Translation */}
                <div className="p-3 bg-white rounded-craft border border-craft-border space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-craft-primary uppercase tracking-wider">
                      {t.studio.faithfulTranslation || 'Faithful English Translation'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDescription(notesResult.translated_text)}
                      className="text-[10px] text-craft-secondary hover:underline font-semibold"
                    >
                      Use This
                    </button>
                  </div>
                  <p className="text-craft-text leading-relaxed">
                    {notesResult.translated_text}
                  </p>
                </div>

                {/* 2. Enhanced Marketplace Version */}
                <div className="p-3 bg-white rounded-craft border border-craft-secondary/40 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-craft-secondary uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-craft-gold" />
                      <span>{t.studio.enhancedVersion || 'Enhanced Marketplace Description'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setDescription(notesResult.enhanced_text)}
                      className="text-[10px] text-craft-primary hover:underline font-semibold"
                    >
                      Use This
                    </button>
                  </div>
                  <p className="text-craft-text leading-relaxed">
                    {notesResult.enhanced_text}
                  </p>
                </div>
              </div>

              {originalNotesTranscript && (
                <div className="text-[11px] text-craft-text-muted pt-1 border-t border-craft-border/60">
                  <span className="font-semibold text-craft-text">
                    {t.studio.originalTranscript || 'Original Spoken Words'}:
                  </span>{' '}
                  <span className="italic">"{originalNotesTranscript}"</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
