
import React, { useRef, useState, useCallback } from 'react';

interface CameraProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' },
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
      onClose();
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

  React.useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
      <div className="relative w-full max-w-md h-full max-h-[80vh] bg-slate-900 rounded-lg overflow-hidden border border-slate-700">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        <div className="absolute inset-0 border-2 border-white/20 pointer-events-none">
          <div className="absolute inset-10 border border-green-500/50 rounded-lg"></div>
        </div>
      </div>

      <div className="mt-8 flex gap-6">
        <button 
          onClick={onClose}
          className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-white text-2xl hover:bg-slate-700 transition"
        >
          <i className="fas fa-times"></i>
        </button>
        <button 
          onClick={capturePhoto}
          disabled={!isActive}
          className="w-20 h-20 rounded-full bg-green-500 border-4 border-white flex items-center justify-center text-white text-3xl hover:bg-green-600 transition transform active:scale-95"
        >
          <i className="fas fa-camera"></i>
        </button>
      </div>
      <p className="mt-4 text-slate-400 text-sm">Align the leaf within the frame</p>
    </div>
  );
};

export default Camera;
