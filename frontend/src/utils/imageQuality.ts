/**
 * Client-side craft photograph quality analyzer.
 * Evaluates brightness and Laplacian variance (blur detection) on an offscreen HTML5 canvas.
 */

export interface QualityAnalysisResult {
  isClear: boolean;
  isBlurry: boolean;
  isTooDark: boolean;
  isOverexposed: boolean;
  brightness: number;
  laplacianVariance: number;
  issues: string[];
}

export const analyzeImageQualityClientSide = async (
  imageSource: File | string
): Promise<QualityAnalysisResult> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        // Scale down for rapid, memory-efficient inspection
        const targetWidth = 240;
        const scale = targetWidth / img.width;
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            isClear: true,
            isBlurry: false,
            isTooDark: false,
            isOverexposed: false,
            brightness: 128,
            laplacianVariance: 200,
            issues: [],
          });
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
        const data = imgData.data;
        const totalPixels = targetWidth * targetHeight;

        // 1. Brightness check (perceived luminance)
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

        const isBlurry = variance < 55;

        const issues: string[] = [];
        if (isBlurry) issues.push('blurry');
        if (isTooDark) issues.push('too_dark');
        if (isOverexposed) issues.push('overexposed');

        resolve({
          isClear: !isBlurry && !isTooDark && !isOverexposed,
          isBlurry,
          isTooDark,
          isOverexposed,
          brightness: Math.round(avgBrightness),
          laplacianVariance: Math.round(variance),
          issues,
        });
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      resolve({
        isClear: true,
        isBlurry: false,
        isTooDark: false,
        isOverexposed: false,
        brightness: 128,
        laplacianVariance: 100,
        issues: [],
      });
    };

    if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else {
      img.src = URL.createObjectURL(imageSource);
    }
  });
};
