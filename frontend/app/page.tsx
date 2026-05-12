"use client";

import HeroSection from "@/components/hero/HeroSection";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HeartPulse, Droplets, Wind, Activity, Stethoscope } from "lucide-react";

export default function Home() {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState("All");

  const platformModules = [
    {
      id: 5,
      name: "Symptom Checker",
      path: "/symptoms",
      icon: <Stethoscope className="w-7 h-7 text-emerald-500" />,
      category: ["Tabular"],
      inputs: ["Symptoms Text"],
      output: "Possible Diseases",
      cardClass: "bg-emerald-50/30",
      desc: "Process natural language symptoms to map potential diseases.",
      fakeResult: { example: "Fatigue, fever, cough..." },
      featured: true
    },
    {
      id: 1,
      name: "Heart Disease",
      path: "/heart",
      icon: <HeartPulse className="w-7 h-7 text-rose-500" />,
      category: ["Tabular"],
      inputs: ["Clinical Data"],
      output: "Risk Score (%)",
      cardClass: "bg-white/70",
      desc: "Predict heart disease risk utilizing key clinical indicators.",
      fakeResult: { example: "BP: 120, Cholesterol: 200..." }
    },
    {
      id: 2,
      name: "Diabetes",
      path: "/diabetes",
      icon: <Droplets className="w-7 h-7 text-red-500" />,
      category: ["Tabular"],
      inputs: ["Health Metrics"],
      output: "Probability",
      cardClass: "bg-white/70",
      desc: "Assess the likelihood of diabetes based on comprehensive health metrics.",
      fakeResult: { example: "Glucose: 140 mg/dL, BMI: 28.1..." }
    },
    {
      id: 3,
      name: "Lung Cancer",
      path: "/lung",
      icon: <Wind className="w-7 h-7 text-cyan-500" />,
      category: ["Tabular", "Image"],
      inputs: ["CT Scan Image", "Clinical Data"],
      output: "Detection Result",
      cardClass: "bg-purple-50/40",
      desc: "Detect lung cancer nodules directly from CT scans or assess clinical history.",
      fakeResult: { example: "Chest CT Scan / Smoking History" }
    },
    {
      id: 4,
      name: "Breast Cancer",
      path: "/breast",
      icon: <Activity className="w-7 h-7 text-pink-500" />,
      category: ["Tabular", "Image"],
      inputs: ["Ultrasound/MRI", "Cell Nucleus Metrics"],
      output: "Malignant / Benign",
      cardClass: "bg-pink-50/30",
      desc: "Analyze visual scans and numerical features to classify tumors.",
      fakeResult: { example: "Radius: 14.1mm, Perimeter: 92.5mm..." }
    }
  ];

  const filteredModules = activeTab === "All" 
    ? platformModules 
    : platformModules.filter(m => m.category.includes(activeTab));

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0, ease: "easeOut" } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0 } }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans">


      {/* Hero Section */}
      <HeroSection />

      {/* Platform Dashboard Section */}
      <section id="about" className="py-24 relative bg-slate-50 border-t border-slate-200/50 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 w-full">
          
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-6">
            <div className="max-w-3xl text-left">

              <h3 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Platform Dashboard
              </h3>
              
              {/* System Flow Header */}
              <div className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-teal-600 uppercase tracking-widest bg-teal-50 px-4 py-2 rounded-lg border border-teal-100 shadow-sm">
                <span>Input</span>
                <span className="text-teal-400">→</span>
                <span>Model</span>
                <span className="text-teal-400">→</span>
                <span>Prediction</span>
                <span className="text-teal-400">→</span>
                <span>Result</span>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex bg-slate-200/50 p-1 rounded-xl shadow-inner border border-slate-200/50 overflow-x-auto w-full lg:w-auto">
              {['All', 'Tabular', 'Image'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2 text-sm font-bold transition-all duration-300 rounded-lg whitespace-nowrap ${activeTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex flex-col xl:flex-row gap-8">
            
            {/* Main Models Grid */}
            <div className="xl:w-3/4">
              <motion.div 
                layout
                className="grid md:grid-cols-2 gap-6 items-start"
              >
                <AnimatePresence mode="popLayout">
                  {filteredModules.map((module) => (
                    <Link href={module.path} key={module.id} className={module.featured ? 'md:col-span-2' : ''} prefetch={true}>
                    <motion.div 
                        layout
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                        className={`relative h-full rounded-2xl p-[1px] shadow-sm hover:shadow-2xl transition-all duration-300 ease-out cursor-pointer hover:-translate-y-1 hover:scale-[1.02] group ${module.cardClass}`}
                      >
                        {/* Gradient Border Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-100 group-hover:from-teal-300 group-hover:to-emerald-300 rounded-2xl transition-colors duration-500 -z-10"></div>
                        
                        <div className={`h-full rounded-2xl p-6 md:p-8 backdrop-blur-xl bg-white/70 border border-white/50 flex flex-col relative overflow-hidden`}>
                          
                          {/* Sleek Slide-Up Action Bar */}
                          <div className="absolute bottom-0 left-0 right-0 translate-y-[101%] group-hover:translate-y-0 transition-transform duration-500 ease-out bg-white/90 backdrop-blur-md border-t border-teal-100/50 p-5 z-20 flex justify-between items-center shadow-[0_-15px_40px_rgba(0,0,0,0.05)]">
                            <div className="flex flex-col max-w-[70%]">
                               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Input Example</span>
                               <div className="flex items-center gap-2">
                                 <span className="text-xs font-bold text-slate-700 truncate" title={module.fakeResult.example}>{module.fakeResult.example}</span>
                               </div>
                            </div>
                            <div className="flex items-center text-sm font-bold text-teal-600 bg-teal-50 px-4 py-2 rounded-full border border-teal-100 shadow-sm transition-colors hover:bg-teal-100">
                              Launch 
                              <svg className="w-4 h-4 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                            </div>
                          </div>

                          <div className="flex items-start justify-between mb-5">
                            <motion.div 
                              whileHover={{ rotate: 5, scale: 1.1 }}
                              className="text-3xl bg-white shadow-sm w-12 h-12 flex items-center justify-center rounded-xl border border-slate-100 transition-all duration-300"
                            >
                              {module.icon}
                            </motion.div>
                          </div>

                          <h4 className="text-2xl font-extrabold text-slate-900 mb-2">{module.name}</h4>
                          <p className="text-slate-500 leading-relaxed font-medium text-sm mb-6 border-b border-slate-200/60 pb-6">{module.desc}</p>
                          
                          <div className="space-y-4 pt-2">
                            <div>
                              <span className="font-bold text-slate-900 text-xs uppercase tracking-widest mb-3 block">Inputs:</span>
                              <ul className="space-y-2">
                                {module.inputs.map((input, i) => (
                                  <motion.li 
                                    initial={{ opacity: 0, x: -5 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    viewport={{ once: true }}
                                    key={i} 
                                    className="text-sm text-slate-600 flex items-start"
                                  >
                                    <span className="text-teal-500 mr-2 font-bold">•</span>
                                    {input}
                                  </motion.li>
                                ))}
                              </ul>
                            </div>
                            
                            <div className="pt-4 border-t border-slate-100/80 flex justify-between items-center">
                              <span className="font-bold text-slate-900 text-xs uppercase tracking-widest">Output:</span>
                              <span className="text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg shadow-inner">{module.output}</span>
                            </div>
                          </div>

                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Sidebar: Recent Activity Panel */}
            <div className="xl:w-1/4">
              <div className="sticky top-24 bg-white/80 backdrop-blur-xl border border-slate-200 rounded-2xl p-6 shadow-xl shadow-slate-200/50">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Recent Predictions
                </h4>
                
                <div className="space-y-4">
                  
                  {/* Activity Item 1 */}
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl hover:shadow-md transition-shadow cursor-default">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-slate-500">Heart Disease</span>
                      <span className="text-xs text-slate-400">2 min ago</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Low Risk</p>
                        <p className="text-xs text-slate-500 font-mono">ID: 8839-A</p>
                      </div>
                      <span className="text-green-500 font-bold text-sm bg-green-50 px-2 py-1 rounded-md">91%</span>
                    </div>
                  </div>

                  {/* Activity Item 2 */}
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl hover:shadow-md transition-shadow cursor-default">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-slate-500">Diabetes</span>
                      <span className="text-xs text-slate-400">12 min ago</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Moderate Risk</p>
                        <p className="text-xs text-slate-500 font-mono">ID: 2940-B</p>
                      </div>
                      <span className="text-yellow-600 font-bold text-sm bg-yellow-50 px-2 py-1 rounded-md">67%</span>
                    </div>
                  </div>

                  {/* Activity Item 3 */}
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl hover:shadow-md transition-shadow cursor-default opacity-60">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-slate-500">Lung Cancer</span>
                      <span className="text-xs text-slate-400">1 hr ago</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Analysis Complete</p>
                        <p className="text-xs text-slate-500 font-mono">Vol: 104mm</p>
                      </div>
                      <span className="text-blue-500 font-bold text-sm bg-blue-50 px-2 py-1 rounded-md">99%</span>
                    </div>
                  </div>

                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                  <button className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-wider">
                    View Full Logs →
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      

    </div>
  );
}