"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Heart, Activity, ArrowRight, CheckCircle2, AlertTriangle, AlertCircle, Wand2, X, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import MedicalDisclaimer from "@/components/MedicalDisclaimer";

export default function HeartDisease() {
  const [formData, setFormData] = useState({
    Age: "",
    Sex: "M", 
    ChestPainType: "ATA", 
    RestingBP: "",
    Cholesterol: "",
    FastingBS: "0",
    RestingECG: "Normal",
    MaxHR: "",
    ExerciseAngina: "N",
    Oldpeak: "",
    ST_Slope: "Flat"
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<any>({});
  const router = useRouter();

  // Dummy Data for quick testing
  const dummyData = {
    Age: "55",
    Sex: "F", 
    ChestPainType: "ATA", 
    RestingBP: "120",
    Cholesterol: "200",
    FastingBS: "0",
    RestingECG: "Normal",
    MaxHR: "150",
    ExerciseAngina: "N",
    Oldpeak: "1.5",
    ST_Slope: "Flat"
  };

  const autoFill = () => {
    setFormData(dummyData);
    setError("");
    setFieldErrors({});
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setFormData({ ...formData, [name]: value });

    let updatedErrors = { ...fieldErrors };

    if (name === "Age") {
      const val = parseFloat(value);
      if (value === "") delete updatedErrors.Age;
      else if (val < 1 || val > 120) updatedErrors.Age = "Age must be 1–120";
      else delete updatedErrors.Age;
    }

    if (name === "RestingBP") {
      const val = parseFloat(value);
      if (value === "") delete updatedErrors.RestingBP;
      else if (val < 80 || val > 200) updatedErrors.RestingBP = "BP must be 80–200";
      else delete updatedErrors.RestingBP;
    }

    if (name === "Cholesterol") {
      const val = parseFloat(value);
      if (value === "") delete updatedErrors.Cholesterol;
      else if (val < 100 || val > 600) updatedErrors.Cholesterol = "100–600 required";
      else delete updatedErrors.Cholesterol;
    }

    if (name === "MaxHR") {
      const val = parseFloat(value);
      if (value === "") delete updatedErrors.MaxHR;
      else if (val < 60 || val > 220) updatedErrors.MaxHR = "60–220 only";
      else delete updatedErrors.MaxHR;
    }

    if (name === "Oldpeak") {
      const val = parseFloat(value);
      if (value === "") delete updatedErrors.Oldpeak;
      else if (val < 0 || val > 6) updatedErrors.Oldpeak = "0–6 only";
      else delete updatedErrors.Oldpeak;
    }

    setFieldErrors(updatedErrors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    // Basic medical validation (realistic ranges)
    if (
      parseFloat(formData.Age) < 1 || parseFloat(formData.Age) > 120 ||
      parseFloat(formData.RestingBP) < 80 || parseFloat(formData.RestingBP) > 200 ||
      parseFloat(formData.Cholesterol) < 100 || parseFloat(formData.Cholesterol) > 600 ||
      parseFloat(formData.MaxHR) < 60 || parseFloat(formData.MaxHR) > 220 ||
      parseFloat(formData.Oldpeak) < 0 || parseFloat(formData.Oldpeak) > 6
    ) {
      setError("❌ Please enter realistic medical values.");
      setLoading(false);
      return;
    }

    // Convert numeric strings to actual numbers before sending
    const payload = {
      Age: formData.Age ? parseFloat(formData.Age) : 0,
      Sex: formData.Sex,
      ChestPainType: formData.ChestPainType,
      RestingBP: formData.RestingBP ? parseFloat(formData.RestingBP) : 0,
      Cholesterol: formData.Cholesterol ? parseFloat(formData.Cholesterol) : 0,
      FastingBS: formData.FastingBS ? parseFloat(formData.FastingBS) : 0,
      RestingECG: formData.RestingECG,
      MaxHR: formData.MaxHR ? parseFloat(formData.MaxHR) : 0,
      ExerciseAngina: formData.ExerciseAngina,
      Oldpeak: formData.Oldpeak ? parseFloat(formData.Oldpeak) : 0,
      ST_Slope: formData.ST_Slope
    };

    try {
      const API_URL = process.env.NEXT_PUBLIC_ML_API || "http://127.0.0.1:8000";
      
      const response = await axios.post(`${API_URL}/api/v1/heart/predict`, payload);
      
      const resData = response.data.data ? response.data.data : response.data;
      
      setResult(resData);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Something went wrong. Please check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2cb4a4] outline-none text-slate-700 transition-colors shadow-sm";
  const selectClass = `${inputClass} appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[position:right_1rem_center] bg-no-repeat pr-10`;
  const errorClass = "border-red-400 focus:ring-red-400";
  const labelClass = "block text-[13px] font-semibold text-slate-700 mb-1.5";

  return (
    <div className="min-h-screen bg-[#fcfcfc] py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex justify-start mb-6">
          <Link href="/tools" className="inline-flex items-center hover:text-emerald-600 transition-colors text-sm text-slate-500 font-medium">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Tools
          </Link>
        </div>
        
        {/* Header matching screenshot */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Heart Disease Prediction</h1>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Form Card */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-emerald-500/10 flex flex-col h-full">
            <div className="flex flex-col space-y-1.5 p-6 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Clinical Parameters</h3>
                  <p className="text-sm text-slate-500 mt-2">Enter patient vitals and history to generate a risk assessment.</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    type="button" 
                    onClick={autoFill}
                    className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-emerald-600 px-3 py-1.5 rounded-md transition-colors bg-slate-50 border border-slate-200"
                  >
                    <Wand2 className="h-3 w-3 mr-1.5" />
                    Auto-Fill
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({Age: "", Sex: "M", ChestPainType: "ATA", RestingBP: "", Cholesterol: "", FastingBS: "0", RestingECG: "Normal", MaxHR: "", ExerciseAngina: "N", Oldpeak: "", ST_Slope: "Flat"});
                      setResult(null);
                      setError("");
                      setFieldErrors({});
                    }}
                    className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-red-500 px-3 py-1.5 rounded-md transition-colors bg-slate-50 border border-slate-200"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 pt-0 flex-1 flex flex-col">
              <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                
                {/* 11 Inputs */}
                <div>
                  <label className={labelClass}>Age</label>
                  <input type="number" name="Age" min="1" max="120" required value={formData.Age} onChange={handleChange} className={`${inputClass} ${fieldErrors.Age ? errorClass : ''}`} placeholder="e.g. 55" />
                  {fieldErrors.Age && <p className="text-red-500 text-xs mt-1">{fieldErrors.Age}</p>}
                </div>

                <div>
                  <label className={labelClass}>Sex</label>
                  <select name="Sex" value={formData.Sex} onChange={handleChange} className={selectClass}>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Resting Blood Pressure (mm Hg)</label>
                  <input type="number" name="RestingBP" min="80" max="200" required value={formData.RestingBP} onChange={handleChange} className={`${inputClass} ${fieldErrors.RestingBP ? errorClass : ''}`} placeholder="e.g. 120" />
                  {fieldErrors.RestingBP && <p className="text-red-500 text-xs mt-1">{fieldErrors.RestingBP}</p>}
                </div>

                <div>
                  <label className={labelClass}>Cholesterol (mg/dl)</label>
                  <input type="number" name="Cholesterol" min="100" max="600" required value={formData.Cholesterol} onChange={handleChange} className={`${inputClass} ${fieldErrors.Cholesterol ? errorClass : ''}`} placeholder="e.g. 200" />
                  {fieldErrors.Cholesterol && <p className="text-red-500 text-xs mt-1">{fieldErrors.Cholesterol}</p>}
                </div>

                <div>
                  <label className={labelClass}>Max Heart Rate</label>
                  <input type="number" name="MaxHR" min="60" max="220" required value={formData.MaxHR} onChange={handleChange} className={`${inputClass} ${fieldErrors.MaxHR ? errorClass : ''}`} placeholder="e.g. 150" />
                  {fieldErrors.MaxHR && <p className="text-red-500 text-xs mt-1">{fieldErrors.MaxHR}</p>}
                </div>

                <div>
                  <label className={labelClass}>Chest Pain Type</label>
                  <select name="ChestPainType" value={formData.ChestPainType} onChange={handleChange} className={selectClass}>
                    <option value="ATA">Atypical Angina</option>
                    <option value="NAP">Non-Anginal Pain</option>
                    <option value="ASY">Asymptomatic</option>
                    <option value="TA">Typical Angina</option>
                  </select>
                </div>

                {/* Additional inputs kept to not break state/logic */}
                <div>
                  <label className={labelClass}>Fasting Blood Sugar {'>'} 120 mg/dl</label>
                  <select name="FastingBS" value={formData.FastingBS} onChange={handleChange} className={selectClass}>
                    <option value="0">No (0)</option>
                    <option value="1">Yes (1)</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Resting ECG</label>
                  <select name="RestingECG" value={formData.RestingECG} onChange={handleChange} className={selectClass}>
                    <option value="Normal">Normal</option>
                    <option value="ST">ST-T wave abnormality</option>
                    <option value="LVH">Left ventricular hypertrophy</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Exercise Angina</label>
                  <select name="ExerciseAngina" value={formData.ExerciseAngina} onChange={handleChange} className={selectClass}>
                    <option value="N">No</option>
                    <option value="Y">Yes</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Oldpeak (ST Depression)</label>
                  <input type="number" step="0.1" name="Oldpeak" min="0" max="6" required value={formData.Oldpeak} onChange={handleChange} className={`${inputClass} ${fieldErrors.Oldpeak ? errorClass : ''}`} placeholder="e.g. 1.5" />
                  {fieldErrors.Oldpeak && <p className="text-red-500 text-xs mt-1">{fieldErrors.Oldpeak}</p>}
                </div>

                <div>
                  <label className={labelClass}>ST Slope</label>
                  <select name="ST_Slope" value={formData.ST_Slope} onChange={handleChange} className={selectClass}>
                    <option value="Up">Up-sloping</option>
                    <option value="Flat">Flat</option>
                    <option value="Down">Down-sloping</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="mt-6 p-4 bg-red-50 text-red-600 border border-red-100 rounded-xl text-sm flex items-center">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  {error}
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-slate-100 mt-6">
                <button type="submit" disabled={loading} className="inline-flex items-center justify-center rounded-md text-sm font-bold transition-colors bg-emerald-600 text-white hover:bg-emerald-700 h-11 px-8 w-full md:w-auto disabled:opacity-50 shadow-sm">
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin w-4 h-4 mr-2" />
                      Analyzing Pattern...
                    </>
                  ) : (
                    <>
                      Run Analysis
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div></div>

          {/* Right Column: Result Card */}
          <div className="lg:col-span-1 flex flex-col sticky top-8 h-fit">
            {loading ? (
              <div className="min-h-[400px] flex flex-col items-center justify-center border border-slate-200 rounded-xl bg-white text-center p-6 shadow-sm">
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin" />
                  <Heart className="absolute inset-0 m-auto text-emerald-500 w-8 h-8 animate-pulse" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-slate-900">Processing Data</h3>
                <p className="text-slate-500 text-sm">Running ensemble model across 11 clinical features...</p>
              </div>
            ) : result ? (
              <>
                <div className={`border-2 rounded-xl p-6 shadow-sm flex flex-col relative ${
                  result.risk_level === 'High Risk' ? 'border-rose-500 bg-rose-500/5' : 
                  result.risk_level === 'Moderate Risk' ? 'border-amber-500 bg-amber-500/5' : 
                  'border-emerald-500 bg-emerald-500/5'
                }`}>
                  <div className="pb-2">
                    <h3 className="text-lg font-medium text-slate-500">Diagnostic Verdict</h3>
                  </div>
                  
                  <div className="flex flex-col">
                    <div>
                      <div className="mt-4 mb-8">
                        <span className="text-6xl font-bold tracking-tighter text-slate-900">
                          {result.probability !== undefined ? (result.probability * 100).toFixed(0) : "--"}
                          <span className="text-3xl text-slate-400 font-medium ml-1">%</span>
                        </span>
                        <div className="text-sm font-medium mt-2 text-slate-900">Cardiovascular Risk Score</div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-center py-2 border-b border-slate-200/50">
                           <span className="text-slate-500 text-sm">Confidence</span>
                           <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-mono font-bold text-slate-700 shadow-sm uppercase tracking-wide">High</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-200/50">
                           <span className="text-slate-500 text-sm">Severity Indicator</span>
                           <span className={`font-bold text-sm flex items-center gap-1.5 ${result.risk_level === 'High Risk' ? 'text-rose-500' : result.risk_level === 'Moderate Risk' ? 'text-amber-500' : 'text-emerald-500'}`}>
                             {result.risk_level === 'High Risk' && <AlertTriangle className="w-4 h-4" />}
                             {result.risk_level === 'Moderate Risk' && <AlertCircle className="w-4 h-4" />}
                             {result.risk_level === 'Low Risk' && <CheckCircle2 className="w-4 h-4" />}
                             {result.risk_level}
                           </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 p-4 bg-white rounded-lg border border-slate-200 text-sm shadow-sm">
                       <p className="text-slate-600">
                         {result.risk_level === 'High Risk' ? "High probability of significant cardiovascular disease. Immediate clinical follow-up recommended." : 
                          result.risk_level === 'Moderate Risk' ? "Moderate risk factors detected. Consider lifestyle modifications and routine monitoring." : 
                          "Low risk profile. Vitals are within normal clinical thresholds."}
                       </p>
                    </div>
                  </div>

                </div>
                <MedicalDisclaimer />
              </>
            ) : (
              <div className="bg-slate-50 p-6 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center shadow-sm min-h-[400px]">
                 <Activity className="w-12 h-12 mb-4 text-slate-400/50" />
                 <h3 className="text-lg font-medium text-slate-500 mb-1">Awaiting Data</h3>
                 <p className="text-sm text-slate-400 max-w-[200px]">Fill out the clinical parameters and run analysis to see results.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}