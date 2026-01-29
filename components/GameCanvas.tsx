
import React, { useEffect, useRef } from 'react';
import { GameStatus } from '../types';
import { PlaneIcon } from '../constants';

interface GameCanvasProps {
  status: GameStatus;
  multiplier: number;
  animationsEnabled?: boolean;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ status, multiplier, animationsEnabled = true }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate plane position based on multiplier
  const getPosition = () => {
    if (status === GameStatus.IDLE || status === GameStatus.WAITING) return { bottom: '10%', left: '5%' };
    if (status === GameStatus.CRASHED) return { bottom: '60%', left: '80%', opacity: 0, transition: 'opacity 0.5s' };
    
    // Non-linear progression for visual appeal
    const x = Math.min(80, 5 + (Math.log(multiplier) * 20));
    const y = Math.min(70, 10 + (Math.log10(multiplier) * 40));
    
    return { 
      bottom: `${y}%`, 
      left: `${x}%`,
      transition: animationsEnabled ? 'all 0.1s linear' : 'none'
    };
  };

  const pos = getPosition();

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-80 md:h-[400px] bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl flex items-center justify-center group"
    >
      {/* Grid Lines */}
      <div className="absolute inset-0 grid grid-cols-10 grid-rows-10 opacity-10 pointer-events-none">
        {Array.from({ length: 100 }).map((_, i) => (
          <div key={i} className="border-[0.5px] border-slate-400"></div>
        ))}
      </div>

      {/* Multiplier Display */}
      <div className={`relative z-10 text-center select-none ${status === GameStatus.CRASHED ? 'text-red-500' : 'text-white'}`}>
        {status === GameStatus.FLYING && (
          <div className={`text-6xl md:text-8xl font-black font-orbitron ${animationsEnabled ? 'animate-pulse' : ''}`}>
            {multiplier.toFixed(2)}x
          </div>
        )}
        {status === GameStatus.CRASHED && (
          <div className="flex flex-col items-center">
            <div className="text-4xl md:text-5xl font-bold font-orbitron mb-2 uppercase tracking-widest">
              Flew Away!
            </div>
            <div className="text-6xl md:text-8xl font-black font-orbitron opacity-80">
              {multiplier.toFixed(2)}x
            </div>
          </div>
        )}
        {(status === GameStatus.IDLE || status === GameStatus.WAITING) && (
          <div className="flex flex-col items-center gap-4">
             <div className="text-slate-500 text-xl font-medium">Waiting for next round...</div>
             <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      {/* The Plane */}
      <div 
        className="absolute z-20 transition-all pointer-events-none"
        style={pos}
      >
        <div className={status === GameStatus.FLYING && animationsEnabled ? 'animate-bounce' : ''}>
          <PlaneIcon />
          {/* Exhaust Trail */}
          {status === GameStatus.FLYING && animationsEnabled && (
            <div className="absolute top-1/2 right-full h-1 bg-gradient-to-r from-transparent to-red-500/50 w-64 -translate-y-1/2 origin-right" 
                 style={{ width: `${Math.max(10, Math.log(multiplier) * 100)}px` }}
            />
          )}
        </div>
      </div>

      {/* Speed Lines for Atmosphere */}
      {status === GameStatus.FLYING && animationsEnabled && (
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 5 }).map((_, i) => (
               <div 
                key={i} 
                className="absolute bg-white/10 h-px w-20 animate-[moveLines_1s_infinite_linear]"
                style={{
                   top: `${20 + i * 15}%`,
                   left: '-100px',
                   animationDelay: `${i * 0.2}s`
                }}
               />
            ))}
         </div>
      )}

      <style>{`
        @keyframes moveLines {
           0% { transform: translateX(0) scaleX(1); opacity: 0; }
           50% { opacity: 1; }
           100% { transform: translateX(1200px) scaleX(2); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default GameCanvas;
