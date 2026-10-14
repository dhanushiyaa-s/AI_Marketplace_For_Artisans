import React from 'react';
import { Upload, X, Image as ImageIcon, AlertCircle, CheckCircle2 } from 'lucide-react';

interface Step1PhotoUploadProps {
  selectedImageFile: File | null;
  imagePreviewUrl: string | null;
  imageUrlInput: string;
  onFileSelect: (file: File) => void;
  onUrlChange: (url: string) => void;
  onClearImage: () => void;
  labels: {
    title: string;
    description: string;
    chooseFile: string;
    orPasteUrl: string;
  };
}

export const Step1PhotoUpload: React.FC<Step1PhotoUploadProps> = ({
  selectedImageFile,
  imagePreviewUrl,
  imageUrlInput,
  onFileSelect,
  onUrlChange,
  onClearImage,
  labels,
}) => {
  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <div className="border-b border-craft-border/60 pb-3">
        <h3 className="font-serif font-bold text-lg text-craft-text">
          {labels.title}
        </h3>
        <p className="text-xs text-craft-text-muted mt-1 leading-relaxed">
          {labels.description}
        </p>
      </div>

      {/* Main Upload Box */}
      <div className="p-6 rounded-craft bg-craft-bg/40 border border-craft-border flex flex-col sm:flex-row items-center gap-6">
        {/* Preview Frame */}
        <div className="w-44 h-44 rounded-craft bg-white border border-craft-border flex items-center justify-center overflow-hidden relative flex-shrink-0 shadow-craft-sm">
          {imagePreviewUrl ? (
            <>
              <img src={imagePreviewUrl} alt="Artisan creation preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={onClearImage}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-craft-sm focus-ring"
                title="Remove photo"
                aria-label="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : imageUrlInput ? (
            <>
              <img src={imageUrlInput} alt="Artisan creation preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={onClearImage}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-craft-sm focus-ring"
                title="Remove photo"
                aria-label="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="text-center p-4">
              <ImageIcon className="w-12 h-12 text-craft-text-muted/40 mx-auto mb-2" />
              <span className="text-[11px] text-craft-text-muted uppercase font-bold tracking-wider block">
                No Photo Yet
              </span>
            </div>
          )}
        </div>

        {/* Input Controls */}
        <div className="flex-1 space-y-3.5 w-full">
          <label className="inline-flex items-center gap-2.5 px-4 py-3 rounded-craft border border-craft-border bg-white text-xs font-semibold text-craft-text cursor-pointer hover:bg-craft-subtle shadow-craft-sm focus-ring">
            <Upload className="w-4 h-4 text-craft-primary" />
            <span>{labels.chooseFile}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onFileSelect(file);
                }
              }}
            />
          </label>

          {selectedImageFile && (
            <div className="text-xs text-craft-secondary font-medium flex items-center gap-1.5 bg-emerald-50 p-2 rounded-craft border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
              <span>
                Selected: <strong>{selectedImageFile.name}</strong> ({(selectedImageFile.size / 1024).toFixed(0)} KB)
              </span>
            </div>
          )}

          <div className="pt-1">
            <span className="text-[11px] text-craft-text-muted block mb-1">
              {labels.orPasteUrl}
            </span>
            <input
              type="url"
              placeholder="https://example.com/artisan-photo.jpg"
              value={imageUrlInput}
              onChange={(e) => onUrlChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus:outline-none focus:border-craft-primary focus-ring"
            />
          </div>
        </div>
      </div>

      {/* Artisan Photography Best Practices */}
      <div className="bg-amber-50/70 p-4 rounded-craft border border-amber-200/80 text-xs text-amber-950 space-y-1.5">
        <strong className="block font-serif text-amber-900">Tips for Authentic Craft Photography:</strong>
        <ul className="list-disc list-inside space-y-1 text-amber-900/90 text-[11px]">
          <li>Use soft natural sunlight from a window to capture true organic dyes and lacquer hues.</li>
          <li>Photograph the product against a neutral background without synthetic stock filters.</li>
          <li>Capture close-ups of hand-turned wood grain, silver inlay joints, or handloom weaves.</li>
        </ul>
      </div>
    </div>
  );
};
