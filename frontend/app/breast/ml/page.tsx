"use client";

import { useState } from "react";
import axios from "axios";
import { Activity, AlertCircle, Loader2, CheckCircle2, ArrowLeft, Wand2, ArrowRight } from "lucide-react";
import Link from "next/link";
import MedicalDisclaimer from "@/components/MedicalDisclaimer";

const meanFeatures = ["mean_radius", "mean_texture", "mean_perimeter", "mean_area", "mean_smoothness", "mean_compactness", "mean_concavity", "mean_concave_points", "mean_symmetry", "mean_fractal_dimension"];
const errorFeatures = ["radius_error", "texture_error", "perimeter_error", "area_error", "smoothness_error", "compactness_error", "concavity_error", "concave_points_error", "symmetry_error", "fractal_dimension_error"];
const worstFeatures = ["worst_radius", "worst_texture", "worst_perimeter", "worst_area", "worst_smoothness", "worst_compactness", "worst_concavity", "worst_concave_points", "worst_symmetry", "worst_fractal_dimension"];

const dummyData = {
  mean_radius: "17.99", mean_texture: "10.38", mean_perimeter: "122.8", mean_area: "1001.0", mean_smoothness: "0.1184", mean_compactness: "0.2776", mean_concavity: "0.3001", mean_concave_points: "0.1471", mean_symmetry: "0.2419", mean_fractal_dimension: "0.07871",
  radius_error: "1.095", texture_error: "0.9053", perimeter_error: "8.589", area_error: "153.4", smoothness_error: "0.006399", compactness_error: "0.04904", concavity_error: "0.05373", concave_points_error: "0.01587", symmetry_error: "0.03003", fractal_dimension_error: "0.006193",
  worst_radius: "25.38", worst_texture: "17.33", worst_perimeter: "184.6", worst_area: "2019.0", worst_smoothness: "0.1622", worst_compactness: "0.6656", worst_concavity: "0.7119", worst_concave_points: "0.2654", worst_symmetry: "0.4601", worst_fractal_dimension: "0.1189"
};

