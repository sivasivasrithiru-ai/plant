import React from 'react';
import { DiseaseAnalysis } from '../types.ts';

interface AnalysisDisplayProps {
  analysis: DiseaseAnalysis;
  imageUrl: string;
  onReset: () => void;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, imageUrl, onReset }) => {
  // Defensive helper to ensure content is renderable by React (not an object)
  const safeText = (val: any) => {
    if (val === null || val === undefined) return '';
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Plant Image */}
        <div className="w-full md:w-1/3 shrink-0">
          <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white rotate-1">
            <img src={imageUrl} alt="Scanned leaf" className="w-full h-auto object-cover" />
          </div>
          <button 
            onClick={onReset}
            className="mt-4 w-full py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium transition flex items-center justify-center gap-2"
          >
            <i className="fas fa-redo"></i> New Scan
          </button>
        </div>

        {/* Core Analysis Card */}
        <div className="flex-1 space-y-6">
          <div className="glass p-6 md:p-8 rounded-3xl shadow-xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-green-600 font-bold uppercase tracking-wider text-sm">Diagnosis Results</h3>
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight">
                  {safeText(analysis.diseaseName)}
                </h1>
                <p className="text-slate-500 font-medium">Found on {safeText(analysis.plantName)}</p>
              </div>
              <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-lg shadow-sm">
                {safeText(analysis.confidence)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="block text-slate-400 text-xs uppercase font-bold mb-1">Disease Code</span>
                <code className="text-indigo-600 font-mono font-bold text-lg">{safeText(analysis.diseaseCode)}</code>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="block text-slate-400 text-xs uppercase font-bold mb-1">Status</span>
                <span className="text-red-500 font-bold flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  Action Required
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <i className="fas fa-microscope text-green-500"></i> Cause & Reason
              </h4>
              <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                {safeText(analysis.reason)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Solution Sections */}
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 h-full">
          <h4 className="font-bold text-green-700 mb-4 flex items-center gap-2">
            <i className="fas fa-leaf"></i> Organic Solutions
          </h4>
          <ul className="space-y-3">
            {Array.isArray(analysis.solution?.organic) ? analysis.solution.organic.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                <i className="fas fa-check-circle text-green-400 mt-0.5"></i>
                {safeText(item)}
              </li>
            )) : <li className="text-slate-400 italic">No recommendations available.</li>}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 h-full">
          <h4 className="font-bold text-blue-700 mb-4 flex items-center gap-2">
            <i className="fas fa-vial"></i> Chemical Treatments
          </h4>
          <ul className="space-y-3">
            {Array.isArray(analysis.solution?.chemical) ? analysis.solution.chemical.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                <i className="fas fa-info-circle text-blue-400 mt-0.5"></i>
                {safeText(item)}
              </li>
            )) : <li className="text-slate-400 italic">No recommendations available.</li>}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 h-full">
          <h4 className="font-bold text-amber-700 mb-4 flex items-center gap-2">
            <i className="fas fa-shield-alt"></i> Prevention
          </h4>
          <ul className="space-y-3">
            {Array.isArray(analysis.solution?.prevention) ? analysis.solution.prevention.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                <i className="fas fa-shield-virus text-amber-400 mt-0.5"></i>
                {safeText(item)}
              </li>
            )) : <li className="text-slate-400 italic">No recommendations available.</li>}
          </ul>
        </div>
      </div>

      {/* History Section */}
      <div className="bg-indigo-900 text-white p-8 rounded-3xl shadow-xl overflow-hidden relative">
        <i className="fas fa-landmark absolute top-[-20px] right-[-20px] text-indigo-800 text-9xl opacity-30"></i>
        <h4 className="text-xl font-bold mb-4 relative z-10 flex items-center gap-3">
          <i className="fas fa-history text-indigo-300"></i> Historical Context
        </h4>
        <p className="text-indigo-100 leading-relaxed relative z-10 text-sm md:text-base italic">
          "{safeText(analysis.history)}"
        </p>
      </div>
    </div>
  );
};

export default AnalysisDisplay;