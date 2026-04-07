"use client";
import { useState, useEffect } from 'react';

export default function CognitiveDebris({ lang = "en" }) {
  const [display, setDisplay] = useState('0X0000');
  const [isGlitching, setIsGlitching] = useState(false);
  const [mounted, setMounted] = useState(false);

  const alertText = lang === "id" ? "SYSTEM_ALERT: ERROR_FRACTURE_" : "SYSTEM_ALERT: ERROR_FRACTURE_";
  const remainingText = lang === "id" ? "ERA_TERSISA" : "REMAINING_ERAS";

  useEffect(() => {
    setMounted(true);
    const chars = '0123456789ABCDEF#%&*';

    const generateHex = () => {
      let res = '';
      for (let i = 0; i < 4; i++) res += chars.charAt(Math.floor(Math.random() * chars.length));
      return res;
    };

    const triggerGlitchTransition = () => {
      setIsGlitching(true);
      let iterations = 0;
      const maxIterations = 12;

      const scrambleInterval = setInterval(() => {
        setDisplay('0X' + generateHex());
        iterations++;
        if (iterations >= maxIterations) {
          clearInterval(scrambleInterval);
          setDisplay('0X' + generateHex());
          setIsGlitching(false);
        }
      }, 40);
    };

    const mainLoop = setInterval(triggerGlitchTransition, 3500);
    triggerGlitchTransition();
    return () => clearInterval(mainLoop);
  }, []);

  if (!mounted) return null;

  return (
    <div className="font-mono text-xs md:text-sm text-gray-500 mb-8 tracking-widest border-l-2 border-gray-700 pl-3">
      <style dangerouslySetInnerHTML={{__html: `
        .glitch-active {
          position: relative;
          display: inline-block;
          color: #fff;
        }
        .glitch-active::before,
        .glitch-active::after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: #080808;
        }
        .glitch-active::before {
          left: 2px;
          text-shadow: -1px 0 #b91c1c;
          animation: glitch-slice-1 0.2s infinite linear alternate-reverse;
        }
        .glitch-active::after {
          left: -2px;
          text-shadow: -1px 0 #00fff9;
          animation: glitch-slice-2 0.3s infinite linear alternate-reverse;
        }
        @keyframes glitch-slice-1 {
          0% { clip-path: inset(10% 0 80% 0); transform: translate(-2px, 1px); }
          20% { clip-path: inset(80% 0 5% 0); transform: translate(2px, -1px); }
          40% { clip-path: inset(40% 0 50% 0); transform: translate(-2px, 2px); }
          60% { clip-path: inset(90% 0 5% 0); transform: translate(2px, -2px); }
          80% { clip-path: inset(20% 0 60% 0); transform: translate(-1px, 1px); }
          100% { clip-path: inset(50% 0 30% 0); transform: translate(1px, -1px); }
        }
        @keyframes glitch-slice-2 {
          0% { clip-path: inset(20% 0 60% 0); transform: translate(2px, -1px); }
          20% { clip-path: inset(60% 0 20% 0); transform: translate(-2px, 1px); }
          40% { clip-path: inset(10% 0 80% 0); transform: translate(2px, -2px); }
          60% { clip-path: inset(80% 0 10% 0); transform: translate(-2px, 2px); }
          80% { clip-path: inset(30% 0 50% 0); transform: translate(1px, 1px); }
          100% { clip-path: inset(70% 0 20% 0); transform: translate(-1px, -1px); }
        }
      `}} />

      <span className="opacity-70 uppercase">
        [{alertText} //
      </span>
      
      <span 
        className={`ml-2 font-bold ${isGlitching ? 'glitch-active' : 'text-red-700'}`}
        data-text={display}
      >
        {display}
      </span>
      
      <span className="opacity-70">]</span>
      
      <br />
      <span className="text-[10px] opacity-50 mt-1 block uppercase">
        [{remainingText}: 11]
      </span>
    </div>
  );
}