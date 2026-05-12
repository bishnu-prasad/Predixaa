"use client";

import Link from "next/link";
import { ArrowLeft, BarChart2, ScanLine, ArrowRight, CheckCircle2, Zap, Brain } from "lucide-react";

export default function BreastCancerSelection() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] font-sans">
      <div className="max-w-5xl mx-auto px-6 pt-10 pb-24">

        {/* Back */}
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-teal-600 transition-colors mb-14"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Tools
        </Link>

        {/* Header */}
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-3">
            Breast Cancer
          </p>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight leading-tight">
            Select Analysis Mode
          </h1>
          <p className="mt-3 text-slate-500 text-base max-w-md mx-auto">
            Choose the diagnostic method that fits your available data.
          </p>
        </div>

        {/* ── Cards grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* ML Card */}
          <Link href="/breast/ml" className="group block">
            <div className="h-full bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300 overflow-hidden">

              {/* Card top visual area */}
              <div className="relative bg-gradient-to-br from-teal-50 to-slate-50 px-8 pt-10 pb-8 flex items-center justify-center min-h-[160px]">
                <div className="absolute top-4 right-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full shadow-sm">
                    ML
                  </span>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-teal-100 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <BarChart2 className="h-7 w-7 text-teal-600" />
                  </div>
                  <p className="text-xs font-semibold text-teal-600/70 uppercase tracking-widest">
                    Clinical Data
                  </p>
                </div>
              </div>

              {/* Card body */}
              <div className="px-8 py-6">
                <h2 className="text-xl font-bold text-slate-900 mb-2">
                  Clinical Data Analysis
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed mb-6">
                  Biopsy measurements & cell nucleus features for malignancy detection using ML classification.
                </p>

                {/* Feature list */}
                <ul className="space-y-2.5 mb-8">
                  {[
                    "30 cell nucleus parameters",
                    "SVM classification model",
                    "Malignancy probability score",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-teal-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                  <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-teal-400" /> Fast prediction
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 group-hover:gap-2.5 transition-all">
                    Start Analysis <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* DL Card */}
          <Link href="/breast/dl" className="group block">
            <div className="h-full bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300 overflow-hidden">

              {/* Card top visual area */}
              <div className="relative bg-gradient-to-br from-teal-50 to-slate-50 px-8 pt-10 pb-8 flex items-center justify-center min-h-[160px]">
                <div className="absolute top-4 right-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full shadow-sm">
                    DL · Advanced
                  </span>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-teal-100 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <ScanLine className="h-7 w-7 text-teal-600" />
                  </div>
                  <p className="text-xs font-semibold text-teal-600/70 uppercase tracking-widest">
                    Ultrasound / MRI
                  </p>
                </div>
              </div>

              {/* Card body */}
              <div className="px-8 py-6">
                <h2 className="text-xl font-bold text-slate-900 mb-2">
                  Ultrasound / MRI Scan
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed mb-6">
                  Upload breast ultrasound or MRI images for real-time visual analysis with saliency map highlights.
                </p>

                {/* Feature list */}
                <ul className="space-y-2.5 mb-8">
                  {[
                    "Deep learning image analysis",
                    "Saliency map visualization",
                    "Explainable AI tumor localization",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-teal-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                  <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5 text-teal-400" /> Explainable AI
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 group-hover:gap-2.5 transition-all">
                    Upload Scan <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </Link>

        </div>

        {/* Footnote */}
        <div className="mt-12 pt-8 border-t border-slate-100">
          <p className="text-xs text-slate-400 text-center">
            All predictions are generated locally. No patient data is stored.
          </p>
        </div>

      </div>
    </div>
  );
}