import React from 'react';
import { CheckCircle2, ShieldCheck, MapPin, Tag, Image as ImageIcon } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface Step5PublishReviewProps {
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
  submitting: boolean;
  onPublish: () => void;
  onBack: () => void;
  labels: {
    publishBtn: string;
    publishing: string;
  };
}

export const Step5PublishReview: React.FC<Step5PublishReviewProps> = ({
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
  submitting,
  onPublish,
  onBack,
  labels,
}) => {
  const displayImage = imagePreviewUrl || imageUrlInput;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-craft-border/60 pb-3">
        <h3 className="font-serif font-bold text-lg text-craft-text">
          Review & Explicit Confirmation
        </h3>
        <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
          Verify how patrons will view your listing. KalaKrit never publishes without your final confirmation.
        </p>
      </div>

      {/* Customer-Facing Card Preview */}
      <div className="bg-white rounded-craft border border-craft-border shadow-craft-md overflow-hidden grid grid-cols-1 md:grid-cols-3 gap-6 p-5">
        {/* Photo View */}
        <div className="aspect-[4/3] rounded-craft overflow-hidden bg-craft-subtle border border-craft-border flex items-center justify-center relative shadow-craft-sm">
          {displayImage ? (
            <img src={displayImage} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="text-center p-4">
              <span className="font-serif text-2xl font-bold text-yellow-900 bg-craft-gold-light w-10 h-10 rounded-full flex items-center justify-center mx-auto border border-craft-gold/40 mb-1">
                कला
              </span>
              <span className="text-[10px] text-craft-text-muted uppercase font-bold">
                Authentic Craft
              </span>
            </div>
          )}
          <div className="absolute top-2.5 left-2.5">
            <Badge variant="forest">GI Verified Origin</Badge>
          </div>
        </div>

        {/* Structured Listing Details */}
        <div className="md:col-span-2 space-y-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-craft-primary tracking-wider block">
              {categoryName}
            </span>
            <h4 className="font-serif text-xl font-bold text-craft-text leading-snug">
              {title || 'Untitled Creation'}
            </h4>
            <div className="flex items-center gap-3 text-xs text-craft-text-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-craft-primary" />
                {originState}
              </span>
              <span>•</span>
              <span>Stock: <strong className="text-craft-text">{stockQuantity} units</strong></span>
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
            <div className="flex flex-wrap gap-1">
              {materials.map((m) => (
                <span key={m} className="px-2 py-0.5 rounded text-[11px] bg-craft-bg border border-craft-border text-craft-text">
                  {m}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-craft-text-muted tracking-wider block">
              Artisan Craft Story
            </span>
            <p className="text-xs text-craft-text leading-relaxed line-clamp-3 bg-craft-bg/40 p-2.5 rounded-craft border border-craft-border/60">
              {description || 'No story generated.'}
            </p>
          </div>

          <div className="pt-2 border-t border-craft-border flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-craft-text-muted font-bold block">
                Final Listed Price
              </span>
              <span className="font-serif text-2xl font-bold text-craft-text">
                ₹{Number(price || 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>0% Middleman Deduction</span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Policy Notice */}
      <div className="bg-craft-subtle p-3.5 rounded-craft border border-craft-border text-xs text-craft-text-muted space-y-1">
        <strong className="text-craft-text block font-serif">Artisan Authorization:</strong>
        By clicking below, you confirm that this handcrafted creation is authentic to your stated workshop, uses the verified materials listed, and complies with KalaKrit's zero-counterfeit standards.
      </div>
    </div>
  );
};
