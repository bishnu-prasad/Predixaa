"use client";

import {
  Activity,
  Heart,
  Shield,
  Cpu,
  ArrowLeft,
  Zap,
  Layers,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

/* ─────────────────────────────────────────────────────────── */
/*  Tiny helpers                                               */
/* ─────────────────────────────────────────────────────────── */

function SectionBadge({
  icon,
  color,
}: {
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className={`p-2 rounded-lg ${color} flex items-center justify-center`}>
      {icon}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Page                                                       */
/* ─────────────────────────────────────────────────────────── */

export default function DocumentationPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] py-16 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">

        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center text-sm font-semibold text-slate-400 hover:text-teal-600 transition-colors mb-10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        {/* ── Hero ── */}
        <div className="mb-16 animate-slide-up">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-4 leading-tight">
            Built for Real-World Diagnosis
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl leading-relaxed">
            A unified platform that combines multiple AI models to deliver fast,
            reliable health predictions.
          </p>
        </div>

        <div className="space-y-14">

          {/* ── How Predixa Works ── */}
          <section className="animate-slide-up delay-100">
            <div className="flex items-center gap-3 mb-6">
              <SectionBadge
                icon={<Cpu className="w-5 h-5 text-teal-600" />}
                color="bg-teal-50"
              />
              <h2 className="text-2xl font-bold text-slate-800">
                How Predixa Works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  icon: <Layers className="w-5 h-5 text-teal-600" />,
                  title: "Multi-Model Intelligence",
                  desc: "Combines multiple machine learning models into one unified system.",
                },
                {
                  icon: <Activity className="w-5 h-5 text-teal-600" />,
                  title: "Real-Time Predictions",
                  desc: "Get instant diagnostic insights from patient data.",
                },
                {
                  icon: <Zap className="w-5 h-5 text-teal-600" />,
                  title: "Fast & Scalable",
                  desc: "Designed for performance and real-world usage.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="p-2 bg-teal-50 rounded-lg w-fit mb-4">
                    {item.icon}
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1 text-base">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Diagnostic Models ── */}
          <section className="animate-slide-up delay-200">
            <div className="flex items-center gap-3 mb-6">
              <SectionBadge
                icon={<Heart className="w-5 h-5 text-rose-500" />}
                color="bg-rose-50"
              />
              <h2 className="text-2xl font-bold text-slate-800">
                Available Diagnostic Models
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: "Heart Disease Detection",
                  desc: "Assess cardiovascular risk using clinical data.",
                  dot: "bg-rose-400",
                },
                {
                  title: "Diabetes Risk Analysis",
                  desc: "Predict diabetes probability instantly.",
                  dot: "bg-amber-400",
                },
                {
                  title: "Lung Cancer Detection",
                  desc: "Detect patterns using deep learning.",
                  dot: "bg-teal-400",
                },
                {
                  title: "Breast Cancer Analysis",
                  desc: "Classify tumor types with ML models.",
                  dot: "bg-violet-400",
                },
              ].map((model) => (
                <div
                  key={model.title}
                  className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-start gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span
                    className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${model.dot}`}
                  />
                  <div>
                    <h3 className="font-bold text-slate-800 mb-0.5 text-sm">
                      {model.title}
                    </h3>
                    <p className="text-sm text-slate-500">{model.desc}</p>
                  </div>
                </div>
              ))}

              {/* Symptom card — full width */}
              <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-start gap-4 md:col-span-2 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <span className="mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 bg-sky-400" />
                <div>
                  <h3 className="font-bold text-slate-800 mb-0.5 text-sm">
                    Symptom-Based Diagnosis
                  </h3>
                  <p className="text-sm text-slate-500">
                    Input symptoms and get condition predictions.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ── Privacy First ── */}
          <section className="animate-slide-up delay-300">
            <div className="flex items-center gap-3 mb-6">
              <SectionBadge
                icon={<Shield className="w-5 h-5 text-blue-500" />}
                color="bg-blue-50"
              />
              <h2 className="text-2xl font-bold text-slate-800">
                Privacy First. Always.
              </h2>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <p className="text-slate-600 leading-relaxed">
                Your data is never stored. All predictions are processed
                securely in real-time, ensuring complete privacy.
              </p>
            </div>
          </section>

          {/* ── Why Predixa ── */}
          <section className="animate-slide-up delay-400">
            <div className="flex items-center gap-3 mb-6">
              <SectionBadge
                icon={<CheckCircle2 className="w-5 h-5 text-teal-600" />}
                color="bg-teal-50"
              />
              <h2 className="text-2xl font-bold text-slate-800">
                Why Predixa?
              </h2>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-50">
              {[
                "Faster than traditional workflows",
                "Multiple diagnoses in one platform",
                "Clean, simple interface",
                "Built for real-world usage",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 px-6 py-4 hover:bg-slate-50/60 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-500 flex-shrink-0" />
                  <span className="text-slate-700 font-medium text-sm">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* ── Bottom CTA ── */}
          <section className="animate-slide-up delay-500 flex flex-col items-center text-center pt-4 pb-6">
            <p className="text-slate-400 text-sm mb-5 tracking-wide uppercase font-semibold">
              Ready to get started?
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-7 py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              Start Diagnosis
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

        </div>
      </div>
    </div>
  );
}
