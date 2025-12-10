import React, { useEffect, useRef } from 'react';
import { LiveConnectionState } from '../types';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: LiveConnectionState;
  analyser: AnalyserNode | null;
}

const VoiceModal: React.FC<VoiceModalProps> = ({ isOpen, onClose, status, analyser }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!isOpen || !analyser || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      // Deep black background with slight fade for trail
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i];

        // Lava Gold Gradient
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#B91C1C'); // Red 700
        gradient.addColorStop(0.5, '#F97316'); // Orange 500
        gradient.addColorStop(1, '#FBBF24'); // Amber 400

        ctx.fillStyle = gradient;
        
        // Magma Glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#F59E0B'; // Amber 500

        ctx.fillRect(x, canvas.height - barHeight / 1.5, barWidth, barHeight / 1.5);

        x += barWidth + 1;
      }
      
      ctx.shadowBlur = 0;
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isOpen, analyser, status]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 transition-opacity duration-300">
      <div className="bg-black border-2 border-amber-600/50 rounded-none p-10 w-full max-w-lg flex flex-col items-center relative shadow-[0_0_60px_rgba(245,158,11,0.2)]">
        
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-orange-600/10 rounded-full blur-[80px] pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-red-500 text-4xl font-bold mb-8 tracking-widest uppercase" style={{fontFamily: '"Century Schoolbook", serif'}}>
          Virtual Mentor Live
        </div>

        {/* Status Indicator */}
        <div className="relative z-10 flex items-center gap-4 mb-10 bg-gray-900 border border-amber-900/50 px-6 py-3 rounded-full">
            <span className={`h-4 w-4 rounded-full shadow-[0_0_12px] ${
                status === LiveConnectionState.CONNECTED ? 'bg-amber-500 shadow-amber-500 animate-pulse' :
                status === LiveConnectionState.CONNECTING ? 'bg-orange-600 shadow-orange-600' : 'bg-red-700 shadow-red-700'
            }`}></span>
            <span className="text-amber-100 text-sm font-bold tracking-widest uppercase">{status}</span>
        </div>

        {/* Visualizer Canvas */}
        <div className="relative z-10 w-full h-48 bg-gray-950 border-y-2 border-amber-900/30 mb-10">
           <canvas ref={canvasRef} width={420} height={192} className="w-full h-full" />
           {status !== LiveConnectionState.CONNECTED && (
             <div className="absolute inset-0 flex items-center justify-center text-amber-700 text-lg font-bold tracking-widest animate-pulse">
               {status === LiveConnectionState.CONNECTING ? 'IGNITING UPLINK...' : 'CONNECTION SEVERED'}
             </div>
           )}
        </div>

        {/* Controls */}
        <div className="relative z-10 flex gap-4">
            <button 
                onClick={onClose}
                className="group bg-red-950/50 hover:bg-red-900 text-red-500 hover:text-red-100 border-2 border-red-800 rounded-full p-8 transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(185,28,28,0.3)]"
            >
                <i className="fa-solid fa-phone-slash text-3xl"></i>
            </button>
        </div>
        
        <p className="relative z-10 mt-10 text-amber-700 text-sm text-center font-bold uppercase tracking-wider">
          Speak clearly. Knowledge awaits.
        </p>
      </div>
    </div>
  );
};

export default VoiceModal;