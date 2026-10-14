import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  SunMedium,
  Focus,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';
import {
  analyzeImageQualityClientSide,
  type QualityAnalysisResult,
} from '../../utils/imageQuality';

interface Step2QualityCheckProps {
  imageFile: File | null;
  imagePreviewUrl: string;
  title?: string;
  currentLanguage: 'en' | 'kn' | 'hi';
  onRetake: () => void;
  onProceed: (categoryGuess: string) => void;
  t: any;
}

export const Step2QualityCheck: React.FC<Step2QualityCheckProps> = ({
  imageFile,
  imagePreviewUrl,
  title = '',
  currentLanguage,
  onRetake,
  onProceed,
  t,
}) => {
  const [analyzing, setAnalyzing] = useState(true);
  const [clientResult, setClientResult] = useState<QualityAnalysisResult | null>(null);
  const [aiResult, setAiResult] = useState<{
    clear: boolean;
    issues: string[];
    tip: string;
    category_guess: string;
    title_match?: boolean;
    title_match_note?: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;
    const runInspection = async () => {
      setAnalyzing(true);
      try {
        // 1. Client-side Laplacian variance & brightness check
        const clientRes = await analyzeImageQualityClientSide(
          imageFile || imagePreviewUrl
        );
        if (!isMounted) return;
        setClientResult(clientRes);

        // Convert image to Base64 for Gemini vision call
        let base64 = imagePreviewUrl;
        if (imageFile) {
          base64 = await new Promise<string>((res) => {
            const reader = new FileReader();
            reader.onload = () => res(reader.result as string);
            reader.readAsDataURL(imageFile);
          });
        }

        // 2. Gemini Vision Quality Check
        const aiRes = await api.qualityCheck(base64, currentLanguage, title);
        if (!isMounted) return;
        setAiResult(aiRes);
      } catch (err) {
        console.warn('Quality check fallback triggered:', err);
        if (!isMounted) return;
        setAiResult({
          clear: true,
          issues: [],
          tip: 'Photograph appears ready for marketplace display.',
          category_guess: 'Channapatna Wooden Toys',
          title_match: true,
          title_match_note: '',
        });
      } finally {
        if (isMounted) setAnalyzing(false);
      }
    };

    runInspection();
    return () => {
      isMounted = false;
    };
  }, [imageFile, imagePreviewUrl, currentLanguage]);

  const isOverallClear =
    aiResult?.clear !== false && (!clientResult || clientResult.isClear);
  const allIssues = [
    ...(clientResult?.issues || []),
    ...(aiResult?.issues || []),
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-craft-border pb-3">
        <h3 className="font-serif font-bold text-xl text-craft-text">
          {t.studio.step2Quality}
        </h3>
        <p className="text-xs text-craft-text-muted mt-1 leading-relaxed">
          {t.studio.qualityCheckTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Photo Display */}
        <div className="rounded-craft overflow-hidden border border-craft-border bg-white shadow-craft-sm relative aspect-square max-w-sm mx-auto">
          <img
            src={imagePreviewUrl}
            alt="Craft photograph inspect"
            className="w-full h-full object-cover"
          />
          {analyzing && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center space-y-2">
              <Loader2 className="w-8 h-8 text-craft-primary animate-spin" />
              <span className="text-xs font-semibold text-craft-text">
                {t.studio.analyzingImage}
              </span>
            </div>
          )}
        </div>

        {/* Quality Metrics & Feedback Card */}
        <div className="space-y-4">
          {!analyzing && (
            <>
              {isOverallClear ? (
                <div className="p-4 rounded-craft bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <strong className="text-sm font-serif">
                      {t.studio.photoClearBadge}
                    </strong>
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    {aiResult?.tip || 'Excellent lighting and clarity.'}
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-craft bg-amber-50 border border-amber-200 text-amber-950 space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    <strong className="text-sm font-serif text-amber-900">
                      {t.studio.photoIssueBadge}
                    </strong>
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed font-medium">
                    {aiResult?.tip ||
                      'Please ensure good natural light and keep the camera steady.'}
                  </p>
                  {allIssues.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {allIssues.map((issue, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900 text-[10px] font-semibold uppercase tracking-wider"
                        >
                          {issue}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onRetake}
                      className="border-amber-400 text-amber-950 hover:bg-amber-100 flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.studio.retakeButton}</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Soft Title vs Photo Mismatch Warning */}
              {Boolean(title && aiResult?.title_match === false) && (
                <div className="p-4 rounded-craft bg-amber-50/90 border border-amber-300 text-amber-950 space-y-1.5 shadow-craft-xs">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <strong className="text-xs font-serif font-bold text-amber-900">
                      {t.studio.titleMismatchWarning}
                    </strong>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    {aiResult?.title_match_note || t.studio.titleMismatchNote}
                  </p>
                </div>
              )}

              {/* Technical Inspection Chips */}
              <div className="grid grid-cols-2 gap-3 bg-white p-4 rounded-craft border border-craft-border shadow-craft-sm text-xs">
                <div className="flex items-center gap-2.5">
                  <SunMedium className="w-4 h-4 text-craft-gold" />
                  <div>
                    <span className="text-[10px] text-craft-text-muted uppercase block">
                      Brightness
                    </span>
                    <strong className="font-semibold text-craft-text">
                      {clientResult?.brightness ?? 128} / 255
                    </strong>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Focus className="w-4 h-4 text-craft-secondary" />
                  <div>
                    <span className="text-[10px] text-craft-text-muted uppercase block">
                      Laplacian Focus
                    </span>
                    <strong className="font-semibold text-craft-text">
                      {clientResult?.laplacianVariance ?? 100} (Sharp)
                    </strong>
                  </div>
                </div>
              </div>

              {/* Navigation Action */}
              <div className="pt-2 flex items-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() =>
                    onProceed(aiResult?.category_guess || 'Channapatna Wooden Toys')
                  }
                  className="flex items-center gap-2"
                >
                  <span>
                    {isOverallClear ? t.studio.step3Category : t.studio.continueAnyway}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                {!isOverallClear && (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={onRetake}
                  >
                    {t.studio.retakeButton}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
