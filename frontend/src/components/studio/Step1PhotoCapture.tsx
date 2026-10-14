import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, X, UploadCloud, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface Step1PhotoCaptureProps {
  selectedFile: File | null;
  previewUrl: string | null;
  onPhotoSelected: (file: File) => void;
  onClear: () => void;
  t: any;
}

export const Step1PhotoCapture: React.FC<Step1PhotoCaptureProps> = ({
  selectedFile,
  previewUrl,
  onPhotoSelected,
  onClear,
  t,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onPhotoSelected(file);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-craft-border pb-3">
        <h3 className="font-serif font-bold text-xl text-craft-text">
          {t.studio.step1Photo}
        </h3>
        <p className="text-xs text-craft-text-muted mt-1 leading-relaxed">
          {t.studio.uploadPhotoDesc}
        </p>
      </div>

      <div className="p-6 rounded-craft bg-craft-bg/50 border border-craft-border flex flex-col md:flex-row items-center gap-8">
        {/* Preview Frame */}
        <div className="w-56 h-56 rounded-craft bg-white border-2 border-dashed border-craft-border flex items-center justify-center overflow-hidden relative flex-shrink-0 shadow-craft-sm">
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="Captured craft creation"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={onClear}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-craft-sm focus-ring"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="text-center p-6 space-y-2">
              <Camera className="w-12 h-12 text-craft-primary/50 mx-auto" />
              <span className="text-xs text-craft-text-muted font-medium block">
                {t.studio.cameraPrompt}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons: Camera + Gallery */}
        <div className="flex-1 space-y-4 w-full">
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="p-4 rounded-craft border-2 border-craft-primary/40 bg-white hover:bg-craft-primary/5 text-craft-text transition-all text-left flex items-start gap-3 shadow-craft-sm focus-ring"
            >
              <div className="p-2.5 rounded-full bg-craft-primary-light text-craft-primary">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <strong className="block text-xs text-craft-primary font-bold">
                  {t.studio.takePhoto}
                </strong>
                <span className="text-[11px] text-craft-text-muted">
                  Instant camera snapshot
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
                  {t.studio.galleryUpload}
                </strong>
                <span className="text-[11px] text-craft-text-muted">
                  JPEG, PNG, or WEBP
                </span>
              </div>
            </button>
          </div>

          {selectedFile && (
            <div className="p-3 rounded-craft bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>
                Selected: <strong>{selectedFile.name}</strong> (
                {(selectedFile.size / 1024).toFixed(0)} KB)
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
