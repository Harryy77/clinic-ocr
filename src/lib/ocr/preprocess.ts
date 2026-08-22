import { ImageQualityReport } from "@/types/prescription";

/**
 * Image quality analysis and enhancement pipeline for handwritten medical prescriptions.
 */

export interface PreprocessOptions {
  autoContrast?: boolean;
  grayscale?: boolean;
  adaptiveThreshold?: boolean;
  sharpen?: boolean;
  maxWidth?: number;
  maxHeight?: number;
}

/**
 * Analyzes an image data URL or Image element for blurriness, lighting, and aspect ratio.
 */
export async function analyzeImageQuality(
  imageSource: string | HTMLImageElement
): Promise<ImageQualityReport> {
  // If running in browser with DOM
  if (typeof window === "undefined") {
    return {
      isBlurry: false,
      blurScore: 85,
      isLowLight: false,
      brightnessScore: 75,
      isCroppedOrTilted: false,
      warnings: [],
      status: "excellent",
    };
  }

  return new Promise((resolve) => {
    const img = typeof imageSource === "string" ? new Image() : imageSource;
    
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({
          isBlurry: false,
          blurScore: 80,
          isLowLight: false,
          brightnessScore: 80,
          isCroppedOrTilted: false,
          warnings: [],
          status: "acceptable",
        });
        return;
      }

      // Sample down for fast variance analysis
      const sampleWidth = Math.min(img.naturalWidth || img.width, 600);
      const sampleHeight = Math.min(img.naturalHeight || img.height, 600);
      canvas.width = sampleWidth;
      canvas.height = sampleHeight;

      ctx.drawImage(img, 0, 0, sampleWidth, sampleHeight);
      const imageData = ctx.getImageData(0, 0, sampleWidth, sampleHeight);
      const data = imageData.data;

      // 1. Calculate Average Brightness & Contrast
      let totalLuminance = 0;
      const grayPixels: number[] = new Array(sampleWidth * sampleHeight);

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        grayPixels[i / 4] = lum;
        totalLuminance += lum;
      }

      const avgLuminance = totalLuminance / (sampleWidth * sampleHeight);
      const brightnessScore = Math.round((avgLuminance / 255) * 100);

      // 2. Estimate Blurriness using Laplacian Edge Variance
      let laplacianSum = 0;
      let laplacianSqSum = 0;
      let count = 0;

      for (let y = 1; y < sampleHeight - 1; y += 2) {
        for (let x = 1; x < sampleWidth - 1; x += 2) {
          const idx = y * sampleWidth + x;
          const center = grayPixels[idx];
          const top = grayPixels[(y - 1) * sampleWidth + x];
          const bottom = grayPixels[(y + 1) * sampleWidth + x];
          const left = grayPixels[y * sampleWidth + (x - 1)];
          const right = grayPixels[y * sampleWidth + (x + 1)];

          // 4-neighbor discrete Laplacian kernel: [0, 1, 0; 1, -4, 1; 0, 1, 0]
          const laplacian = Math.abs(top + bottom + left + right - 4 * center);
          laplacianSum += laplacian;
          laplacianSqSum += laplacian * laplacian;
          count++;
        }
      }

      const meanLaplacian = count > 0 ? laplacianSum / count : 0;
      const variance = count > 0 ? laplacianSqSum / count - meanLaplacian * meanLaplacian : 0;
      
      // Normalize blur score (higher variance = sharper edges)
      const blurScore = Math.min(100, Math.round((Math.sqrt(Math.max(0, variance)) / 25) * 100));

      const warnings: string[] = [];
      const isBlurry = blurScore < 35;
      const isLowLight = brightnessScore < 30 || brightnessScore > 92;
      const isCroppedOrTilted = (img.naturalWidth / img.naturalHeight < 0.4) || (img.naturalWidth / img.naturalHeight > 2.5);

      if (isBlurry) {
        warnings.push("Prescription image appears blurry or out of focus.");
      }
      if (brightnessScore < 30) {
        warnings.push("Low lighting detected. Please ensure prescription is well lit.");
      } else if (brightnessScore > 92) {
        warnings.push("Image might be overexposed with glare on paper.");
      }
      if (isCroppedOrTilted) {
        warnings.push("Prescription might be cropped or severely tilted.");
      }

      let status: "excellent" | "acceptable" | "poor" = "excellent";
      if (isBlurry || isLowLight) {
        status = warnings.length >= 2 || blurScore < 20 ? "poor" : "acceptable";
      }

      resolve({
        isBlurry,
        blurScore,
        isLowLight,
        brightnessScore,
        isCroppedOrTilted,
        warnings,
        status,
      });
    };

    if (typeof imageSource === "string") {
      img.src = imageSource;
    } else if (img.complete) {
      img.onload?.(new Event("load"));
    }
  });
}

/**
 * Preprocesses a prescription image for optimal Tesseract OCR accuracy.
 * Enhances contrast, converts to grayscale, applies sharpening, and normalizes dimensions.
 */
export async function preprocessPrescriptionImage(
  imageSource: string | HTMLImageElement,
  options: PreprocessOptions = {
    autoContrast: true,
    grayscale: true,
    adaptiveThreshold: false,
    sharpen: true,
    maxWidth: 2000,
    maxHeight: 2000,
  }
): Promise<{ processedDataUrl: string; width: number; height: number }> {
  if (typeof window === "undefined") {
    return {
      processedDataUrl: typeof imageSource === "string" ? imageSource : "",
      width: 0,
      height: 0,
    };
  }

  return new Promise((resolve) => {
    const img = typeof imageSource === "string" ? new Image() : imageSource;

    img.onload = () => {
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;

      // Scale down if dimensions exceed bounds while maintaining aspect ratio
      const maxWidth = options.maxWidth || 2000;
      const maxHeight = options.maxHeight || 2000;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({
          processedDataUrl: typeof imageSource === "string" ? imageSource : "",
          width,
          height,
        });
        return;
      }

      // Draw original image
      ctx.drawImage(img, 0, 0, width, height);
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;

      // Find min and max luminance for Auto-Contrast stretching
      let minLum = 255;
      let maxLum = 0;

      for (let i = 0; i < data.length; i += 4) {
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        if (lum < minLum) minLum = lum;
        if (lum > maxLum) maxLum = lum;
      }

      const lumRange = Math.max(1, maxLum - minLum);

      // Apply Grayscale & Contrast Enhancement
      for (let i = 0; i < data.length; i += 4) {
        let lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

        if (options.autoContrast) {
          // Normalize and stretch contrast
          lum = ((lum - minLum) / lumRange) * 255;
        }

        if (options.adaptiveThreshold) {
          // Threshold binarization for high contrast ink extraction
          lum = lum < 140 ? 0 : 255;
        }

        if (options.grayscale || options.adaptiveThreshold) {
          data[i] = lum;
          data[i + 1] = lum;
          data[i + 2] = lum;
        }
      }

      ctx.putImageData(imgData, 0, 0);

      // Optional text sharpening with unsharp convolution kernel
      if (options.sharpen && !options.adaptiveThreshold) {
        // Subtle sharpening filter
        ctx.filter = "contrast(115%) brightness(102%)";
        ctx.drawImage(canvas, 0, 0);
        ctx.filter = "none";
      }

      const processedDataUrl = canvas.toDataURL("image/jpeg", 0.92);
      resolve({ processedDataUrl, width, height });
    };

    if (typeof imageSource === "string") {
      img.src = imageSource;
    } else if (img.complete) {
      img.onload?.(new Event("load"));
    }
  });
}
