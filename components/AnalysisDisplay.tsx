import React from 'react';
import { DiseaseAnalysis } from '../types.ts';

interface AnalysisDisplayProps {
  analysis: DiseaseAnalysis;
  imageUrl: string;
  onReset: () => void;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, imageUrl, onReset }) => {
  const safeText = (val: any) => {
    if (val === null || val === undefined) return '';
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fadeIn">
      {/* Top Banner Section */}
      <div className="bg-white rounded-[3rem] shadow-xl border border-emerald-50 overflow-hidden flex flex-col md:flex-row items-stretch">
        <div className="md:w-2/5 relative min-h-[300px]">
          <img src={imageUrl} alt="Analysis subject" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 to-transparent"></div>
          <button 
            onClick={onReset}
            className="absolute bottom-6 right-6 w-14 h-14 bg-white/90 backdrop-blur text-emerald-950 rounded-2xl flex items-center justify-center shadow-xl hover:bg-white transition-colors"
          >
            <i className="fas fa-arrows-rotate text-xl"></i>
          </button>
        </div>
        
        <div className="md:w-3/5 p-8 md:p-12 flex flex-col justify-center space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-widest rounded-lg">Diagnosis Complete</span>
              <span className="px-3 py-1 bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-widest rounded-lg">{safeText(analysis.confidence)} Accuracy</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-emerald-950 tracking-tight leading-none">
              {safeText(analysis.diseaseName)}
            </h1>
            <p className="text-lg font-semibold text-slate-400">Target Plant: <span className="text-emerald-700">{safeText(analysis.plantName)}</span></p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50/50 p-5 rounded-3xl border border-slate-100">
              <span className="block text-slate-400 text-[10px] uppercase font-black tracking-widest mb-1">Taxonomy Code</span>
              <div className="flex items-center gap-2">
                <i className="fas fa-dna text-emerald-600"></i>
                <code className="text-emerald-900 font-bold text-lg">{safeText(analysis.diseaseCode)}</code>
              </div>
            </div>
            <div className="bg-red-50/50 p-5 rounded-3xl border border-red-100">
              <span className="block text-red-400 text-[10px] uppercase font-black tracking-widest mb-1">Threat Level</span>
              <div className="flex items-center gap-2 text-red-600">
                <i className="fas fa-triangle-exclamation"></i>
                <span className="font-bold text-lg italic">Active Threat</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Analysis Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Why this happened */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-lg border border-emerald-50">
            <h3 className="text-2xl font-black text-emerald-950 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center text-lg">
                <i className="fas fa-microscope"></i>
              </div>
              Etiology & Reasoning
            </h3>
            <p className="text-slate-600 leading-relaxed font-medium">
              {safeText(analysis.reason)}
            </p>
          </div>

          {/* Solution Tabs Display */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-50/50 p-8 rounded-[2.5rem] border border-emerald-100 card-hover">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl mb-6 shadow-lg shadow-emerald-600/20">
                <i className="fas fa-seedling"></i>
              </div>
              <h4 className="font-black text-emerald-950 mb-4">Organic</h4>
              <ul className="space-y-3">
                {Array.isArray(analysis.solution?.organic) ? analysis.solution.organic.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-semibold text-emerald-800/70">
                    <i className="fas fa-check text-emerald-400 mt-1"></i>
                    {safeText(item)}
                  </li>
                )) : null}
              </ul>
            </div>

            <div className="bg-indigo-50/50 p-8 rounded-[2.5rem] border border-indigo-100 card-hover">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-xl mb-6 shadow-lg shadow-indigo-600/20">
                <i className="fas fa-flask"></i>
              </div>
              <h4 className="font-black text-indigo-950 mb-4">Chemical</h4>
              <ul className="space-y-3">
                {Array.isArray(analysis.solution?.chemical) ? analysis.solution.chemical.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-semibold text-indigo-800/70">
                    <i className="fas fa-circle-info text-indigo-400 mt-1"></i>
                    {safeText(item)}
                  </li>
                )) : null}
              </ul>
            </div>

            <div className="bg-amber-50/50 p-8 rounded-[2.5rem] border border-amber-100 card-hover">
              <div className="w-12 h-12 bg-amber-600 text-white rounded-2xl flex items-center justify-center text-xl mb-6 shadow-lg shadow-amber-600/20">
                <i className="fas fa-shield-halved"></i>
              </div>
              <h4 className="font-black text-amber-950 mb-4">Prevent</h4>
              <ul className="space-y-3">
                {Array.isArray(analysis.solution?.prevention) ? analysis.solution.prevention.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-semibold text-amber-800/70">
                    <i className="fas fa-shield-virus text-amber-400 mt-1"></i>
                    {safeText(item)}
                  </li>
                )) : null}
              </ul>
            </div>
          </div>
        </div>

        {/* Historical Context Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-emerald-950 text-white p-10 rounded-[2.5rem] shadow-2xl h-full flex flex-col overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <i className="fas fa-scroll text-9xl"></i>
            </div>
            
            <h4 className="text-xl font-black mb-8 flex items-center gap-3">
              <i className="fas fa-landmark text-emerald-400"></i>
              Botanical Record
            </h4>
            
            <div className="flex-1 space-y-6">
              <p className="text-emerald-100/80 leading-relaxed font-medium italic">
                "{safeText(analysis.history)}"
              </p>
              
              <div className="pt-6 border-t border-emerald-900">
                <div className="flex items-center gap-4 p-4 bg-emerald-900/40 rounded-3xl border border-emerald-800/50">
                  <div className="w-12 h-12 bg-emerald-400 text-emerald-950 rounded-2xl flex items-center justify-center text-xl shrink-0">
                    <i className="fas fa-info"></i>
                  </div>
                  <div>
                    <span className="block text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">Knowledge Note</span>
                    <p className="text-xs font-bold leading-tight">Historical context is sourced from global plant pathology archives.</p>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={onReset}
              className="mt-10 w-full py-4 bg-white text-emerald-950 rounded-2xl font-black transition-transform hover:scale-105 active:scale-95 shadow-xl"
            >
              Finish Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDisplay;