"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { HeartPulse, Droplets, ScanLine, Microscope, Stethoscope, Loader2, ArrowRight } from "lucide-react";

export default function ToolsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [loadingTool, setLoadingTool] = useState<string | null>(null);

  const handleNavigation = (path: string, name: string) => {
    setLoadingTool(name);
    router.push(path);
  };
  
  const tools = [
    { name: "Symptom Checker", path: "/symptoms", icon: <Stethoscope className="w-8 h-8 text-emerald-500" />, desc: "Identify potential diseases based on your symptoms." },
    { name: "Heart Disease", path: "/heart", icon: <HeartPulse className="w-8 h-8 text-rose-500" />, desc: "Predict heart disease risk using clinical data." },
    { name: "Diabetes Prediction", path: "/diabetes", icon: <Droplets className="w-8 h-8 text-red-500" />, desc: "Assess diabetes risk based on health metrics." },
    { name: "Lung Cancer", path: "/lung", icon: <ScanLine className="w-8 h-8 text-cyan-500" />, desc: "Detect lung cancer nodules directly from CT scans." },
    { name: "Breast Cancer", path: "/breast", icon: <Microscope className="w-8 h-8 text-pink-500" />, desc: "Analyze breast mass features for malignancy." },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans flex flex-col">

      {/* Background ambient light */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl from-teal-50 to-emerald-50 rounded-full mix-blend-multiply filter blur-[120px] opacity-60 -z-10 pointer-events-none"></div>

      {/* Tools Section */}
      <main className="max-w-6xl mx-auto py-24 px-6 relative z-10 flex-grow">
        
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight leading-snug mb-4">Diagnostic Tools</h2>
          <p className="text-lg text-slate-500 font-normal max-w-2xl mx-auto leading-relaxed">Select a module to begin your analysis.</p>
        </div>
        
        {/* Grid of Tools */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {tools.map((tool, index) => (
            <div key={index} onClick={() => handleNavigation(tool.path, tool.name)}>
              <motion.div 
                variants={cardVariants}
                className={`relative h-full rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 ease-out cursor-pointer hover:-translate-y-1 hover:scale-[1.02] group ${loadingTool === tool.name ? 'opacity-70 pointer-events-none' : ''}`}
              >
                <div className="h-full rounded-2xl p-6 md:p-8 bg-white border border-slate-100 hover:border-teal-100 flex flex-col justify-between relative overflow-hidden transition-colors duration-300">
                  
                  <div className="flex items-start justify-between mb-6">
                    <motion.div 
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      className="text-4xl bg-white shadow-sm w-14 h-14 flex items-center justify-center rounded-xl border border-slate-100 transition-all duration-300"
                    >
                      {tool.icon}
                    </motion.div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{tool.name}</h3>
                    <p className="text-slate-500 leading-relaxed font-medium text-sm mb-6">{tool.desc}</p>
                  </div>

                  {/* Sleek Action Footer */}
                  <div className="pt-4 border-t border-slate-100/80 flex items-center justify-end text-sm font-bold text-teal-600 group/btn transition-colors duration-300 mt-auto">
                    <span className="bg-teal-50 px-3 py-1.5 rounded-full border border-teal-100 shadow-sm flex items-center group-hover:bg-teal-100 transition-colors">
                      {loadingTool === tool.name ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ArrowRight className="w-4 h-4 transform group-hover/btn:translate-x-1 transition-transform" />
                      )}
                    </span>
                  </div>
                  
                </div>
              </motion.div>
            </div>
          ))}
        </motion.div>
      </main>

    </div>
  );
}
