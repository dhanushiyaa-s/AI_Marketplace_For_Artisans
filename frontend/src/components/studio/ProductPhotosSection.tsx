import React, { useState, useRef } from 'react';
import {
  Camera,
  UploadCloud,
  X,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  SunMedium,
  Focus,
  Maximize2,
  Image as ImageIcon,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { CameraCaptureModal } from './CameraCaptureModal';
import type { QualityAnalysisResult, QualityStatus } from '../../utils/imageQuality';

interface ProductPhotosSectionProps {
  selectedFile: File | null;
  previewUrl: string | null;
  qualityResult: QualityAnalysisResult | null;
  qualityStatus: 'not_checked' | 'checking' | 'passed' | 'needs_attention' | 'failed';
  onPhotoSelected: (file: File) => void;
  onClear: () => void;
  onRetryQualityCheck: () => void;
  t: any;
}

export const ProductPhotosSection: React.FC<ProductPhotosSectionProps> = ({
  selectedFile,
  previewUrl,
  qualityResult,
  qualityStatus,
  onPhotoSelected,
  onClear,
  onRetryQualityCheck,
  t,
}) => {
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPhotoSelected(file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-craft-border pb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-serif font-bold text-lg text-craft-text flex items-center gap-2">
            <Camera className="w-5 h-5 text-craft-primary" />
            <span>{t.studio.sectionPhotos || 'Product Photos'}</span>
          </h3>
          <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
            {t.studio.uploadPhotoDesc || 'Upload genuine photographs of your handcrafted item. No stock images or digital renders.'}
          </p>
        </div>

        {previewUrl && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => galleryInputRef.current?.click()}
              className="text-xs"
            >
              {t.studio.replacePhoto || 'Replace photo'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClear}
              className="text-xs text-red-700 border-red-200 hover:bg-red-50"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              {t.studio.removePhoto || 'Remove'}
            </Button>
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Preview Frame */}
        <div className="w-full aspect-4/3 rounded-craft bg-craft-bg/60 border-2 border-dashed border-craft-border flex items-center justify-center overflow-hidden relative shadow-craft-sm">
          {previewUrl ? (
            <div className="relative w-full h-full group bg-black/5 flex items-center justify-center">
              <img
                src={previewUrl}
                alt="Uploaded craft creation"
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={onClear}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-craft-sm focus-ring opacity-90 hover:opacity-100 transition-opacity"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
              {selectedFile && (
                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-black/60 text-white text-[11px] backdrop-blur-xs font-mono">
                  {(selectedFile.size / 1024).toFixed(0)} KB
                </div>
              )}
            </div>
          ) : (
            <div className="text-center p-8 space-y-3">
              <div className="w-14 h-14 rounded-full bg-craft-subtle border border-craft-border flex items-center justify-center mx-auto text-craft-text-muted">
                <ImageIcon className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <strong className="block text-xs font-semibold text-craft-text">
                  {t.studio.noPhotoUploaded || 'No product photo uploaded yet'}
                </strong>
                <p className="text-[11px] text-craft-text-muted max-w-xs mx-auto">
                  {t.studio.cameraInstruction || 'Take an authentic, well-lit photo of your craft creation using camera or gallery.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Action Controls & Real Quality Inspection */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsCameraModalOpen(true)}
              className="p-4 rounded-craft border-2 border-craft-primary/40 bg-white hover:bg-craft-primary/5 text-craft-text transition-all text-left flex items-start gap-3 shadow-craft-sm focus-ring"
            >
              <div className="p-2.5 rounded-full bg-craft-primary-light text-craft-primary">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <strong className="block text-xs text-craft-primary font-bold">
                  {t.studio.useCamera || 'Use Camera'}
                </strong>
                <span className="text-[11px] text-craft-text-muted">
                  Interactive camera preview
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="p-4 rounded-craft border border-craft-border bg-white hover:bg-craft-subtle text-craft-text transition-all text-left flex items-start gap-3 shadow-craft-sm focus-ring"
            >
              <div className="p-2.5 rounded-full bg-craft-gold-light text-yellow-900">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-craft-text">
                  {t.studio.galleryUpload || 'Upload from Gallery'}
                </strong>
                <span className="text-[11px] text-craft-text-muted">
                  JPEG, PNG, or WEBP
                </span>
              </div>
            </button>
          </div>

          {/* Local Quality Analysis Status */}
          {previewUrl && (
            <div className="p-4 rounded-craft bg-white border border-craft-border shadow-craft-xs space-y-3">
              <div className="flex items-center justify-between border-b border-craft-border/60 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-craft-text-muted">
                  Local Photograph Quality Check
                </span>
                <span className="text-[10px] text-craft-text-muted">
                  Client-side evaluation
                </span>
              </div>

              {qualityStatus === 'checking' && (
                <div className="flex items-center gap-2.5 text-xs text-craft-primary py-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-craft-primary" />
                  <span>Analyzing image clarity, illumination, and focus...</span>
                </div>
              )}

              {qualityStatus === 'passed' && (
                <div className="space-y-2">
                  <div className="p-3 rounded-craft bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-semibold">
                        {t.studio.photoClearBadge || 'Crystal Clear & Well Lit'}
                      </strong>
                      <span className="text-[11px] text-emerald-800">
                        {qualityResult?.feedbackTip || 'Photograph lighting and clarity look great for showcase.'}
                      </span>
                    </div>
                  </div>

                  {qualityResult && (
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="p-2 rounded bg-craft-bg/70 border border-craft-border/60">
                        <span className="text-[10px] text-craft-text-muted block">Luminance</span>
                        <strong className="text-xs font-bold text-craft-text">
                          {qualityResult.brightness} / 255
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-craft-bg/70 border border-craft-border/60">
                        <span className="text-[10px] text-craft-text-muted block">Laplacian Focus</span>
                        <strong className="text-xs font-bold text-craft-text">
                          {qualityResult.laplacianVariance} (Sharp)
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-craft-bg/70 border border-craft-border/60">
                        <span className="text-[10px] text-craft-text-muted block">Dimensions</span>
                        <strong className="text-xs font-bold text-craft-text">
                          {qualityResult.width}x{qualityResult.height}
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {qualityStatus === 'needs_attention' && (
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-craft bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-semibold text-amber-900">
                          {t.studio.photoIssueBadge || 'Photo Needs Adjustment'}
                        </strong>
                        <p className="text-[11px] text-amber-900 mt-0.5">
                          {qualityResult?.feedbackTip || 'Please ensure good natural light and keep the camera steady.'}
                        </p>
                      </div>
                    </div>

                    {qualityResult?.issues && qualityResult.issues.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {qualityResult.issues.map((issue, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[10px] font-bold uppercase tracking-wider"
                          >
                            {issue.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsCameraModalOpen(true)}
                      className="text-xs border-amber-400 text-amber-950 hover:bg-amber-100"
                    >
                      <Camera className="w-3.5 h-3.5 mr-1" />
                      {t.studio.retakeButton || 'Retake Photo'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => galleryInputRef.current?.click()}
                      className="text-xs"
                    >
                      Choose Different Photo
                    </Button>
                  </div>
                </div>
              )}

              {qualityStatus === 'failed' && (
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-craft bg-red-50 border border-red-200 text-xs text-red-900 space-y-1.5">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-semibold">
                          Image Inspection Failed
                        </strong>
                        <p className="text-[11px] text-red-800 mt-0.5">
                          {qualityResult?.errorMessage || 'Image could not be loaded or analyzed. Please try uploading it again.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onRetryQualityCheck}
                      className="text-xs flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Retry Analysis
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => galleryInputRef.current?.click()}
                      className="text-xs"
                    >
                      Upload Another File
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Camera Modal */}
      <CameraCaptureModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onPhotoCaptured={onPhotoSelected}
        onFallbackToUpload={() => galleryInputRef.current?.click()}
        t={t}
      />
    </div>
  );
};
