import React from 'react';
import { Sparkles, Tag, CheckCircle, AlertCircle, ShieldAlert } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface Step3GeminiStoryProps {
  description: string;
  setDescription: (d: string) => void;
  highlights: string[];
  tags: string[];
  onEnhanceStory: () => void;
  onGenerateTags: () => void;
  isEnhancing: boolean;
  isGeneratingTags: boolean;
  rawNotesPresent: boolean;
  labels: {
    aiStoryTitle: string;
    aiEnhanceBtn: string;
  };
}

export const Step3GeminiStory: React.FC<Step3GeminiStoryProps> = ({
  description,
  setDescription,
  highlights,
  tags,
  onEnhanceStory,
  onGenerateTags,
  isEnhancing,
  isGeneratingTags,
  rawNotesPresent,
  labels,
}) => {
  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <div className="border-b border-craft-border/60 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-serif font-bold text-lg text-craft-text">
            {labels.aiStoryTitle}
          </h3>
          <p className="text-xs text-craft-text-muted mt-0.5">
            Gemini synthesizes an evocative craft story strictly from your stated facts. No invented origins.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onEnhanceStory}
          isLoading={isEnhancing}
          className="self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5 mr-1 text-craft-gold" />
          {labels.aiEnhanceBtn}
        </Button>
      </div>

      {/* Fact Truthfulness Verification Banner */}
      <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-craft text-xs text-amber-950 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="block text-amber-900">Truth in Craftsmanship Policy:</strong>
          KalaKrit prevents AI hallucinations. Only materials, techniques, and regions provided by the artisan are incorporated. Review the generated text below and edit freely.
        </div>
      </div>

      {/* Narrative Textarea */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-craft-text uppercase tracking-wider">
          Craft Story Narrative (Customer-Facing)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Click 'Elevate Story with AI' to generate a respectful, authentic story, or edit directly..."
          rows={5}
          required
          className="w-full p-3.5 text-xs rounded-craft bg-white border border-craft-border text-craft-text focus:outline-none focus:border-craft-primary focus-ring font-sans leading-relaxed"
        />
      </div>

      {/* Highlights List */}
      {highlights.length > 0 && (
        <div className="bg-white p-4 rounded-craft border border-craft-border shadow-craft-sm space-y-2">
          <span className="text-xs font-semibold text-craft-secondary uppercase tracking-wider block">
            Heritage Highlights
          </span>
          <ul className="text-xs text-craft-text-muted space-y-1.5 list-disc list-inside">
            {highlights.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Tags Section */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-craft-text uppercase tracking-wider">
            Search & Discovery Tags
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onGenerateTags}
            isLoading={isGeneratingTags}
          >
            <Tag className="w-3.5 h-3.5 mr-1 text-craft-primary" /> Auto-Generate Tags
          </Button>
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tg) => (
              <Badge key={tg} variant="gold">
                {tg}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-craft-text-muted italic">
            Click 'Auto-Generate Tags' to create search keywords for patron discovery.
          </p>
        )}
      </div>
    </div>
  );
};
