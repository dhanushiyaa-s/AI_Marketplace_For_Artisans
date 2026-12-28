import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  MapPin,
  Globe,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Package,
  Wrench,
} from 'lucide-react';
import { Button } from '../ui/Button';
import type { MultilingualTranslationSet } from './AiCraftStorySection';
import type { QualityStatus } from '../../utils/imageQuality';

export interface ValidationIssue {
  sectionId: 'photos' | 'info' | 'pricing';
  message: string;
}

interface ReviewSubmitSectionProps {
  title: string;
  broadCategory: string;
  craftTradition: string;
  originState: string;
  materials: string[];
  technique: string;
  description: string;
  price: string;
  stockQuantity: string;
  dimensions: string;
  tags: string[];
  previewUrl: string | null;
  qualityStatus: QualityStatus | 'not_checked' | 'checking';
  translationsState: MultilingualTranslationSet | null;
  currentLanguage: 'en' | 'kn' | 'hi';
  validationIssues: ValidationIssue[];
  onNavigateSection: (sectionId: 'photos' | 'info' | 'story' | 'pricing' | 'review') => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submissionResult: {
    status: 'draft' | 'under_review' | 'approved' | 'rejected' | 'failed' | null;
    message?: string;
    reasons?: string[];
  } | null;
  t: any;
}

