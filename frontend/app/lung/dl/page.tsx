"use client";

import { useState } from "react";
import axios from "axios";
import {
  UploadCloud,
  FileImage,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Activity,
  ScanLine,
} from "lucide-react";
import Link from "next/link";
import MedicalDisclaimer from "@/components/MedicalDisclaimer";

export default function LungDLPrediction() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 🔥 Updated state to match the new backend response fields
  const [result, setResult] = useState<{
    label: string;
    confidence: number;
    risk_level: string;
    probability: number;
    advice: string;
    original_img: string;
    gradcam_img: string | null;
  } | null>(null);

  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError("Image size is too large! Maximum allowed size is 5MB.");
        setFile(null);
        setPreviewUrl(null);
        return;
      }
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null);
      setError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload a CT Scan image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_DL_API
        ? `${process.env.NEXT_PUBLIC_DL_API}/api/v1/lung-dl/predict-image`
        : "http://127.0.0.1:8001/api/v1/lung-dl/predict-image";

      const response = await axios.post(apiUrl, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const resData = response.data.data ? response.data.data : response.data;

      if (resData.status === "error") {
        throw new Error(resData.message);
      }

      // 🔥 Mapping the new fields from your updated backend
      setResult({
        label: resData.label || resData.prediction, // Fallback if backend uses prediction
        confidence: resData.confidence,
        risk_level: resData.risk_level,
        probability: resData.probability,
        advice: resData.advice,
        original_img: resData.original_img,
        gradcam_img: resData.gradcam_img,
      });

    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "An error occurred while analyzing the image."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError("");
  };

  const isHighRisk = result?.risk_level === "High Risk";

  return (
    <div className="min-h-screen bg-white font-sans py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Back link */}
        <Link
          href="/lung"
          className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-teal-600 transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Selection
        </Link>

        {/* Page title */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-teal-50 rounded-xl">
              <FileImage className="h-5 w-5 text-teal-600" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              CT Scan Analysis 
            </h1>
          </div>
          <p className="text-sm text-slate-500 ml-11">
            Upload a CT scan. AI will detect cancerous nodules and highlight them using Grad-CAM.
          </p>
        </div>

        {/* ── Split layout ── */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* ── Left: Upload form ── */}
          <form
            onSubmit={handleSubmit}
            className="flex-1 min-w-0 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm"
          >
            {/* Dropzone */}
            <label
              className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                file
                  ? "border-teal-400 bg-teal-50/30"
                  : "border-slate-200 bg-slate-50 hover:border-teal-300 hover:bg-teal-50/20"
              }`}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {previewUrl && !result ? (
                  <img
                    src={previewUrl}
                    alt="CT Scan Preview"
                    className="h-48 object-contain rounded-lg shadow-sm"
                  />
                ) : (
                  <>
                    <UploadCloud className="w-12 h-12 text-slate-400 mb-3" />
                    <p className="mb-2 text-sm text-slate-600">
                      <span className="font-semibold text-teal-600">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-slate-400">PNG, JPG or JPEG (Max 5MB)</p>
                  </>
                )}
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/jpeg, image/png, image/jpg"
                onChange={handleFileChange}
              />
            </label>

            {/* Error */}
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-red-700 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            {/* 🔥 Explainable AI Heatmap Section (shown after result, inside left panel) */}
            {result && (
              <div className="mt-6 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                <h3 className="text-sm font-bold text-slate-700 mb-1 flex items-center gap-2">
                  <ScanLine className="h-4 w-4 text-teal-600" /> Explainable AI (Grad-CAM Heatmap)
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Warmer colors (red/yellow) indicate higher importance regions the AI focused on.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col items-center gap-1.5">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Original Scan (Pre-processed)
                    </p>
                    {result.original_img ? (
                      <img
                        src={result.original_img}
                        alt="Original"
                        className="w-full rounded-xl border border-slate-200 shadow-sm"
                      />
                    ) : (
                      <div className="w-full h-48 flex items-center justify-center bg-slate-100 rounded-xl text-slate-400 text-sm border border-slate-100">
                        Original scan unavailable
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <p className="text-xs font-semibold text-teal-600 uppercase tracking-wide">
                      AI Activation Heatmap
                    </p>
                    {result.gradcam_img ? (
                      <img
                        src={result.gradcam_img}
                        alt="Grad-CAM"
                        className="w-full rounded-xl border border-teal-200 shadow-md"
                      />
                    ) : (
                      <div className="w-full h-48 flex items-center justify-center bg-slate-100 rounded-xl text-slate-400 text-sm border border-slate-100 text-center px-4">
                        Heatmap could not be generated for this model.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 mt-6 pt-6 border-t border-slate-100">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Clear Image
              </button>
              <button
                type="submit"
                disabled={loading || !file}
                className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-medium py-2.5 px-6 rounded-xl transition-all shadow-sm shadow-teal-200 focus:ring-4 focus:ring-teal-100 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4" />
                    Processing Scan & Heatmap...
                  </>
                ) : (
                  <>
                    <ScanLine className="h-4 w-4" />
                    Generate AI Heatmap
                  </>
                )}
              </button>
            </div>
          </form>

          {/* ── Right: Verdict card (sticky) ── */}
          <div className="lg:w-[340px] shrink-0 sticky top-8 h-fit">
            {loading ? (
              <div className="min-h-[300px] border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center p-8 bg-slate-50/50">
                <div className="relative w-16 h-16 mb-4">
                  <div className="absolute inset-0 border-4 border-teal-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-teal-500 rounded-full border-t-transparent animate-spin" />
                </div>
                <p className="text-sm text-slate-500 text-center">Running deep learning analysis...</p>
              </div>
            ) : !result ? (
              <div className="min-h-[300px] border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center p-8 bg-slate-50/50">
                <Activity className="h-12 w-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">Awaiting CT Scan</h3>
                <p className="text-sm text-slate-400 text-center max-w-[220px] leading-relaxed">
                  Upload a CT scan image and generate the heatmap to see the verdict here.
                </p>
              </div>
            ) : (
              <div
                className={`border-2 rounded-[2rem] p-8 ${
                  isHighRisk
                    ? "border-red-400 bg-red-50/30"
                    : "border-teal-400 bg-teal-50/30"
                }`}
              >
                <h3 className="text-slate-500 font-medium mb-8">Diagnostic Verdict</h3>

                {/* Big confidence number */}
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-6xl font-bold text-slate-900">
                    {result.confidence}
                  </span>
                  <span className="text-3xl font-bold text-slate-900">%</span>
                </div>
                <p className="text-sm font-semibold text-slate-800 mb-10">AI Confidence</p>

                <div className="space-y-6">
                  {/* Label */}
                  <div className={`flex justify-between items-center pb-4 border-b ${isHighRisk ? "border-red-100" : "border-teal-100"}`}>
                    <span className="text-slate-500">Prediction</span>
                    <span
                      className={`flex items-center gap-1.5 font-semibold text-sm ${
                        isHighRisk ? "text-red-600" : "text-teal-600"
                      }`}
                    >
                      {isHighRisk
                        ? <AlertCircle className="h-4 w-4" />
                        : <CheckCircle2 className="h-4 w-4" />}
                      {result.label}
                    </span>
                  </div>

                  {/* Risk Level */}
                  <div className={`flex justify-between items-center pb-4 border-b ${isHighRisk ? "border-red-100" : "border-teal-100"}`}>
                    <span className="text-slate-500">Risk Level</span>
                    <span className="px-3 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-full shadow-sm">
                      {result.risk_level}
                    </span>
                  </div>

                  {/* Advice */}
                  {result.advice && (
                    <div className="mt-8 p-5 bg-white rounded-2xl text-sm text-slate-600 border border-slate-100 shadow-sm leading-relaxed">
                      {result.advice}
                    </div>
                  )}
                </div>
                <MedicalDisclaimer />
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}