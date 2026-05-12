"use client";

import { useState, useMemo } from "react";
import axios from "axios";
import { Activity, AlertCircle, AlertTriangle, Loader2, CheckCircle2, FlaskConical, X, Search, ArrowLeft, MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";


const ALL_SYMPTOMS = [
  'fever', 'cough', 'fatigue', 'headache', 'nausea', 'vomiting', 'diarrhea', 'muscle_pain', 
  'sore_throat', 'runny_nose', 'sneezing', 'chest_pain', 'shortness_of_breath', 'wheezing', 
  'joint_pain', 'abdominal_pain', 'skin_rash', 'itching', 'chills', 'sweating', 'weight_loss', 
  'dizziness', 'blurred_vision', 'excessive_thirst', 'frequent_urination', 'constipation', 
  'heartburn', 'bloating', 'jaundice', 'dark_urine', 'loss_of_appetite', 'back_pain', 
  'burning_urination', 'swelling', 'palpitations', 'pale_skin', 'dry_mouth', 'eye_redness', 
  'nasal_congestion', 'night_sweats', 'phlegm', 'weakness', 'loss_of_weight', 'dehydration_signs', 
  'chest_tightness'
];

// Formatting helper: "shortness_of_breath" -> "Shortness Of Breath"
const formatSymptomName = (symptom: string) => {
  return symptom.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

export default function SymptomChecker() {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  // Filter symptoms based on user search
  const filteredSymptoms = useMemo(() => {
    return ALL_SYMPTOMS.filter(s => 
      s.replace('_', ' ').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Toggle Selection
  const toggleSymptom = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSymptoms.length === 0) {
      setError("Please select at least one symptom from the list.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    // Payload EXACTLY matching backend schema {"symptoms": ["fever", "chest_pain"]}
    const payload = {
      symptoms: selectedSymptoms 
    };

    // 🔥 FIX: Exact match with your .env.local (NEXT_PUBLIC_ML_API)
    // 🔥 FIX: Exact match with your backend route (/api/v1/symptoms/predict)
    const apiUrl = process.env.NEXT_PUBLIC_ML_API 
      ? `${process.env.NEXT_PUBLIC_ML_API}/api/v1/symptoms/predict` 
      : "http://127.0.0.1:8000/api/v1/symptoms/predict";

    try {
      const response = await axios.post(apiUrl, payload);
      const resData = response.data.data ? response.data.data : response.data;

      if (resData.status === "error") {
        throw new Error(resData.message);
      }

      setResult({
        topPredictions: resData.top_predictions,
        matchedSymptoms: resData.matched_symptoms,
        ignoredSymptoms: resData.ignored_symptoms,
      });

    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.message || err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-10">
        
        <div className="flex justify-start mb-6">
          <Link href="/tools" className="inline-flex items-center hover:text-emerald-600 transition-colors text-sm text-slate-500 font-medium">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Tools
          </Link>
        </div>
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Symptom Checker</h1>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-stretch">
          
          {/* LEFT SIDE: Form */}
          <div className="lg:w-[60%] flex flex-col">
            <div className="bg-white rounded-xl shadow-lg border border-emerald-500/10 flex flex-col h-full">
              
              <div className="flex flex-col space-y-1.5 p-6 pb-4">
                <h3 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Clinical Narrative</h3>
                <p className="text-sm text-slate-500">Describe how the patient is feeling by searching and selecting symptoms.</p>
              </div>

              <div className="p-6 pt-0 flex-1 flex flex-col">
                <div className="flex flex-col h-full gap-6">
                  
                  {/* Select Symptoms (acting as Textarea) */}
                  <div className="space-y-4 flex-1">
                    <label className="text-base font-medium leading-none text-slate-900 block">Symptom Description</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Search symptoms..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                      />
                    </div>
                    {/* Selected symptoms (like the typed text) */}
                    <div className="min-h-[120px] bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap gap-2 content-start">
                      {selectedSymptoms.length === 0 ? (
                        <span className="text-sm text-slate-400 m-auto">No symptoms selected yet. Search and select below.</span>
                      ) : (
                        selectedSymptoms.map(symptom => (
                          <span key={symptom} className="inline-flex items-center bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full">
                            {formatSymptomName(symptom)}
                            <button type="button" onClick={() => toggleSymptom(symptom)} className="ml-1.5 focus:outline-none">
                              <X className="h-3 w-3 hover:text-emerald-900" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Common Tokens (Scrollable list instead of hardcoded pills) */}
                  <div>
                    <label className="text-xs text-slate-500 mb-3 block font-medium">Common Tokens (Click to append)</label>
                    <div className="max-h-48 overflow-y-auto pr-2 flex flex-wrap gap-2 custom-scrollbar">
                      {filteredSymptoms.map(symptom => {
                        const isSelected = selectedSymptoms.includes(symptom);
                        if (isSelected) return null; // Don't show already selected ones
                        return (
                          <button
                            key={symptom}
                            type="button"
                            onClick={() => toggleSymptom(symptom)}
                            className="inline-flex items-center bg-slate-100 text-slate-700 text-[13px] font-semibold px-3 py-1.5 rounded-md hover:bg-emerald-100 hover:text-emerald-800 transition-colors border border-slate-200 shadow-sm"
                          >
                            + {formatSymptomName(symptom)}
                          </button>
                        );
                      })}
                      {filteredSymptoms.length === 0 && (
                        <p className="text-sm text-slate-500 w-full text-center py-2">No matching symptoms found.</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Submit Button */}
                  <div className="pt-4 border-t border-slate-100 flex justify-end mt-auto">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={loading || selectedSymptoms.length === 0}
                      className="inline-flex items-center justify-center rounded-md text-sm font-bold transition-colors bg-emerald-600 text-white hover:bg-emerald-700 h-11 px-8 w-full md:w-auto disabled:opacity-50 shadow-sm"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="animate-spin h-4 w-4 mr-2" />
                          Parsing Narrative...
                        </>
                      ) : (
                        <>
                          Get Diagnosis 
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start text-red-700 mt-6">
                <AlertCircle className="h-5 w-5 mr-3 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* RIGHT SIDE: Ranked Conditions (Replit Style) */}
          <div className="lg:w-[40%] flex flex-col">
            {loading ? (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center border border-slate-200 rounded-3xl bg-white text-center p-6 shadow-sm">
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin" />
                  <MessageCircle className="absolute inset-0 m-auto text-emerald-500 w-8 h-8 animate-pulse" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-slate-900">Analyzing Input</h3>
                <p className="text-slate-500 text-sm">Extracting entities and mapping to medical knowledge graph...</p>
              </div>
            ) : !result ? (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-6 md:p-8 h-full shadow-sm flex flex-col items-center justify-center text-center min-h-[500px]">
                <Activity className="w-12 h-12 text-slate-400/50 mb-4" />
                <h3 className="text-lg font-medium text-slate-500 mb-1">Awaiting Data</h3>
                <p className="text-sm text-slate-400">Select symptoms and generate diagnosis to see ranked conditions here.</p>
              </div>
            ) : (
              <div className={`border-2 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col relative h-full ${
                result.topPredictions[0].confidence.toLowerCase().includes('high') ? 'border-rose-500 bg-rose-500/5' : 
                result.topPredictions[0].confidence.toLowerCase().includes('moderate') ? 'border-amber-500 bg-amber-500/5' : 
                'border-emerald-500 bg-emerald-500/5'
              }`}>
                
                {/* Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200/50">
                  <h2 className="text-lg font-medium text-slate-500">Ranked Conditions</h2>
                  <span className="text-[11px] font-mono bg-white text-slate-800 px-3 py-1 rounded-full border border-slate-200">Top {result.topPredictions.length}</span>
                </div>
                
                {/* Conditions List */}
                <div className="flex flex-col gap-4 relative z-10 flex-grow">
                  {result.topPredictions.map((pred: any, index: number) => {
                    const isHigh = pred.confidence.toLowerCase().includes('high');
                    const isMod = pred.confidence.toLowerCase().includes('moderate');
                    const borderColor = isHigh ? "border-l-rose-500" : isMod ? "border-l-amber-500" : "border-l-emerald-500";
                    const badgeIcon = isHigh ? <AlertTriangle className="h-3 w-3 mr-1.5 text-rose-500" /> : isMod ? <AlertCircle className="h-3 w-3 mr-1.5 text-amber-500" /> : <CheckCircle2 className="h-3 w-3 mr-1.5 text-emerald-500" />;
                    const badgeText = isHigh ? "high severity" : isMod ? "medium severity" : "low severity";
                    
                    return (
                      <div key={pred.disease} className={`bg-white rounded-xl p-4 border border-slate-200 border-l-[4px] ${borderColor} shadow-sm transition-all hover:-translate-y-1 hover:shadow-md relative overflow-hidden ${index === 0 ? 'ring-1 ring-emerald-500/20' : ''}`}>
                        
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-[14px] font-semibold text-slate-900 capitalize leading-tight pr-4">{pred.disease}</h4>
                          <span className={`text-[14px] font-bold font-mono ${isHigh ? 'text-rose-500' : isMod ? 'text-amber-500' : 'text-emerald-600'}`}>
                            {(pred.probability * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="inline-flex items-center bg-slate-100 rounded px-1.5 py-0.5">
                            {badgeIcon}
                            <span className="text-[10px] text-slate-600 font-medium">{badgeText}</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100 leading-relaxed">
                          {isHigh ? "Urgent medical evaluation and likely testing required." : isMod ? "Monitor symptoms. Schedule a consultation if conditions worsen." : "Rest, hydration, and over-the-counter symptom relief advised."}
                        </p>
                      </div>
                    )
                  })}
                </div>
                
                {/* Fake Toast */}
                <div className="mt-6 bg-white rounded-xl p-4 shadow-sm border border-slate-100 relative z-20 flex gap-4 items-start">
                  <div className="flex-1">
                    <h4 className="text-[13px] font-semibold text-slate-900 mb-1">Analysis Complete</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">Conditions mapped based on selected symptoms.</p>
                  </div>
                  <div className="bg-slate-200 text-slate-600 text-[10px] font-medium px-2 py-1 rounded-md shrink-0">
                    AI
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}