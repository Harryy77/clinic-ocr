"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  UploadCloud,
  Camera,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Sparkles,
  RefreshCw,
  Image as ImageIcon,
  Check,
  X,
  FileCheck,
} from "lucide-react";
import { analyzeImageQuality, preprocessPrescriptionImage, PreprocessOptions } from "@/lib/ocr/preprocess";
import { ImageQualityReport } from "@/types/prescription";
import { SAMPLE_PRESCRIPTIONS, SamplePrescription } from "@/lib/sample-data";
import { toast } from "sonner";

interface ImageUploaderProps {
  onImageReady: (data: {
    originalDataUrl: string;
    preprocessedDataUrl: string;
    qualityReport: ImageQualityReport;
    sampleData?: SamplePrescription;
  }) => void;
  isLoading?: boolean;
}

export function ImageUploader({ onImageReady, isLoading = false }: ImageUploaderProps) {
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [preprocessedImage, setPreprocessedImage] = React.useState<string | null>(null);
  const [qualityReport, setQualityReport] = React.useState<ImageQualityReport | null>(null);
  const [isAnalyzingQuality, setIsAnalyzingQuality] = React.useState(false);
  const [showPreprocessControls, setShowPreprocessControls] = React.useState(false);
  const [selectedSample, setSelectedSample] = React.useState<SamplePrescription | null>(null);

  const [options, setOptions] = React.useState<PreprocessOptions>({
    autoContrast: true,
    grayscale: true,
    adaptiveThreshold: false,
    sharpen: true,
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const cameraInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (JPG, JPEG, PNG).");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setSelectedSample(null);
      await processSelectedImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSampleSelect = async (sample: SamplePrescription) => {
    setSelectedSample(sample);
    await processSelectedImage(sample.imageSvg, sample);
    toast.info(`Selected "${sample.title}" sample prescription.`);
  };

  const processSelectedImage = async (dataUrl: string, sample?: SamplePrescription) => {
    try {
      setIsAnalyzingQuality(true);
      setSelectedImage(dataUrl);

      // 1. Analyze Quality (Phase 2 Smart Check)
      const report = await analyzeImageQuality(dataUrl);
      setQualityReport(report);

      // 2. Run Preprocessing Pipeline
      const { processedDataUrl } = await preprocessPrescriptionImage(dataUrl, options);
      setPreprocessedImage(processedDataUrl);

      onImageReady({
        originalDataUrl: dataUrl,
        preprocessedDataUrl: processedDataUrl,
        qualityReport: report,
        sampleData: sample || undefined,
      });
    } catch (err) {
      console.error("Error analyzing image:", err);
      toast.error("Failed to analyze image quality.");
    } finally {
      setIsAnalyzingQuality(false);
    }
  };

  const handleReprocess = async (newOptions: PreprocessOptions) => {
    if (!selectedImage) return;
    setOptions(newOptions);
    try {
      const { processedDataUrl } = await preprocessPrescriptionImage(selectedImage, newOptions);
      setPreprocessedImage(processedDataUrl);
      if (qualityReport) {
        onImageReady({
          originalDataUrl: selectedImage,
          preprocessedDataUrl: processedDataUrl,
          qualityReport,
          sampleData: selectedSample || undefined,
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setPreprocessedImage(null);
    setQualityReport(null);
    setSelectedSample(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      {/* 1-Click Sample Prescriptions Bar */}
      <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Quick Test: Select a Sample Prescription
            </span>
          </div>
          <span className="text-[11px] text-blue-700 font-medium">1-Click Instant Testing</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SAMPLE_PRESCRIPTIONS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSampleSelect(sample)}
              className={`p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between ${
                selectedSample?.id === sample.id
                  ? "border-blue-600 bg-blue-100/80 shadow-sm"
                  : "border-blue-200/70 bg-white hover:bg-blue-50 hover:border-blue-300"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-xs font-bold text-slate-900">{sample.title}</span>
                {selectedSample?.id === sample.id && (
                  <Check className="h-3.5 w-3.5 text-blue-600" />
                )}
              </div>
              <span className="text-[11px] text-slate-500 mt-1">{sample.doctorName}</span>
              <div className="flex flex-wrap gap-1 mt-2">
                {sample.tags.slice(0, 2).map((t) => (
                  <Badge key={t} variant="secondary" className="text-[10px] py-0 px-1.5">
                    {t}
                  </Badge>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Upload Dropzone / Camera */}
      {!selectedImage ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handleFileSelect(e.dataTransfer.files[0]);
            }
          }}
          className="relative rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center hover:border-blue-400 hover:bg-slate-50/50 transition-all cursor-pointer shadow-sm group"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
          />

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-110 group-hover:bg-blue-100 transition-all">
            <UploadCloud className="h-7 w-7" />
          </div>

          <h3 className="mt-4 text-base font-semibold text-slate-800">
            Upload Prescription Image
          </h3>
          <p className="mt-1.5 text-xs text-slate-500 max-w-sm mx-auto">
            Drag and drop your prescription photo here, or browse files (supports JPG, JPEG, PNG).
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs pointer-events-none"
            >
              <ImageIcon className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
              Browse Image
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                cameraInputRef.current?.click();
              }}
              className="text-xs"
            >
              <Camera className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
              Take Photo with Camera
            </Button>
          </div>
        </div>
      ) : (
        /* Image Preview & Smart Quality Check */
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <FileCheck className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-semibold text-slate-800">
                Prescription Image Ready
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPreprocessControls(!showPreprocessControls)}
                className="h-8 text-xs text-slate-600"
              >
                <Sliders className="h-3.5 w-3.5 mr-1.5" />
                Preprocessing Filters
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearImage}
                className="h-8 text-xs text-red-600 hover:bg-red-50"
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Remove
              </Button>
            </div>
          </div>

          {/* Smart Image Quality Check Banner (Phase 2) */}
          {qualityReport && (
            <div
              className={`rounded-xl p-3.5 border flex items-start space-x-3 transition-all ${
                qualityReport.status === "excellent"
                  ? "bg-emerald-50/60 border-emerald-200 text-emerald-900"
                  : qualityReport.status === "acceptable"
                  ? "bg-blue-50/60 border-blue-200 text-blue-900"
                  : "bg-amber-50/80 border-amber-300 text-amber-900"
              }`}
            >
              {qualityReport.status === "excellent" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-[11px]">
                    Smart Quality Check: {qualityReport.status.toUpperCase()}
                  </span>
                  <div className="flex items-center space-x-2 text-[11px]">
                    <span>Sharpness: {qualityReport.blurScore}%</span>
                    <span>•</span>
                    <span>Lighting: {qualityReport.brightnessScore}%</span>
                  </div>
                </div>

                {qualityReport.warnings.length > 0 ? (
                  <ul className="mt-1 list-disc list-inside space-y-0.5 text-amber-800">
                    {qualityReport.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-0.5 text-emerald-800">
                    Image resolution, contrast, and clarity are optimal for OCR recognition.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Preprocessing Controls Toggle */}
          {showPreprocessControls && (
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80 text-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">
                  Image Preprocessing Options
                </span>
                <span className="text-[11px] text-slate-500">
                  Improves Tesseract accuracy on faint ink
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.autoContrast}
                    onChange={(e) =>
                      handleReprocess({ ...options, autoContrast: e.target.checked })
                    }
                    className="rounded text-blue-600"
                  />
                  <span>Auto Contrast</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.grayscale}
                    onChange={(e) =>
                      handleReprocess({ ...options, grayscale: e.target.checked })
                    }
                    className="rounded text-blue-600"
                  />
                  <span>Grayscale Filter</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.sharpen}
                    onChange={(e) =>
                      handleReprocess({ ...options, sharpen: e.target.checked })
                    }
                    className="rounded text-blue-600"
                  />
                  <span>Edge Sharpening</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.adaptiveThreshold}
                    onChange={(e) =>
                      handleReprocess({
                        ...options,
                        adaptiveThreshold: e.target.checked,
                      })
                    }
                    className="rounded text-blue-600"
                  />
                  <span>Binary Threshold</span>
                </label>
              </div>
            </div>
          )}

          {/* Image Side-by-Side / Dual Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-900/5 p-2 flex flex-col items-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Original Image
              </span>
              <div className="max-h-[380px] w-full flex items-center justify-center overflow-auto rounded-lg bg-white">
                <img
                  src={selectedImage}
                  alt="Original Prescription"
                  className="max-h-[360px] object-contain rounded"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-900/5 p-2 flex flex-col items-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Preprocessed for Tesseract OCR
              </span>
              <div className="max-h-[380px] w-full flex items-center justify-center overflow-auto rounded-lg bg-white">
                <img
                  src={preprocessedImage || selectedImage}
                  alt="Preprocessed Prescription"
                  className="max-h-[360px] object-contain rounded filter contrast-125"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