export const ReviewSubmitSection: React.FC<ReviewSubmitSectionProps> = ({
  title,
  broadCategory,
  craftTradition,
  originState,
  materials,
  technique,
  description,
  price,
  stockQuantity,
  dimensions,
  tags,
  previewUrl,
  qualityStatus,
  translationsState,
  currentLanguage,
  validationIssues,
  onNavigateSection,
  onSubmit,
  isSubmitting,
  submissionResult,
  t,
}) => {
  const activeTranslation = translationsState ? translationsState[currentLanguage] : null;
  const displayTitle = activeTranslation?.title || title || 'Untitled Craft Item';
  const displayDesc = activeTranslation?.story || activeTranslation?.description || description || 'No description provided';

  const isReadyToSubmit = validationIssues.length === 0;

  return (
    <div className="space-y-6">
      <div className="border-b border-craft-border pb-3">
        <h3 className="font-serif font-bold text-lg text-craft-text flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-craft-secondary" />
          <span>{t.studio.sectionReview || 'Review & Submit Listing'}</span>
        </h3>
        <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
          {t.studio.reviewSubtitle || 'Preview how your craft listing appears to collectors and customers before final submission.'}
        </p>
      </div>

      {/* Validation Checklist Banner */}
      {!isReadyToSubmit ? (
        <div className="p-4 rounded-craft bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              {validationIssues.length} {t.studio.validationIssuesNotice || 'issues need attention before submission'}
            </span>
          </div>
          <ul className="space-y-1.5 pl-6 list-disc">
            {validationIssues.map((issue, idx) => (
              <li key={idx} className="text-[11px] text-amber-900">
                <span>{issue.message} — </span>
                <button
                  type="button"
                  onClick={() => onNavigateSection(issue.sectionId)}
                  className="font-bold underline text-craft-primary hover:text-craft-primary-hover"
                >
                  Go to {issue.sectionId === 'photos' ? 'Photos' : issue.sectionId === 'info' ? 'Product Info' : 'Pricing'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="p-3.5 rounded-craft bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="font-medium">
            {t.studio.readyToSubmit || 'All mandatory details complete and ready for submission.'}
          </span>
        </div>
      )}

      {/* Submission Feedback Result (If Already Submitted) */}
      {submissionResult && submissionResult.status && (
        <div
          className={`p-4 rounded-craft text-xs space-y-2 ${
            submissionResult.status === 'approved'
              ? 'bg-emerald-50 border border-emerald-300 text-emerald-950'
              : submissionResult.status === 'under_review'
              ? 'bg-blue-50 border border-blue-300 text-blue-950'
              : submissionResult.status === 'rejected'
              ? 'bg-red-50 border border-red-300 text-red-950'
              : 'bg-zinc-100 border border-zinc-300 text-zinc-900'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {submissionResult.status === 'approved' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : submissionResult.status === 'under_review' ? (
              <ShieldCheck className="w-5 h-5 text-blue-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
            <span>
              {submissionResult.status === 'approved'
                ? t.studio.submittedApproved || 'Craft published directly to the live marketplace!'
                : submissionResult.status === 'under_review'
                ? t.studio.submittedUnderReview || 'Submitted for review. Our trust & safety team will verify your listing.'
                : submissionResult.status === 'rejected'
                ? t.studio.submittedNeedsChanges || 'Changes requested by moderation team.'
                : 'Submission update'}
            </span>
          </div>

          {submissionResult.message && (
            <p className="text-[11px] leading-relaxed">
              {submissionResult.message}
            </p>
          )}

          {submissionResult.reasons && submissionResult.reasons.length > 0 && (
            <div className="pt-1 space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider block">
                Verification Details:
              </span>
              <ul className="list-disc pl-5 text-[11px] space-y-0.5">
                {submissionResult.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Accurate Listing Preview Card */}
      <div className="bg-white rounded-craft border border-craft-border shadow-craft-md overflow-hidden grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
        {/* Photo Column */}
        <div className="aspect-4/3 rounded-craft overflow-hidden bg-craft-subtle border border-craft-border flex items-center justify-center relative shadow-craft-sm">
          {previewUrl ? (
            <img src={previewUrl} alt={displayTitle} className="w-full h-full object-contain" />
          ) : (
            <div className="text-center p-4 text-craft-text-muted">
              <Package className="w-8 h-8 mx-auto mb-1 opacity-50" />
              <span className="text-xs font-semibold block">
                {t.studio.noPhotoUploaded || 'No product photo uploaded'}
              </span>
            </div>
          )}

          {qualityStatus === 'passed' && (
            <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-emerald-600/90 text-white text-[10px] font-bold backdrop-blur-xs flex items-center gap-1 shadow-craft-xs">
              <CheckCircle2 className="w-3 h-3" />
              <span>Verified Photo</span>
            </div>
          )}
        </div>

        {/* Structured Metadata Details Column */}
        <div className="md:col-span-2 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-craft-primary bg-craft-primary-light px-2 py-0.5 rounded-full tracking-wider">
                {broadCategory || 'Uncategorized'}
              </span>
              {craftTradition && (
                <span className="text-[10px] uppercase font-bold text-yellow-900 bg-craft-gold-light px-2 py-0.5 rounded-full tracking-wider border border-craft-gold/40">
                  {craftTradition}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[10px] bg-craft-subtle text-craft-text px-2 py-0.5 rounded-full font-semibold border border-craft-border">
                <Globe className="w-3 h-3" />
                {currentLanguage.toUpperCase()} Preview
              </span>
            </div>

            <h4 className="font-serif text-xl sm:text-2xl font-bold text-craft-text leading-snug">
              {displayTitle}
            </h4>

            <div className="flex flex-wrap items-center gap-3 text-xs text-craft-text-muted">
              {originState && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-craft-primary" />
                  <span>{originState}</span>
                </span>
              )}
              {technique && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Wrench className="w-3.5 h-3.5 text-craft-text-muted" />
                    <span>{technique}</span>
                  </span>
                </>
              )}
              <span>•</span>
              <span>
                Stock: <strong className="text-craft-text">{stockQuantity || 1} units</strong>
              </span>
              {dimensions && (
                <>
                  <span>•</span>
                  <span>{dimensions}</span>
                </>
              )}
            </div>
          </div>

          {/* Materials */}
          {materials.length > 0 && (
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
          )}

          {/* Story / Description */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-craft-text-muted tracking-wider block">
              Craft Description
            </span>
            <p className="text-xs text-craft-text leading-relaxed bg-craft-bg/40 p-3 rounded-craft border border-craft-border/60 max-h-28 overflow-y-auto whitespace-pre-line">
              {displayDesc}
            </p>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tg, i) => (
                <span
                  key={i}
                  className="text-[10px] text-yellow-900 bg-craft-gold-light/80 px-2 py-0.5 rounded-full border border-craft-gold/30 font-medium"
                >
                  #{tg}
                </span>
              ))}
            </div>
          )}

          {/* Price & Payout */}
          <div className="pt-3 border-t border-craft-border flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-craft-text-muted font-bold block">
                Final Listed Price
              </span>
              <span className="font-serif text-2xl font-bold text-craft-text">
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

      {/* Submission Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-craft-border">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => onNavigateSection('pricing')}
          disabled={isSubmitting}
        >
          Back to Pricing
        </Button>

        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={!isReadyToSubmit || isSubmitting}
          isLoading={isSubmitting}
          onClick={onSubmit}
          className="shadow-craft-sm text-sm px-6"
        >
          <Sparkles className="w-4 h-4 mr-2 text-craft-gold" />
          <span>{isSubmitting ? t.studio.publishing : (t.studio.publishCraftBtn || 'Submit & Publish Listing')}</span>
        </Button>
      </div>
    </div>
  );
};