export default function BreastMLPrediction() {
  const initialState = [...meanFeatures, ...errorFeatures, ...worstFeatures].reduce((acc, curr) => {
    acc[curr] = "";
    return acc;
  }, {} as Record<string, string>);

  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ riskLevel: string; probability: number } | null>(null);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const autoFill = () => { setFormData(dummyData); setError(""); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const hasEmpty = Object.values(formData).some((v) => v === "");
      if (hasEmpty) { setError("Please fill all 30 required fields."); setLoading(false); return; }

      const payload: Record<string, number> = {};
      Object.keys(formData).forEach(key => { payload[key] = parseFloat(formData[key]); });

      const apiUrl = process.env.NEXT_PUBLIC_ML_API
        ? `${process.env.NEXT_PUBLIC_ML_API}/api/v1/breast/predict`
        : "http://127.0.0.1:8000/api/v1/breast/predict";

      const response = await axios.post(apiUrl, payload);
      const resData = response.data.data ? response.data.data : response.data;
      if (resData.status === "error") throw new Error(resData.message);

      setResult({ riskLevel: resData.risk_level, probability: resData.probability });
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.detail?.[0]?.msg || err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const formatLabel = (key: string) => key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const isHigh = result?.riskLevel.includes('High');
  const isMod = result?.riskLevel.includes('Moderate');
  const borderColor = isHigh ? 'border-red-400 bg-red-50/30' : isMod ? 'border-yellow-400 bg-yellow-50/30' : 'border-teal-400 bg-teal-50/30';
  const textColor = isHigh ? 'text-red-600' : isMod ? 'text-yellow-600' : 'text-teal-600';
  const dividerColor = isHigh ? 'border-red-100' : isMod ? 'border-yellow-100' : 'border-teal-100';

  const renderGroup = (features: string[], title: string) => (
    <div className="mb-6">
      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">{title}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {features.map((feature) => (
          <div key={feature}>
            <label className="block text-[11px] font-medium text-slate-500 mb-1 truncate" title={formatLabel(feature)}>
              {formatLabel(feature)}
            </label>
            <input
              required
              type="number"
              step="any"
              name={feature}
              value={formData[feature]}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-800 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-50 transition-all placeholder:text-slate-300"
              placeholder="0.0"
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-sans py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/breast" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-teal-600 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Selection
          </Link>
          <button type="button" onClick={autoFill} className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors">
            <Wand2 className="h-4 w-4" /> Auto-Fill Test Data
          </button>
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Breast Cancer Clinical Analysis</h1>
          <p className="mt-1.5 text-sm text-slate-500">Enter the 30 cell nucleus characteristics from a Fine Needle Aspirate (FNA) digitized image.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* Left: Form */}
          <form onSubmit={handleSubmit} className="flex-1 min-w-0 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            {renderGroup(meanFeatures, "Mean Values")}
            <div className="h-px bg-slate-100 my-4" />
            {renderGroup(errorFeatures, "Standard Error Values")}
            <div className="h-px bg-slate-100 my-4" />
            {renderGroup(worstFeatures, "Worst (Largest) Values")}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-red-700 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /> <p>{error}</p>
              </div>
            )}

            <div className="flex gap-3 mt-6 pt-6 border-t border-slate-100">
              <button
                type="button"
                onClick={() => { setFormData(initialState); setResult(null); setError(""); }}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-medium py-2.5 px-6 rounded-xl transition-all shadow-sm shadow-teal-200 focus:ring-4 focus:ring-teal-100 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><Loader2 className="animate-spin h-4 w-4 mr-2" />Analyzing...</>
                ) : (
                  <>Run Analysis <ArrowRight className="h-4 w-4 ml-2" /></>
                )}
              </button>
            </div>
          </form>

          {/* Right: Verdict Card */}
          <div className="lg:w-[340px] shrink-0 sticky top-8 h-fit">
            {loading ? (
              <div className="min-h-[300px] border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center p-8 bg-slate-50/50">
                <div className="relative w-16 h-16 mb-4">
                  <div className="absolute inset-0 border-4 border-teal-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-teal-500 rounded-full border-t-transparent animate-spin" />
                </div>
                <p className="text-sm text-slate-500 text-center">Running clinical analysis...</p>
              </div>
            ) : !result ? (
              <div className="min-h-[300px] border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center p-8 bg-slate-50/50">
                <Activity className="h-12 w-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">Awaiting Data</h3>
                <p className="text-sm text-slate-400 text-center max-w-[220px] leading-relaxed">Fill in the clinical parameters and run analysis to see results.</p>
              </div>
            ) : (
              <>
                <div className={`border-2 rounded-[2rem] p-8 ${borderColor}`}>
                  <h3 className="text-slate-500 font-medium mb-8">Diagnostic Verdict</h3>

                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-6xl font-bold text-slate-900">{Math.round(result.probability * 100)}</span>
                    <span className="text-3xl font-bold text-slate-900">%</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 mb-10">Malignancy Probability</p>

                  <div className="space-y-6">
                    <div className={`flex justify-between items-center pb-4 border-b ${dividerColor}`}>
                      <span className="text-slate-500">Confidence</span>
                      <span className="px-3 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-full shadow-sm">
                        {result.probability > 0.8 || result.probability < 0.2 ? 'High' : result.probability > 0.6 || result.probability < 0.4 ? 'Medium' : 'Low'}
                      </span>
                    </div>

                    <div className={`flex justify-between items-center pb-4 border-b ${dividerColor}`}>
                      <span className="text-slate-500">Severity Indicator</span>
                      <span className={`flex items-center gap-1.5 font-semibold text-sm ${textColor}`}>
                        {isHigh || isMod ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                        {result.riskLevel}
                      </span>
                    </div>

                    <div className="mt-8 p-5 bg-white rounded-2xl text-sm text-slate-600 border border-slate-100 shadow-sm leading-relaxed">
                      {isHigh
                        ? "High malignancy probability detected. Immediate oncological evaluation is strongly recommended."
                        : isMod
                        ? "Moderate indicators detected. Further imaging and clinical review is advised."
                        : "Clinical parameters suggest benign characteristics. Low probability of malignancy."}
                    </div>
                  </div>
                </div>
                <MedicalDisclaimer />
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}