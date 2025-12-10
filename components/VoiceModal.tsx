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

      // Clear with slight transparency for trail effect
      ctx.fillStyle = 'rgba(2, 6, 23, 0.2)'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i];

        // Neon Gradient
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#8b5cf6'); // Violet
        gradient.addColorStop(0.5, '#d946ef'); // Fuchsia
        gradient.addColorStop(1, '#22d3ee'); // Cyan

        ctx.fillStyle = gradient;
        
        // Add glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#d946ef';

        ctx.fillRect(x, canvas.height - barHeight / 1.5, barWidth, barHeight / 1.5);

        x += barWidth + 1;
      }
      
      // Reset shadow for next frame performance
      ctx.shadowBlur = 0;
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isOpen, analyser, status]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/90 backdrop-blur-md transition-opacity duration-300">
      <div className="bg-slate-900/80 border border-white/10 rounded-3xl p-8 w-full max-w-md flex flex-col items-center relative shadow-[0_0_50px_rgba(139,92,246,0.15)]">
        
        {/* Glowing Background Orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-2xl font-bold brand-font mb-6 tracking-wide">
          LIVE MENTOR
        </div>

        {/* Status Indicator */}
        <div className="relative z-10 flex items-center gap-3 mb-8 bg-black/40 px-4 py-2 rounded-full border border-white/5">
            <span className={`h-2.5 w-2.5 rounded-full shadow-[0_0_8px] ${
                status === LiveConnectionState.CONNECTED ? 'bg-cyan-500 shadow-cyan-500 animate-pulse' :
                status === LiveConnectionState.CONNECTING ? 'bg-yellow-500 shadow-yellow-500' : 'bg-red-500 shadow-red-500'
            }`}></span>
            <span className="text-slate-300 text-xs font-mono tracking-wider uppercase">{status}</span>
        </div>

        {/* Visualizer Canvas */}
        <div className="relative z-10 w-full h-40 bg-black/50 rounded-2xl overflow-hidden mb-8 border border-white/10 shadow-inner">
           <canvas ref={canvasRef} width={380} height={160} className="w-full h-full" />
           {status !== LiveConnectionState.CONNECTED && (
             <div className="absolute inset-0 flex items-center justify-center text-cyan-500/50 text-sm font-mono animate-pulse">
               {status === LiveConnectionState.CONNECTING ? '> INITIALIZING UPLINK...' : '> SIGNAL LOST'}
             </div>
           )}
        </div>

        {/* Controls */}
        <div className="relative z-10 flex gap-4">
            <button 
                onClick={onClose}
                className="group bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/50 rounded-full p-6 transition-all transform hover:scale-110 shadow-[0_0_20px_rgba(239,68,68,0.2)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)]"
            >
                <i className="fa-solid fa-phone-slash text-2xl"></i>
            </button>
        </div>
        
        <p className="relative z-10 mt-8 text-slate-400 text-xs text-center max-w-xs leading-relaxed">
          <span className="text-cyan-400 font-bold">PRO TIP:</span> Speak naturally. I can hear your doubts.
        </p>
      </div>
    </div>
  );
};

export default VoiceModal;