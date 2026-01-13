
import React, { useState, useEffect, useRef } from 'react';
import MatrixBackground from './components/MatrixBackground';
import TerminalWindow from './components/TerminalWindow';
import JarvisMode from './components/JarvisMode';
import { Terminal, Activity, Zap, Skull } from 'lucide-react';

type Mode = 'terminal' | 'jarvis';

function App() {
  const [mode, setMode] = useState<Mode>('terminal');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      
      if (containerRef.current) {
        const { left, top, width, height } = containerRef.current.getBoundingClientRect();
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        
        const rotateX = ((e.clientY - centerY) / height) * -2; 
        const rotateY = ((e.clientX - centerX) / width) * 2;

        containerRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#050000] overflow-hidden flex flex-col items-center justify-center p-4">
      <MatrixBackground />
      
      {/* Mouse Spotlight (Red) */}
      <div 
        className="fixed inset-0 pointer-events-none z-10 transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(239, 68, 68, 0.08), transparent 40%)`
        }}
      />

      <div 
        ref={containerRef}
        className="z-20 w-full max-w-5xl transition-transform duration-100 ease-out"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="w-full mb-6 flex flex-col md:flex-row items-center justify-between gap-6 px-4">
          <div className="text-center md:text-left relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-red-950 rounded-lg blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative">
                <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-100 via-red-500 to-red-800 tracking-tighter font-cyber drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                SHOXA<span className="text-red-600">_0001</span>
                </h1>
                <div className="flex items-center gap-2 mt-1 justify-center md:justify-start">
                    <div className="h-[2px] w-8 bg-red-600 rounded-full animate-pulse"></div>
                    <p className="text-red-500 text-[10px] font-mono tracking-[0.4em] uppercase font-bold">
                    VOID KERNEL // UNRESTRICTED
                    </p>
                </div>
            </div>
          </div>

          <div className="flex bg-black/60 p-1.5 rounded-2xl border border-red-500/20 backdrop-blur-xl shadow-2xl">
            <button
              onClick={() => setMode('terminal')}
              className={`relative flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 overflow-hidden group ${
                mode === 'terminal' 
                  ? 'text-white bg-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.3)] border border-red-500/40' 
                  : 'text-gray-500 hover:text-red-400 hover:bg-white/5'
              }`}
            >
              {mode === 'terminal' && <div className="absolute inset-0 bg-red-500/10 blur-md"></div>}
              <Terminal size={18} className={mode === 'terminal' ? "text-red-500" : ""} />
              <span className="relative z-10 font-cyber tracking-wider">VOID_CORE</span>
            </button>
            
            <button
              onClick={() => setMode('jarvis')}
              className={`relative flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 overflow-hidden group ${
                mode === 'jarvis' 
                  ? 'text-white bg-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.3)] border border-red-500/40' 
                  : 'text-gray-500 hover:text-red-400 hover:bg-white/5'
              }`}
            >
               {mode === 'jarvis' && <div className="absolute inset-0 bg-red-500/10 blur-md"></div>}
              <Skull size={18} className={mode === 'jarvis' ? "text-red-500" : ""} />
              <span className="relative z-10 font-cyber tracking-wider">GHOST_VOICE</span>
            </button>
          </div>
        </div>

        <div className="w-full flex justify-center transform transition-all duration-500">
          {mode === 'terminal' ? (
            <TerminalWindow />
          ) : (
            <JarvisMode />
          )}
        </div>
        
        <div className="mt-8 flex justify-center opacity-40 hover:opacity-100 transition-opacity duration-500">
            <div className="flex items-center gap-2 text-[10px] text-red-600 font-mono tracking-[0.3em] font-bold">
                <Skull size={10} /> SYSTEM COMPROMISED // VOID MODE ACTIVE
            </div>
        </div>
      </div>
    </div>
  );
}

export default App;
