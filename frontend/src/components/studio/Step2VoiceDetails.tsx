import React, { useState } from 'react';
import { Mic, Plus, X, Globe, Sparkles } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface Step2VoiceDetailsProps {
  title: string;
  setTitle: (t: string) => void;
  categoryId: string;
  setCategoryId: (id: string) => void;
  categories: { id: string; name: string }[];
  originState: string;
  setOriginState: (state: string) => void;
  materials: string[];
  onAddMaterial: (mat: string) => void;
  onRemoveMaterial: (mat: string) => void;
  rawNotes: string;
  setRawNotes: (notes: string) => void;
  onOpenVoiceDictation: () => void;
  labels: {
    detailsTitle: string;
    productTitleLabel: string;
    categoryLabel: string;
    materialsLabel: string;
    rawNotesLabel: string;
    speakNotesBtn: string;
  };
}

export const Step2VoiceDetails: React.FC<Step2VoiceDetailsProps> = ({
  title,
  setTitle,
  categoryId,
  setCategoryId,
  categories,
  originState,
  setOriginState,
  materials,
  onAddMaterial,
  onRemoveMaterial,
  rawNotes,
  setRawNotes,
  onOpenVoiceDictation,
  labels,
}) => {
  const [materialInput, setMaterialInput] = useState('');

  const handleAdd = () => {
    if (materialInput.trim()) {
      onAddMaterial(materialInput.trim());
      setMaterialInput('');
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <div className="border-b border-craft-border/60 pb-3 flex items-center justify-between">
        <div>
          <h3 className="font-serif font-bold text-lg text-craft-text">
            {labels.detailsTitle}
          </h3>
          <p className="text-xs text-craft-text-muted mt-0.5">
            Artisans can type details or speak naturally in Kannada, Hindi, or English.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenVoiceDictation}
          className="border-craft-primary text-craft-primary hover:bg-craft-primary-light"
        >
          <Mic className="w-3.5 h-3.5 mr-1" />
          {labels.speakNotesBtn}
        </Button>
      </div>

      {/* Voice Notes Prominent Card */}
      <div className="space-y-2.5 bg-craft-bg/50 p-4 rounded-craft border border-craft-border shadow-craft-sm">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-craft-text uppercase tracking-wider">
            {labels.rawNotesLabel}
          </label>
          <span className="text-[11px] text-craft-text-muted flex items-center gap-1">
            <Globe className="w-3 h-3 text-craft-primary" />
            Supports ಕನ್ನಡ, हिन्दी, English
          </span>
        </div>
        <textarea
          value={rawNotes}
          onChange={(e) => setRawNotes(e.target.value)}
          placeholder="Speak or type: wood type, natural lacquer dyes, generational lineage, town/region (e.g. 'ಚನ್ನಪಟ್ಟಣ ಆಲೆ ಮರದ ಆಟಿಕೆ, ನೈಸರ್ಗಿಕ ತರಕಾರಿ ಬಣ್ಣ')..."
          rows={3}
          className="w-full p-3 text-xs rounded-craft bg-white border border-craft-border text-craft-text focus:outline-none focus:border-craft-primary focus-ring leading-relaxed"
        />
      </div>

      {/* Structured Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={labels.productTitleLabel}
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Authentic Channapatna Hand-Turned Rocking Horse"
        />

        <div>
          <label className="block text-xs font-semibold text-craft-text uppercase tracking-wider mb-1.5">
            {labels.categoryLabel}
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs rounded-craft bg-white border border-craft-border text-craft-text focus:outline-none focus:border-craft-primary focus-ring h-[42px] font-medium"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Origin State (e.g. Karnataka, Rajasthan)"
          required
          value={originState}
          onChange={(e) => setOriginState(e.target.value)}
          placeholder="Karnataka"
        />

        {/* Materials Builder */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-craft-text uppercase tracking-wider">
            {labels.materialsLabel}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={materialInput}
              onChange={(e) => setMaterialInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
              placeholder="e.g., Seasoned Wrightia Tinctoria Wood"
              className="flex-1 px-3 py-2 text-xs rounded-craft border border-craft-border bg-white focus:outline-none focus:border-craft-primary focus-ring"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Add
            </Button>
          </div>
        </div>
      </div>

      {/* Materials Badges */}
      {materials.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {materials.map((m) => (
            <span
              key={m}
              onClick={() => onRemoveMaterial(m)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-white border border-craft-border text-craft-text cursor-pointer hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-colors shadow-craft-sm"
              title="Click to remove material"
            >
              <span>{m}</span>
              <X className="w-3 h-3 text-craft-text-muted" />
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
