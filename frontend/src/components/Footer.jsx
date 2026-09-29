import React from 'react';
import { Building2, Sparkles, Brain, Cpu, Database, ShieldCheck, Heart } from 'lucide-react';

export function Footer({ setActivePage }) {
  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-navy-950/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-purple flex items-center justify-center text-white font-black text-base">
                E
              </div>
              <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                ESTATE<span className="text-brand-500">LQ</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Intelligent Real Estate Investment Platform powered by Machine Learning valuation, Generative RAG advisors, geospatial intelligence, and financial analytics.
            </p>
          </div>

          {/* AI Core Capabilities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              AI Intelligence
            </h4>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li className="flex items-center gap-1.5 cursor-pointer hover:text-brand-500" onClick={() => setActivePage('predictor')}>
                <Cpu className="w-3.5 h-3.5 text-brand-500" /> Gradient Boosting Valuation
              </li>
              <li className="flex items-center gap-1.5 cursor-pointer hover:text-brand-500" onClick={() => setActivePage('chat')}>
                <Brain className="w-3.5 h-3.5 text-brand-500" /> RAG Conversational Advisor
              </li>
              <li className="flex items-center gap-1.5 cursor-pointer hover:text-brand-500" onClick={() => setActivePage('recommendations')}>
                <Sparkles className="w-3.5 h-3.5 text-brand-500" /> Cosine Matchmaker
              </li>
              <li className="flex items-center gap-1.5 cursor-pointer hover:text-brand-500" onClick={() => setActivePage('analytics')}>
                <ShieldCheck className="w-3.5 h-3.5 text-brand-500" /> Multi-Factor Risk Scorer
              </li>
            </ul>
          </div>

          {/* Micro Markets */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Prime Pune Corridors
            </h4>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="cursor-pointer hover:text-brand-500" onClick={() => setActivePage('search')}>📍 Baner</span>
              <span className="cursor-pointer hover:text-brand-500" onClick={() => setActivePage('search')}>📍 Wakad</span>
              <span className="cursor-pointer hover:text-brand-500" onClick={() => setActivePage('search')}>📍 Hinjewadi</span>
              <span className="cursor-pointer hover:text-brand-500" onClick={() => setActivePage('search')}>📍 Kharadi</span>
              <span className="cursor-pointer hover:text-brand-500" onClick={() => setActivePage('search')}>📍 Kothrud</span>
              <span className="cursor-pointer hover:text-brand-500" onClick={() => setActivePage('search')}>📍 Viman Nagar</span>
            </div>
          </div>

          {/* System Specs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Tech Stack Architecture
            </h4>
            <div className="space-y-1.5 text-[11px] text-slate-400 font-mono">
              <div>⚡ FastAPI + Python 3.13</div>
              <div>🧠 Scikit-Learn (R² 0.6872)</div>
              <div>🔍 FAISS & Sentence-Transformers</div>
              <div>🗺️ OpenStreetMap & Leaflet</div>
              <div>🎨 React 18 + Tailwind CSS + Recharts</div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2026 ESTATELQ. Built for high-impact AI/ML pair programming demonstration.</p>
          <div className="flex items-center gap-1">
            <span>Powered by</span>
            <span className="font-bold text-brand-500">Advanced Agentic AI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
