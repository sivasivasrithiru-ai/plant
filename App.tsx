import React, { useState, useEffect } from 'react';
import Camera from './components/Camera.tsx';
import AnalysisDisplay from './components/AnalysisDisplay.tsx';
import ChatAssistant from './components/ChatAssistant.tsx';
import { analyzePlantImage } from './services/geminiService.ts';
import { DiseaseAnalysis, ScanRecord } from './types.ts';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'scanning' | 'results' | 'chat' | 'history'>('home');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<DiseaseAnalysis | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('plant_scan_history');
    if (saved) {
      try {
        setScanHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveToHistory = (analysis: DiseaseAnalysis, imageUrl: string) => {
    const newRecord: ScanRecord = {
      id: Math.random().toString(36).substring(2, 11),
      timestamp: Date.now(),
      imageUrl: `data:image/jpeg;base64,${imageUrl}`,
      analysis
    };
    const updated = [newRecord, ...scanHistory].slice(0, 10);
    setScanHistory(updated);
    localStorage.setItem('plant_scan_history', JSON.stringify(updated));
  };

  const handleCapture = async (base64: string) => {
    setIsCameraOpen(false);
    setView('scanning');
    setScannedImage(`data:image/jpeg;base64,${base64}`);

    try {
      const result = await analyzePlantImage(base64);
      setAnalysisResult(result);
      saveToHistory(result, base64);
      setView('results');
    } catch (err) {
      console.error(err);
      alert("Analysis failed. Please try a clearer photo.");
      setView('home');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const resultString = reader.result as string;
        const base64 = resultString.split(',')[1];
        handleCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <nav className="bg-white/70 backdrop-blur-xl sticky top-0 z-40 border-b border-emerald-50/50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('home')}>
          <div className="bg-emerald-900 w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-900/20 group-hover:rotate-12 transition-transform">
            <i className="fas fa-leaf"></i>
          </div>
          <span className="text-xl font-extrabold tracking-tight text-emerald-950">FloraHeal <span className="text-emerald-500 font-medium">AI</span></span>
        </div>
        <div className="flex items-center gap-2">
           <button 
            onClick={() => setView('chat')}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${view === 'chat' ? 'bg-emerald-100 text-emerald-800' : 'text-slate-400 hover:bg-emerald-50 hover:text-emerald-600'}`}
          >
            <i className="fas fa-comment-alt-medical"></i>
          </button>
          <button 
            onClick={() => setView('history')}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${view === 'history' ? 'bg-emerald-100 text-emerald-800' : 'text-slate-400 hover:bg-emerald-50 hover:text-emerald-600'}`}
          >
            <i className="fas fa-clock-rotate-left"></i>
          </button>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-12 max-w-5xl">
        {view === 'home' && (
          <div className="space-y-16 animate-fadeIn">
            <div className="text-center space-y-6 max-w-2xl mx-auto">
              <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-widest rounded-full">AI-Powered Greenhouse Expert</span>
              <h1 className="text-5xl md:text-7xl font-extrabold text-emerald-950 tracking-tight leading-[1.1]">
                Nurture your <br/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Nature</span>
              </h1>
              <p className="text-slate-500 text-lg md:text-xl font-medium leading-relaxed">
                FloraHeal AI identifies leaf pathogens instantly. Get expert treatment guides and prevent future outbreaks in one tap.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <button 
                onClick={() => setIsCameraOpen(true)}
                className="group relative overflow-hidden bg-white p-10 rounded-[2.5rem] shadow-xl border border-emerald-50 flex flex-col items-center justify-center gap-8 hover:shadow-emerald-900/5 hover:-translate-y-2 transition-all duration-500"
              >
                <div className="w-24 h-24 bg-emerald-950 text-white rounded-3xl flex items-center justify-center text-4xl shadow-2xl group-hover:scale-110 transition-transform duration-500">
                  <i className="fas fa-camera"></i>
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-extrabold text-emerald-950">Live Diagnosis</h3>
                  <p className="text-slate-400 font-medium mt-2">Scan your plants in real-time</p>
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <i className="fas fa-microscope text-7xl text-emerald-950"></i>
                </div>
              </button>

              <label className="group relative cursor-pointer overflow-hidden bg-emerald-950 p-10 rounded-[2.5rem] shadow-xl flex flex-col items-center justify-center gap-8 hover:shadow-emerald-950/20 hover:-translate-y-2 transition-all duration-500">
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                <div className="w-24 h-24 bg-white text-emerald-950 rounded-3xl flex items-center justify-center text-4xl shadow-2xl group-hover:scale-110 transition-transform duration-500">
                  <i className="fas fa-cloud-upload"></i>
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-extrabold text-white">Upload Gallery</h3>
                  <p className="text-emerald-200/50 font-medium mt-2">Import from your photos</p>
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <i className="fas fa-images text-7xl text-white"></i>
                </div>
              </label>
            </div>

            <div className="pt-12 border-t border-slate-100">
              <h4 className="text-center text-slate-400 uppercase tracking-widest text-[10px] font-bold mb-10">Trusted Botanical Intelligence</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: 'virus-slash', label: 'Disease Coding', color: 'bg-emerald-50 text-emerald-600' },
                  { icon: 'magnifying-glass-chart', label: 'Deep Analysis', color: 'bg-teal-50 text-teal-600' },
                  { icon: 'vial-circle-check', label: 'Safe Treatments', color: 'bg-indigo-50 text-indigo-600' },
                  { icon: 'book-medical', label: 'Plant Archive', color: 'bg-amber-50 text-amber-600' }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-5 rounded-3xl border border-slate-100 flex items-center gap-4 card-hover">
                    <div className={`${item.color} w-10 h-10 rounded-xl flex items-center justify-center text-lg`}>
                      <i className={`fas fa-${item.icon}`}></i>
                    </div>
                    <span className="text-xs font-bold text-slate-700">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'scanning' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-12 animate-fadeIn">
            <div className="relative group">
              <div className="absolute -inset-4 bg-emerald-500/20 rounded-[3rem] blur-2xl animate-pulse"></div>
              <div className="relative w-80 h-80 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white">
                <img src={scannedImage!} className="w-full h-full object-cover grayscale brightness-75" alt="Scanning" />
                <div className="scanning-line"></div>
                <div className="absolute inset-0 bg-emerald-950/20"></div>
              </div>
            </div>
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
                <h2 className="text-3xl font-extrabold text-emerald-950">AI Botanical Consultant</h2>
              </div>
              <p className="text-slate-500 font-medium max-w-xs mx-auto">Cross-referencing symptoms with 10,000+ plant pathology profiles...</p>
            </div>
          </div>
        )}

        {view === 'results' && analysisResult && (
          <AnalysisDisplay 
            analysis={analysisResult} 
            imageUrl={scannedImage!} 
            onReset={() => setView('home')} 
          />
        )}

        {view === 'chat' && (
          <div className="animate-fadeIn max-w-3xl mx-auto">
             <div className="text-center mb-10">
                <h2 className="text-4xl font-extrabold text-emerald-950 tracking-tight">Expert Consultation</h2>
                <p className="text-slate-500 mt-2 font-medium">Chat with our AI botanist about any concerns.</p>
             </div>
            <ChatAssistant />
          </div>
        )}

        {view === 'history' && (
          <div className="max-w-4xl mx-auto space-y-10 animate-fadeIn">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-4xl font-extrabold text-emerald-950 tracking-tight">Your Greenhouse</h2>
                <p className="text-slate-500 font-medium mt-1">Previous diagnostics and health records</p>
              </div>
              <button 
                onClick={() => setView('home')}
                className="text-emerald-600 font-bold hover:underline underline-offset-4 flex items-center gap-2"
              >
                New Diagnosis <i className="fas fa-plus text-sm"></i>
              </button>
            </div>

            {scanHistory.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 shadow-sm">
                <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-6">
                  <i className="fas fa-folder-open"></i>
                </div>
                <h3 className="text-xl font-bold text-slate-800">Archive is empty</h3>
                <p className="text-slate-400 mt-2">Start your first plant scan to see history here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {scanHistory.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => {
                      setAnalysisResult(item.analysis);
                      setScannedImage(item.imageUrl);
                      setView('results');
                    }}
                    className="flex bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl cursor-pointer transition-all duration-300 group items-center gap-6"
                  >
                    <div className="relative shrink-0">
                      <img src={item.imageUrl} className="w-24 h-24 rounded-2xl object-cover shadow-md" alt="History" />
                      <div className="absolute -top-2 -right-2 bg-emerald-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px]">
                        <i className="fas fa-check"></i>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-extrabold text-emerald-950 truncate text-lg">{String(item.analysis.diseaseName)}</h4>
                      <p className="text-sm font-medium text-slate-400 mt-0.5">{String(item.analysis.plantName)} • {new Date(item.timestamp).toLocaleDateString()}</p>
                      <div className="flex items-center gap-2 mt-3">
                        <span className="text-[10px] px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg font-bold">
                          {String(item.analysis.confidence)} Match
                        </span>
                        <span className="text-[10px] px-2.5 py-1 bg-slate-50 text-slate-400 rounded-lg font-bold">
                          {String(item.analysis.diseaseCode)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating Bottom Navigation */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-50">
        <div className="glass rounded-[2.5rem] p-3 flex items-center justify-between border-emerald-100 shadow-2xl">
          <button 
            onClick={() => setView('home')}
            className={`w-14 h-14 rounded-3xl flex items-center justify-center transition-all ${view === 'home' ? 'bg-emerald-950 text-white shadow-lg' : 'text-slate-400 hover:text-emerald-600'}`}
          >
            <i className="fas fa-house-chimney text-xl"></i>
          </button>
          
          <button 
            onClick={() => setIsCameraOpen(true)}
            className="w-16 h-16 bg-emerald-600 text-white rounded-[2rem] flex items-center justify-center shadow-xl shadow-emerald-600/30 transform -translate-y-6 border-4 border-white transition-all hover:scale-110 active:scale-90"
          >
            <i className="fas fa-camera text-2xl"></i>
          </button>
          
          <button 
            onClick={() => setView('history')}
            className={`w-14 h-14 rounded-3xl flex items-center justify-center transition-all ${view === 'history' ? 'bg-emerald-950 text-white shadow-lg' : 'text-slate-400 hover:text-emerald-600'}`}
          >
            <i className="fas fa-leaf text-xl"></i>
          </button>
        </div>
      </div>

      {isCameraOpen && (
        <Camera 
          onCapture={handleCapture} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}
    </div>
  );
};

export default App;