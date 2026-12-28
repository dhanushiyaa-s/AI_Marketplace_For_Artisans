/**
 * Client-side craft photograph quality analyzer.
 * Evaluates image loadability, valid format, resolution, brightness, and Laplacian focus variance.
 * Never falsifies success on errors.
 */

export type QualityStatus = 'passed' | 'needs_attention' | 'failed';

export interface QualityAnalysisResult {
  status: QualityStatus;
  isClear: boolean;
  isBlurry: boolean;
  isTooDark: boolean;
  isOverexposed: boolean;
  isLowResolution: boolean;
  isInvalidFormat: boolean;
  isError: boolean;
  width: number;
  height: number;
  brightness: number;
  laplacianVariance: number;
  issues: string[];
  errorMessage?: string;
  feedbackTip?: string;
}

const MIN_RECOMMENDED_DIMENSION = 250;
const VALID_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const analyzeImageQualityClientSide = async (
  imageSource: File | string
): Promise<QualityAnalysisResult> => {
  return new Promise((resolve) => {
    // 1. File format pre-check if a File instance is passed
    if (typeof imageSource !== 'string' && imageSource instanceof File) {
      if (imageSource.type && !VALID_MIME_TYPES.includes(imageSource.type.toLowerCase())) {
        resolve({
          status: 'failed',
          isClear: false,
          isBlurry: false,
          isTooDark: false,
          isOverexposed: false,
          isLowResolution: false,
          isInvalidFormat: true,
          isError: true,
          width: 0,
          height: 0,
          brightness: 0,
          laplacianVariance: 0,
          issues: ['invalid_format'],
          errorMessage: 'Unsupported image file type. Please upload a JPEG, PNG, or WEBP file.',
          feedbackTip: 'Standard photos taken with modern phones or digital cameras (JPEG, PNG, WEBP) are supported.',
        });
        return;
      }
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;

        if (width <= 0 || height <= 0) {
          resolve({
            status: 'failed',
            isClear: false,
            isBlurry: false,
            isTooDark: false,
            isOverexposed: false,
            isLowResolution: true,
            isInvalidFormat: false,
            isError: true,
            width,
            height,
            brightness: 0,
            laplacianVariance: 0,
            issues: ['invalid_dimensions'],
            errorMessage: 'Image contains invalid or zero dimensions.',
            feedbackTip: 'Please upload a valid photograph of your craft.',
          });
          return;
        }

        const isLowResolution = width < MIN_RECOMMENDED_DIMENSION || height < MIN_RECOMMENDED_DIMENSION;

        const canvas = document.createElement('canvas');
        // Scale down to 240px wide for rapid, memory-efficient inspection
        const targetWidth = 240;
        const scale = targetWidth / width;
        const targetHeight = Math.max(1, Math.round(height * scale));

        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            status: 'failed',
            isClear: false,
            isBlurry: false,
            isTooDark: false,
            isOverexposed: false,
            isLowResolution,
            isInvalidFormat: false,
            isError: true,
            width,
            height,
            brightness: 0,
            laplacianVariance: 0,
            issues: ['canvas_context_unavailable'],
            errorMessage: 'Canvas 2D rendering is unavailable on this device browser.',
            feedbackTip: 'Please verify hardware acceleration or try a modern browser.',
          });
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
        const data = imgData.data;
        const totalPixels = targetWidth * targetHeight;

        // 1. Brightness check (perceived luminance: 0.299 R + 0.587 G + 0.114 B)
        let totalLuminance = 0;
        const grayPixels = new Float32Array(totalPixels);

        for (let i = 0; i < totalPixels; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          grayPixels[i] = lum;
          totalLuminance += lum;
        }

        const avgBrightness = totalLuminance / totalPixels;
        const isTooDark = avgBrightness < 45;
        const isOverexposed = avgBrightness > 225;

        // 2. Blur check via Laplacian Variance
        // Kernel: [0, 1, 0; 1, -4, 1; 0, 1, 0]
        let laplacianSum = 0;
        let laplacianSqSum = 0;
        let validKernelPoints = 0;

        for (let y = 1; y < targetHeight - 1; y++) {
          for (let x = 1; x < targetWidth - 1; x++) {
            const idx = y * targetWidth + x;
            const top = grayPixels[(y - 1) * targetWidth + x];
            const bottom = grayPixels[(y + 1) * targetWidth + x];
            const left = grayPixels[y * targetWidth + (x - 1)];
            const right = grayPixels[y * targetWidth + (x + 1)];
            const center = grayPixels[idx];

            const laplace = top + bottom + left + right - 4 * center;
            laplacianSum += laplace;
            laplacianSqSum += laplace * laplace;
            validKernelPoints++;
          }
        }

        const meanLaplace = validKernelPoints > 0 ? laplacianSum / validKernelPoints : 0;
        const variance =
          validKernelPoints > 0
            ? laplacianSqSum / validKernelPoints - meanLaplace * meanLaplace
            : 0;

        const isBlurry = variance < 50;

        const issues: string[] = [];
        if (isBlurry) issues.push('blurry');
        if (isTooDark) issues.push('too_dark');
        if (isOverexposed) issues.push('overexposed');
        if (isLowResolution) issues.push('low_resolution');

        const isClear = !isBlurry && !isTooDark && !isOverexposed && !isLowResolution;

        let status: QualityStatus = 'passed';
        let feedbackTip = 'Photograph lighting and clarity look great for showcase.';

        if (isBlurry && isTooDark) {
          status = 'needs_attention';
          feedbackTip = 'Image appears dark and slightly blurry. Try photographing near a window with steady hands.';
        } else if (isBlurry) {
          status = 'needs_attention';
          feedbackTip = 'Image appears out of focus or shaken. Hold your phone steady and tap to focus.';
        } else if (isTooDark) {
          status = 'needs_attention';
          feedbackTip = 'Image appears too dark. Consider taking another photograph in brighter daylight.';
        } else if (isOverexposed) {
          status = 'needs_attention';
          feedbackTip = 'Image appears washed out or overexposed. Avoid harsh direct flash against glossy surfaces.';
        } else if (isLowResolution) {
          status = 'needs_attention';
          feedbackTip = `Image resolution is low (${width}x${height}px). Recommended minimum is ${MIN_RECOMMENDED_DIMENSION}x${MIN_RECOMMENDED_DIMENSION}px for patrons.`;
        }

        resolve({
          status,
          isClear,
          isBlurry,
          isTooDark,
          isOverexposed,
          isLowResolution,
          isInvalidFormat: false,
          isError: false,
          width,
          height,
          brightness: Math.round(avgBrightness),
          laplacianVariance: Math.round(variance),
          issues,
          feedbackTip,
        });
      } catch (err: any) {
        resolve({
          status: 'failed',
          isClear: false,
          isBlurry: false,
          isTooDark: false,
          isOverexposed: false,
          isLowResolution: false,
          isInvalidFormat: false,
          isError: true,
          width: 0,
          height: 0,
          brightness: 0,
          laplacianVariance: 0,
          issues: ['analysis_exception'],
          errorMessage: 'Image could not be analyzed. Please try uploading it again.',
          feedbackTip: 'An unexpected error occurred while parsing pixels: ' + (err?.message || 'unknown error'),
        });
      }
    };

    img.onerror = () => {
      resolve({
        status: 'failed',
        isClear: false,
        isBlurry: false,
        isTooDark: false,
        isOverexposed: false,
        isLowResolution: false,
        isInvalidFormat: false,
        isError: true,
        width: 0,
        height: 0,
        brightness: 0,
        laplacianVariance: 0,
        issues: ['load_failed'],
        errorMessage: 'Image could not be loaded. Please check the file and try again.',
        feedbackTip: 'Ensure the image file is not corrupted and is in a recognized image format.',
      });
    };

    if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else {
      img.src = URL.createObjectURL(imageSource);
    }
  });
};
