import React from 'react';
import { CheckCircle2, ShieldCheck, MapPin, Layers, Globe, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface MultilingualTranslationSet {
  en: { title: string; story: string; description: string; highlights?: string[] };
  kn: { title: string; story: string; description: string; highlights?: string[] };
  hi: { title: string; story: string; description: string; highlights?: string[] };
}

interface Step7ReviewPublishProps {
  title: string;
  categoryName: string;
  originState: string;
  materials: string[];
  dimensions: string;
  price: string;
  stockQuantity: string;
  description: string;
  tags: string[];
  imagePreviewUrl: string | null;
  imageUrlInput: string;
  translationsState: MultilingualTranslationSet | null;
  currentLanguage: 'en' | 'kn' | 'hi';
  submitting: boolean;
  onPublish: () => void;
  onBack: () => void;
  labels: {
    publishBtn: string;
    publishing: string;
  };
  t: any;
}

export const Step7ReviewPublish: React.FC<Step7ReviewPublishProps> = ({
  title,
  categoryName,
  originState,
  materials,
  dimensions,
  price,
  stockQuantity,
  description,
  tags,
  imagePreviewUrl,
  imageUrlInput,
  translationsState,
  currentLanguage,
  submitting,
  onPublish,
  onBack,
  labels,
  t,
}) => {
  const displayImage = imagePreviewUrl || imageUrlInput;

  // Language preview in the artisan's active language
  const activeTranslation = translationsState ? translationsState[currentLanguage] : null;
  const displayTitle = activeTranslation?.title || title || 'Untitled Handcrafted Item';
  const displayDesc = activeTranslation?.description || activeTranslation?.story || description || 'Authentic regional handmade artifact.';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-craft-border/60 pb-3">
        <h3 className="font-serif font-bold text-xl text-craft-text">
          {t.studio.step7Publish || 'Step 07: Review & Publish'}
        </h3>
        <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
          {t.studio.reviewSubtitle || 'Verify how patrons will view your listing. KalaKrit never publishes without your final confirmation.'}
        </p>
      </div>

      {/* Customer-Facing Product Card Preview */}
      <div className="bg-white rounded-craft border border-craft-border shadow-craft-md overflow-hidden grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
        {/* Photo View */}
        <div className="aspect-[4/3] rounded-craft overflow-hidden bg-craft-subtle border border-craft-border flex items-center justify-center relative shadow-craft-sm">
          {displayImage ? (
            <img src={displayImage} alt={displayTitle} className="w-full h-full object-cover" />
          ) : (
            <div className="text-center p-4">
              <span className="font-serif text-2xl font-bold text-yellow-900 bg-craft-gold-light w-12 h-12 rounded-full flex items-center justify-center mx-auto border border-craft-gold/40 mb-2">
                कला
              </span>
              <span className="text-[10px] text-craft-text-muted uppercase font-bold tracking-wider">
                Authentic Craft
              </span>
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="forest" className="bg-craft-secondary/90 text-white backdrop-blur-sm">
              GI Verified Origin
            </Badge>
          </div>
        </div>

        {/* Structured Listing Details */}
        <div className="md:col-span-2 space-y-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-craft-primary tracking-wider">
                {categoryName}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] bg-craft-primary-light text-craft-primary px-2 py-0.5 rounded-full font-semibold">
                <Globe className="w-3 h-3" />
                {currentLanguage.toUpperCase()} Preview
              </span>
            </div>

            <h4 className="font-serif text-2xl font-bold text-craft-text leading-snug">
              {displayTitle}
            </h4>

            <div className="flex flex-wrap items-center gap-3 text-xs text-craft-text-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-craft-primary" />
                {originState}
              </span>
              <span>•</span>
              <span>Stock: <strong className="text-craft-text">{stockQuantity || 1} units</strong></span>
              {dimensions && (
                <>
                  <span>•</span>
                  <span>{dimensions}</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-craft-text-muted tracking-wider block">
              Materials Used
            </span>
            <div className="flex flex-wrap gap-1.5">
              {materials.map((m) => (
                <span
                  key={m}
                  className="px-2 py-0.5 rounded text-[11px] bg-craft-bg border border-craft-border text-craft-text font-medium"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-craft-text-muted tracking-wider block">
              Craft Heritage Story
            </span>
            <p className="text-xs text-craft-text leading-relaxed bg-craft-bg/40 p-3 rounded-craft border border-craft-border/60 max-h-32 overflow-y-auto whitespace-pre-line">
              {displayDesc}
            </p>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map((tg, i) => (
                <span key={i} className="text-[10px] text-yellow-900 bg-craft-gold-light/80 px-2 py-0.5 rounded-full border border-craft-gold/30">
                  #{tg}
                </span>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-craft-border flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-craft-text-muted font-bold block">
                Final Listed Price
              </span>
              <span className="font-serif text-3xl font-bold text-craft-text">
                ₹{Number(price || 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="text-xs text-emerald-800 font-semibold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>100% Direct Artisan Payout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation & GI Heritage Policy */}
      <div className="bg-craft-subtle p-4 rounded-craft border border-craft-border text-xs text-craft-text-muted space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-craft-text font-serif">
          <ShieldCheck className="w-4 h-4 text-craft-secondary" />
          <span>Artisan Authorization & Guarantee</span>
        </div>
        <p className="leading-relaxed">
          By clicking <strong>{labels.publishBtn}</strong>, you declare that this artifact is genuine, handcrafted in your regional tradition using certified non-toxic raw materials, and free from automated counterfeits.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-craft-border">
        <Button type="button" variant="outline" onClick={onBack} disabled={submitting}>
          Back to Pricing
        </Button>
        <Button
          type="button"
          variant="primary"
          size="lg"
          isLoading={submitting}
          onClick={onPublish}
          className="shadow-craft-sm text-sm px-6"
        >
          <Sparkles className="w-4 h-4 mr-2 text-craft-gold" />
          {submitting ? labels.publishing : (t.studio.publishCraftBtn || labels.publishBtn)}
        </Button>
      </div>
    </div>
  );
};
