import React, { useRef, useState, useCallback, useEffect } from 'react';

interface CameraProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    setError(null);
    setIsActive(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' },
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setError("Please enable camera access to scan your plants.");
    }
  };

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        
        const stream = video.srcObject as MediaStream;
        stream?.getTracks().forEach(track => track.stop());
        
        onCapture(base64);
      }
    }
  }, [onCapture]);

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-emerald-950 flex flex-col items-center justify-center p-6 animate-fadeIn">
      {error ? (
        <div className="max-w-md w-full bg-white rounded-[3rem] p-12 text-center space-y-8 shadow-2xl">
          <div className="w-24 h-24 bg-red-50 text-red-500 rounded-[2rem] flex items-center justify-center text-4xl mx-auto shadow-inner">
            <i className="fas fa-video-slash"></i>
          </div>
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-emerald-950">Permission Needed</h3>
            <p className="text-slate-500 font-medium leading-relaxed">{error}</p>
          </div>
          <div className="flex flex-col gap-4">
            <button 
              onClick={startCamera}
              className="w-full py-5 bg-emerald-950 text-white rounded-2xl font-black hover:bg-emerald-800 transition shadow-xl"
            >
              Retry Access
            </button>
            <button 
              onClick={onClose}
              className="w-full py-5 bg-slate-50 text-slate-400 rounded-2xl font-bold hover:bg-slate-100 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative w-full max-w-lg aspect-[4/5] bg-emerald-900 rounded-[3rem] overflow-hidden border-4 border-emerald-900/50 shadow-2xl">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className={`w-full h-full object-cover transition-opacity duration-700 ${isActive ? 'opacity-100' : 'opacity-0'}`}
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {isActive && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-12 border-2 border-white/20 rounded-[2.5rem]">
                   <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-2xl"></div>
                   <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-2xl"></div>
                   <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-2xl"></div>
                   <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-2xl"></div>
                </div>
                <div className="scanning-line"></div>
                <div className="absolute top-6 left-1/2 -translate-x-1/2">
                   <div className="bg-emerald-950/80 backdrop-blur-md px-4 py-2 rounded-full border border-emerald-500/30 flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                      <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Botanical Viewfinder</span>
                   </div>
                </div>
              </div>
            )}
            
            {!isActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-emerald-400/50 space-y-4">
                <i className="fas fa-leaf fa-spin text-5xl"></i>
                <p className="text-sm font-black uppercase tracking-widest">Waking up vision...</p>
              </div>
            )}
          </div>

          <div className="mt-12 flex items-center gap-12">
            <button 
              onClick={onClose}
              className="w-16 h-16 rounded-[1.5rem] bg-emerald-900/50 backdrop-blur-md flex items-center justify-center text-white text-xl hover:bg-emerald-800 transition border border-emerald-800/50 shadow-xl"
            >
              <i className="fas fa-times"></i>
            </button>
            
            <button 
              onClick={capturePhoto}
              disabled={!isActive}
              className={`group w-28 h-28 rounded-full flex items-center justify-center transition-all transform active:scale-90 shadow-2xl border-[6px] ${isActive ? 'bg-white border-emerald-400 text-emerald-950 hover:scale-105' : 'bg-emerald-900 border-emerald-800 text-emerald-950/20'}`}
            >
              <div className={`w-20 h-20 rounded-full border-4 border-emerald-950/5 flex items-center justify-center ${isActive ? 'bg-emerald-50' : 'bg-emerald-950/20'}`}>
                <i className="fas fa-leaf text-4xl"></i>
              </div>
            </button>
            
            <button 
              className="w-16 h-16 rounded-[1.5rem] bg-emerald-900/50 backdrop-blur-md flex items-center justify-center text-emerald-400 text-xl border border-emerald-800/50 shadow-xl"
            >
              <i className="fas fa-bolt"></i>
            </button>
          </div>
          
          <p className="mt-10 text-emerald-100/40 text-xs font-black uppercase tracking-widest">
            Capture clear leaf patterns for precise diagnosis
          </p>
        </>
      )}
    </div>
  );
};

export default Camera;