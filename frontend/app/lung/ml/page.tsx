"use client";

import { useState } from "react";
import axios from "axios";
import { Activity, AlertCircle, Loader2, CheckCircle2, FileText, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import MedicalDisclaimer from "@/components/MedicalDisclaimer";

export default function LungMLPrediction() {
  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    smoking: "",
    years_of_smoking: "",
    cigarettes_per_day: "",
    passive_smoking: "",
    air_pollution_exposure: "",
    occupational_exposure: "",
    family_history: "",
    chronic_cough: "",
    chest_pain: "",
    shortness_of_breath: "",
    fatigue: "",
    weight_loss: "",
    previous_lung_disease: "",
    lung_function: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ riskLevel: string; probability: number } | null>(null);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const hasEmpty = Object.values(formData).some((v) => v === "");
      if (hasEmpty) {
        setError("Please fill all required fields.");
        setLoading(false);
        return;
      }

      // STRICT PAYLOAD MATCHING SWAGGER UI (All Numbers)
      const payload = {
        age: Number(formData.age),
        gender: Number(formData.gender), 
        smoking: Number(formData.smoking), 
        years_of_smoking: Number(formData.years_of_smoking),
        cigarettes_per_day: Number(formData.cigarettes_per_day),
        passive_smoking: Number(formData.passive_smoking),
        air_pollution_exposure: Number(formData.air_pollution_exposure),
        occupational_exposure: Number(formData.occupational_exposure),
        family_history: Number(formData.family_history),
        chronic_cough: Number(formData.chronic_cough),
        chest_pain: Number(formData.chest_pain),
        shortness_of_breath: Number(formData.shortness_of_breath),
        fatigue: Number(formData.fatigue),
        weight_loss: Number(formData.weight_loss),
        previous_lung_disease: Number(formData.previous_lung_disease),
        lung_function: parseFloat(formData.lung_function),
      };

      // 🔥 FIX: Exact match with your .env.local (NEXT_PUBLIC_ML_API)
      const apiUrl = process.env.NEXT_PUBLIC_ML_API 
        ? `${process.env.NEXT_PUBLIC_ML_API}/api/v1/lung/predict` 
        : "http://127.0.0.1:8000/api/v1/lung/predict";

      const response = await axios.post(apiUrl, payload);

      // Backend ke "data" wrapper ko safely handle karna
      const resData = response.data.data ? response.data.data : response.data;

      setResult({
        riskLevel: resData.risk_level || "Unknown Risk",
        probability: resData.probability,
      });

    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.detail?.[0]?.msg || "An error occurred while predicting. Please check inputs.");
    } finally {
      setLoading(false);
    }
  };

  const renderBinarySelect = (name: keyof typeof formData, label: string) => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <select 
        required 
        name={name} 
        value={formData[name]} 
        onChange={handleChange} 
        className={`w-full bg-white border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm appearance-none ${
          !formData[name] ? "border-red-400 focus:ring-red-500/20" : "border-slate-200 focus:ring-teal-500/20 focus:border-teal-500"
        }`}
      >
        <option value="">Select...</option>
        <option value="1">Yes</option>
        <option value="0">No</option>
      </select>
    </div>
  );

  const renderNumberInput = (name: keyof typeof formData, label: string, placeholder: string, step: string = "1") => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <input 
        required 
        type="number" 
        step={step}
        name={name} 
        value={formData[name]} 
        onChange={handleChange} 
        className={`w-full bg-white border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm ${
          !formData[name] ? "border-red-400 focus:ring-red-500/20" : "border-slate-200 focus:ring-teal-500/20 focus:border-teal-500"
        }`} 
        placeholder={placeholder} 
      />
    </div>
  );

  const renderGenderSelect = () => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">Gender</label>
      <select 
        required 
        name="gender" 
        value={formData.gender} 
        onChange={handleChange} 
        className={`w-full bg-white border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm appearance-none ${
          !formData.gender ? "border-red-400 focus:ring-red-500/20" : "border-slate-200 focus:ring-teal-500/20 focus:border-teal-500"
        }`}
      >
        <option value="">Select...</option>
        <option value="1">Male</option>
        <option value="0">Female</option>
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex justify-start mb-6">
          <Link href="/lung" className="inline-flex items-center hover:text-teal-600 transition-colors text-sm text-slate-500 font-medium">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Selection
          </Link>
        </div>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Tabular Lung Cancer Analysis</h1>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Form Panel */}
          <div className="flex-1 bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8">
            <div className="mb-8 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Clinical & Lifestyle Parameters</h2>
                <p className="text-sm text-slate-500">Enter patient health metrics to generate a probability assessment.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Details */}
                {renderNumberInput("age", "Age", "e.g. 55")}
                {renderGenderSelect()}

                {/* Lifestyle & Exposure */}
                {renderBinarySelect("smoking", "Do you smoke?")}
                {renderNumberInput("years_of_smoking", "Years of Smoking", "e.g. 10")}
                {renderNumberInput("cigarettes_per_day", "Cigarettes/Day", "e.g. 5")}
                {renderBinarySelect("passive_smoking", "Passive Smoking")}
                {renderNumberInput("air_pollution_exposure", "Pollution Exp. (Scale 1-10)", "e.g. 5")}
                {renderBinarySelect("occupational_exposure", "Occupational Hazard")}
                {renderBinarySelect("family_history", "Family History")}

                {/* Symptoms */}
                {renderBinarySelect("chronic_cough", "Chronic Cough")}
                {renderBinarySelect("chest_pain", "Chest Pain")}
                {renderBinarySelect("shortness_of_breath", "Shortness of Breath")}
                {renderBinarySelect("fatigue", "Fatigue")}
                {renderBinarySelect("weight_loss", "Unexplained Weight Loss")}
                
                {/* Clinical History */}
                {renderBinarySelect("previous_lung_disease", "Prev. Lung Disease")}
                {renderNumberInput("lung_function", "Lung Function (FVC/FEV)", "e.g. 2.5", "0.1")}
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start text-red-700 text-sm mt-6">
                  <AlertCircle className="h-5 w-5 mr-3 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div className="pt-8 flex flex-col md:flex-row justify-end gap-4 mt-8 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      age: "", gender: "", smoking: "", years_of_smoking: "", cigarettes_per_day: "", passive_smoking: "", air_pollution_exposure: "", occupational_exposure: "", family_history: "", chronic_cough: "", chest_pain: "", shortness_of_breath: "", fatigue: "", weight_loss: "", previous_lung_disease: "", lung_function: "",
                    });
                    setResult(null);
                    setError("");
                  }}
                  className="mr-auto text-slate-500 hover:text-slate-700 text-sm font-medium flex items-center px-2"
                >
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={loading || Object.values(formData).some((v) => v === "")}
                  className="w-full md:w-auto bg-teal-500 hover:bg-teal-600 text-white font-medium py-3 px-8 rounded-xl transition-all shadow-sm shadow-teal-200 focus:ring-4 focus:ring-teal-100 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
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
                <p className="text-sm text-slate-400 text-center max-w-[250px] leading-relaxed">Fill out the clinical parameters and run analysis to see results.</p>
              </div>
            ) : (
              <>
                <div className={`border-2 rounded-[2rem] p-8 relative ${
                  result.riskLevel.toLowerCase().includes('high') 
                    ? 'border-red-400 bg-red-50/30' 
                    : result.riskLevel.toLowerCase().includes('moderate')
                    ? 'border-yellow-400 bg-yellow-50/30'
                    : 'border-teal-400 bg-teal-50/30'
                }`}>
                  <h3 className="text-slate-500 font-medium mb-8">Diagnostic Verdict</h3>
                  
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-6xl font-bold text-slate-900">
                      {Math.round(result.probability * 100)}
                    </span>
                    <span className="text-3xl font-bold text-slate-900">%</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 mb-10">Lung Cancer Probability</p>
                  
                  <div className="space-y-6">
                    <div className={`flex justify-between items-center pb-4 border-b ${
                      result.riskLevel.toLowerCase().includes('high') ? 'border-red-100' : result.riskLevel.toLowerCase().includes('moderate') ? 'border-yellow-100' : 'border-teal-100'
                    }`}>
                      <span className="text-slate-500">Confidence</span>
                      <span className="px-3 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-full shadow-sm">
                        {result.probability > 0.8 || result.probability < 0.2 ? 'High' : result.probability > 0.6 || result.probability < 0.4 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    
                    <div className={`flex justify-between items-center pb-4 border-b ${
                      result.riskLevel.toLowerCase().includes('high') ? 'border-red-100' : result.riskLevel.toLowerCase().includes('moderate') ? 'border-yellow-100' : 'border-teal-100'
                    }`}>
                      <span className="text-slate-500">Severity Indicator</span>
                      <span className={`flex items-center gap-1.5 font-semibold text-sm ${
                        result.riskLevel.toLowerCase().includes('high') ? 'text-red-600' : result.riskLevel.toLowerCase().includes('moderate') ? 'text-yellow-600' : 'text-teal-600'
                      }`}>
                        {result.riskLevel.toLowerCase().includes('high') || result.riskLevel.toLowerCase().includes('moderate') ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {result.riskLevel}
                      </span>
                    </div>
                    
                    <div className="mt-8 p-5 bg-white rounded-2xl text-sm text-slate-600 border border-slate-100 shadow-sm leading-relaxed">
                      {result.riskLevel.toLowerCase().includes('high') 
                        ? "Clinical parameters indicate an elevated risk. Immediate medical evaluation and screening is recommended."
                        : result.riskLevel.toLowerCase().includes('moderate')
                        ? "Clinical parameters indicate a moderate risk. Regular screening and lifestyle changes are advised."
                        : "Clinical parameters are within normal ranges. Low probability of lung cancer."}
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