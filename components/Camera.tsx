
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
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || err.message?.includes('Permission dismissed')) {
        setError("Camera permission was denied. Please enable camera access in your browser settings to scan plants.");
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError("No camera found on this device.");
      } else {
        setError("Could not access the camera. Please ensure it is not being used by another app.");
      }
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
        
        // Stop all tracks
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
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
      {error ? (
        <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-8 text-center space-y-6 animate-fadeIn">
          <div className="w-20 h-20 bg-red-900/30 text-red-500 rounded-full flex items-center justify-center text-3xl mx-auto">
            <i className="fas fa-video-slash"></i>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Camera Access Required</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{error}</p>
          </div>
          <div className="flex flex-col gap-3">
            <button 
              onClick={startCamera}
              className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition"
            >
              Try Again
            </button>
            <button 
              onClick={onClose}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative w-full max-w-md h-[60vh] md:h-[70vh] bg-slate-900 rounded-3xl overflow-hidden border border-slate-700 shadow-2xl">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className={`w-full h-full object-cover transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-0'}`}
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {isActive && (
              <div className="absolute inset-0 border-2 border-white/10 pointer-events-none">
                <div className="absolute inset-8 md:inset-12 border-2 border-green-500/40 rounded-3xl">
                   <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full pb-2">
                      <span className="text-xs font-bold text-green-500 uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded">Scanner Active</span>
                   </div>
                </div>
                <div className="scanning-line opacity-30"></div>
              </div>
            )}
            
            {!isActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 space-y-4">
                <i className="fas fa-circle-notch fa-spin text-3xl"></i>
                <p className="text-sm font-medium">Initializing camera...</p>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center gap-8">
            <button 
              onClick={onClose}
              className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-white text-xl hover:bg-slate-700 transition"
              title="Close camera"
            >
              <i className="fas fa-times"></i>
            </button>
            
            <button 
              onClick={capturePhoto}
              disabled={!isActive}
              className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl transition transform active:scale-95 shadow-2xl ${isActive ? 'bg-green-500 border-4 border-white text-white hover:bg-green-600' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
              title="Capture photo"
            >
              <i className="fas fa-camera"></i>
            </button>
            
            <div className="w-14 h-14" aria-hidden="true"></div>
          </div>
          
          <p className="mt-6 text-slate-400 text-sm font-medium bg-black/40 px-4 py-2 rounded-full">
            Center the leaf in the frame for better results
          </p>
        </>
      )}
    </div>
  );
};

export default Camera;
