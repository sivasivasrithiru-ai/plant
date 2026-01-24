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
      alert("Failed to analyze image. Please try again.");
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
    <div className="min-h-screen pb-24">
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
          <div className="bg-green-600 w-8 h-8 rounded-lg flex items-center justify-center text-white">
            <i className="fas fa-seedling"></i>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">FloraHeal <span className="text-green-600">AI</span></span>
        </div>
        <div className="flex items-center gap-4">
           <button 
            onClick={() => setView('chat')}
            className={`p-2 rounded-full transition ${view === 'chat' ? 'bg-green-100 text-green-700' : 'text-slate-400 hover:text-green-600'}`}
          >
            <i className="fas fa-message"></i>
          </button>
          <button 
            onClick={() => setView('history')}
            className={`p-2 rounded-full transition ${view === 'history' ? 'bg-green-100 text-green-700' : 'text-slate-400 hover:text-green-600'}`}
          >
            <i className="fas fa-history"></i>
          </button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        {view === 'home' && (
          <div className="max-w-4xl mx-auto space-y-12 animate-fadeIn">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
                Identify Plant Diseases <br/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">In Seconds</span>
              </h1>
              <p className="text-slate-500 text-lg max-w-xl mx-auto">
                Advanced AI vision to keep your garden healthy. Upload a photo or take a picture of a leaf to get instant diagnostics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button 
                onClick={() => setIsCameraOpen(true)}
                className="group relative overflow-hidden bg-white p-8 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center justify-center gap-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  <i className="fas fa-camera"></i>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-slate-800">Use Camera</h3>
                  <p className="text-slate-400 text-sm mt-1">Real-time disease detection</p>
                </div>
                <div className="absolute inset-0 bg-green-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>

              <label className="group relative cursor-pointer overflow-hidden bg-white p-8 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center justify-center gap-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  <i className="fas fa-upload"></i>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-slate-800">Upload Image</h3>
                  <p className="text-slate-400 text-sm mt-1">From your gallery</p>
                </div>
                <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </label>
            </div>

            <div className="pt-12">
              <h4 className="text-center text-slate-400 uppercase tracking-widest text-xs font-bold mb-8">AI Diagnosis Features</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: 'dna', label: 'Disease Code', color: 'text-indigo-500' },
                  { icon: 'magnifying-glass', label: 'Detailed Reason', color: 'text-green-500' },
                  { icon: 'kit-medical', label: 'Treatments', color: 'text-red-500' },
                  { icon: 'book-open', label: 'History', color: 'text-amber-500' }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                    <i className={`fas fa-${item.icon} ${item.color}`}></i>
                    <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'scanning' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
            <div className="relative w-72 h-72 rounded-3xl overflow-hidden shadow-2xl">
              <img src={scannedImage!} className="w-full h-full object-cover grayscale" alt="Scanning" />
              <div className="scanning-line"></div>
              <div className="absolute inset-0 bg-green-500/10 animate-pulse"></div>
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-slate-800">Consulting AI Botanist...</h2>
              <p className="text-slate-500 animate-pulse">Analyzing symptoms, leaf structure, and pathogens</p>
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
          <div className="animate-fadeIn">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-8 text-center">AI Botanist Assistant</h2>
            <ChatAssistant />
          </div>
        )}

        {view === 'history' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <h2 className="text-3xl font-extrabold text-slate-900">Scan History</h2>
            {scanHistory.length === 0 ? (
              <div className="text-center py-20 bg-slate-100 rounded-3xl border-2 border-dashed border-slate-200">
                <i className="fas fa-folder-open text-slate-300 text-5xl mb-4"></i>
                <p className="text-slate-500">Your scan history will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scanHistory.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => {
                      setAnalysisResult(item.analysis);
                      setScannedImage(item.imageUrl);
                      setView('results');
                    }}
                    className="flex bg-white p-3 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md cursor-pointer transition items-center gap-4"
                  >
                    <img src={item.imageUrl} className="w-20 h-20 rounded-xl object-cover" alt="History" />
                    <div className="flex-1 overflow-hidden">
                      <h4 className="font-bold text-slate-800 truncate">{typeof item.analysis.diseaseName === 'string' ? item.analysis.diseaseName : 'Unknown Disease'}</h4>
                      <p className="text-xs text-slate-400 truncate">{typeof item.analysis.plantName === 'string' ? item.analysis.plantName : 'Unknown Plant'} • {new Date(item.timestamp).toLocaleDateString()}</p>
                      <span className="text-[10px] mt-1 inline-block px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-bold">
                        {typeof item.analysis.confidence === 'string' ? item.analysis.confidence : 'N/A'} Conf.
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button 
              onClick={() => setView('home')}
              className="w-full py-4 text-slate-500 font-bold hover:text-green-600 transition"
            >
              Back to Home
            </button>
          </div>
        )}
      </main>

      {/* Camera Modal */}
      {isCameraOpen && (
        <Camera 
          onCapture={handleCapture} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}

      {/* Bottom Navigation for Mobile */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm glass rounded-full shadow-2xl p-2 flex items-center justify-around md:hidden z-50">
        <button 
          onClick={() => setView('home')}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition ${view === 'home' ? 'bg-green-600 text-white shadow-lg' : 'text-slate-400'}`}
        >
          <i className="fas fa-home"></i>
        </button>
        <button 
          onClick={() => setIsCameraOpen(true)}
          className="w-14 h-14 bg-green-600 text-white rounded-full flex items-center justify-center shadow-lg transform -translate-y-2 border-4 border-white"
        >
          <i className="fas fa-camera text-xl"></i>
        </button>
        <button 
          onClick={() => setView('chat')}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition ${view === 'chat' ? 'bg-green-600 text-white shadow-lg' : 'text-slate-400'}`}
        >
          <i className="fas fa-comment-dots"></i>
        </button>
      </div>
    </div>
  );
};

export default App;