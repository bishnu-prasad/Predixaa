"use client";

import { useState } from "react";
import axios from "axios";
import { Activity, AlertCircle, Loader2, CheckCircle2, Droplets, Wand2, ArrowRight, ArrowLeft } from "lucide-react";
import Link from "next/link";
import MedicalDisclaimer from "@/components/MedicalDisclaimer";

export default function DiabetesPrediction() {
  const [formData, setFormData] = useState({
    gender: "Male",
    age: "",
    hypertension: "0",
    heart_disease: "0",
    bmi: "",
    HbA1c_level: "",
    blood_glucose_level: "",
    smoking_history: "never",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ riskLevel: string; probability: number } | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<any>({});
  const [history, setHistory] = useState<any[]>([]);

  // Dummy Data for testing
  const dummyData = {
    gender: "Male",
    age: "55",
    hypertension: "1",
    heart_disease: "0",
    bmi: "28.5",
    HbA1c_level: "6.8",
    blood_glucose_level: "160",
    smoking_history: "former",
  };

  const autoFill = () => {
    setFormData(dummyData);
    setFieldErrors({});
    setError("");
  };

  const isFormValid =
    formData.age &&
    formData.bmi &&
    formData.HbA1c_level &&
    formData.blood_glucose_level &&
    Object.keys(fieldErrors).length === 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setFormData({ ...formData, [name]: value });

    let errors = { ...fieldErrors };

    const val = parseFloat(value);

    if (value === "") {
      delete errors[name];
    } else {
      if (name === "age" && (val < 1 || val > 120)) {
        errors[name] = "Age must be 1–120";
      } else if (name === "blood_glucose_level" && (val < 70 || val > 300)) {
        errors[name] = "Glucose must be 70–300";
      } else if (name === "HbA1c_level" && (val < 4 || val > 15)) {
        errors[name] = "HbA1c must be 4–15";
      } else if (name === "bmi" && (val < 10 || val > 60)) {
        errors[name] = "BMI must be 10–60";
      } else {
        delete errors[name];
      }
    }

    setFieldErrors(errors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    // Required fields check
    if (
      !formData.age ||
      !formData.bmi ||
      !formData.HbA1c_level ||
      !formData.blood_glucose_level
    ) {
      setError("Please fill all required fields");
      setLoading(false);
      return;
    }

    // Existing validation errors
    if (Object.keys(fieldErrors).length > 0) {
      setError("Please fix validation errors first");
      setLoading(false);
      return;
    }

    try {
      // 🔥 FIX: Exact match with your .env.local (NEXT_PUBLIC_ML_API)
      const API_URL = process.env.NEXT_PUBLIC_ML_API || "http://127.0.0.1:8000";

      const payload = {
        gender: formData.gender === "Male" ? 1 : 0,
        age: Number(formData.age),
        hypertension: Number(formData.hypertension),
        heart_disease: Number(formData.heart_disease),
        bmi: Number(formData.bmi),
        HbA1c_level: Number(formData.HbA1c_level),
        blood_glucose_level: Number(formData.blood_glucose_level),
        smoking_history: formData.smoking_history,
      };

      console.log("🚀 PAYLOAD SENT:", payload);

      const response = await axios.post(`${API_URL}/api/v1/diabetes/predict`, payload);

      console.log("🔥 RESPONSE FROM BACKEND:", response.data);

      const newResult = {
        riskLevel: response.data.data?.risk_level || (response.data.data?.prediction === 1 ? "High Risk" : "Low Risk"),
        probability: response.data.data?.probability ?? 0,
        input: payload,
        time: new Date().toLocaleTimeString(),
      };

      const updatedHistory = [newResult, ...history].slice(0, 5);
      setHistory(updatedHistory);
      setResult(newResult);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "An error occurred while predicting. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex justify-start mb-6">
          <Link href="/tools" className="inline-flex items-center hover:text-teal-600 transition-colors text-sm text-slate-500 font-medium">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Tools
          </Link>
        </div>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Diabetes Risk Prediction</h1>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Form Panel */}
          <div className="flex-1 bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8">
            <div className="mb-8">
              <h2 className="text-lg font-bold text-slate-900">Metabolic Parameters</h2>
              <p className="text-sm text-slate-500">Enter patient health metrics to generate a probability assessment.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Inputs */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all shadow-sm appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[position:right_1rem_center] bg-no-repeat pr-10">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Age</label>
                  <input required type="number" name="age" value={formData.age} onChange={handleChange} className={`w-full bg-white border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm ${fieldErrors.age ? "border-red-500 focus:ring-red-500/20" : "border-slate-200 focus:ring-teal-500/20 focus:border-teal-500"}`} placeholder="e.g. 45" />
                  {fieldErrors.age && <p className="text-red-500 text-xs mt-1 absolute">{fieldErrors.age}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Hypertension</label>
                  <select name="hypertension" value={formData.hypertension} onChange={handleChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all shadow-sm appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[position:right_1rem_center] bg-no-repeat pr-10">
                    <option value="0">No</option>
                    <option value="1">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Heart Disease</label>
                  <select name="heart_disease" value={formData.heart_disease} onChange={handleChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all shadow-sm appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[position:right_1rem_center] bg-no-repeat pr-10">
                    <option value="0">No</option>
                    <option value="1">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">BMI</label>
                  <input required type="number" step="0.1" name="bmi" value={formData.bmi} onChange={handleChange} className={`w-full bg-white border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm ${fieldErrors.bmi ? "border-red-500 focus:ring-red-500/20" : "border-slate-200 focus:ring-teal-500/20 focus:border-teal-500"}`} placeholder="e.g. 25.5" />
                  {fieldErrors.bmi && <p className="text-red-500 text-xs mt-1 absolute">{fieldErrors.bmi}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">HbA1c Level</label>
                  <input required type="number" step="0.1" name="HbA1c_level" value={formData.HbA1c_level} onChange={handleChange} className={`w-full bg-white border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm ${fieldErrors.HbA1c_level ? "border-red-500 focus:ring-red-500/20" : "border-slate-200 focus:ring-teal-500/20 focus:border-teal-500"}`} placeholder="e.g. 5.7" />
                  {fieldErrors.HbA1c_level && <p className="text-red-500 text-xs mt-1 absolute">{fieldErrors.HbA1c_level}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Blood Glucose Level</label>
                  <input required type="number" name="blood_glucose_level" value={formData.blood_glucose_level} onChange={handleChange} className={`w-full bg-white border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm ${fieldErrors.blood_glucose_level ? "border-red-500 focus:ring-red-500/20" : "border-slate-200 focus:ring-teal-500/20 focus:border-teal-500"}`} placeholder="e.g. 120" />
                  {fieldErrors.blood_glucose_level && <p className="text-red-500 text-xs mt-1 absolute">{fieldErrors.blood_glucose_level}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Smoking History</label>
                  <select name="smoking_history" value={formData.smoking_history} onChange={handleChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all shadow-sm appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[position:right_1rem_center] bg-no-repeat pr-10">
                    <option value="never">Never</option>
                    <option value="former">Former</option>
                    <option value="ever">Ever</option>
                    <option value="not current">Not Current</option>
                  </select>
                </div>

              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start text-red-700 text-sm">
                  <AlertCircle className="h-5 w-5 mr-3 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={autoFill}
                  className="mr-auto text-slate-500 hover:text-slate-700 text-sm font-medium flex items-center gap-1.5 px-2"
                >
                  <Wand2 className="h-4 w-4" />
                  Auto-Fill Test Data
                </button>
                <button
                  type="submit"
                  disabled={loading || !isFormValid}
                  className="w-full md:w-auto bg-teal-500 hover:bg-teal-600 text-white font-medium py-3 px-6 rounded-xl transition-all shadow-sm shadow-teal-200 focus:ring-4 focus:ring-teal-100 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Run Analysis
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Result Panel */}
          <div className="flex-1 lg:max-w-[400px] xl:max-w-[450px] sticky top-8 h-fit">
            {!result ? (
              <div className="min-h-[400px] border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center p-8 bg-slate-50/50">
                <Activity className="h-12 w-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">Awaiting Data</h3>
                <p className="text-sm text-slate-400 text-center max-w-[250px] leading-relaxed">Fill out the metabolic parameters and run analysis to see results.</p>
              </div>
            ) : (
              <>
                <div className={`border-2 rounded-[2rem] p-8 relative ${
                  result.riskLevel.toLowerCase().includes('high') 
                    ? 'border-red-400 bg-red-50/30' 
                    : 'border-teal-400 bg-teal-50/30'
                }`}>
                  <h3 className="text-slate-500 font-medium mb-8">Diagnostic Verdict</h3>
                  
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-6xl font-bold text-slate-900">
                      {Math.round(result.probability * 100)}
                    </span>
                    <span className="text-3xl font-bold text-slate-900">%</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 mb-10">Diabetes Probability</p>
                  
                  <div className="space-y-6">
                    <div className={`flex justify-between items-center pb-4 border-b ${
                      result.riskLevel.toLowerCase().includes('high') ? 'border-red-100' : 'border-teal-100'
                    }`}>
                      <span className="text-slate-500">Confidence</span>
                      <span className="px-3 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-full shadow-sm">
                        {result.probability > 0.8 || result.probability < 0.2 ? 'High' : result.probability > 0.6 || result.probability < 0.4 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    
                    <div className={`flex justify-between items-center pb-4 border-b ${
                      result.riskLevel.toLowerCase().includes('high') ? 'border-red-100' : 'border-teal-100'
                    }`}>
                      <span className="text-slate-500">Severity Indicator</span>
                      <span className={`flex items-center gap-1.5 font-semibold text-sm ${
                        result.riskLevel.toLowerCase().includes('high') ? 'text-red-600' : 'text-teal-600'
                      }`}>
                        {result.riskLevel.toLowerCase().includes('high') ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {result.riskLevel}
                      </span>
                    </div>
                    
                    <div className="mt-8 p-5 bg-white rounded-2xl text-sm text-slate-600 border border-slate-100 shadow-sm leading-relaxed">
                      {result.riskLevel.toLowerCase().includes('high') 
                        ? "Metabolic parameters indicate an elevated risk. Immediate medical evaluation is recommended."
                        : "Metabolic parameters are within normal ranges. Low probability of diabetes."}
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