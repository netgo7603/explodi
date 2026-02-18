
import React from 'react';
import { GameState } from '../types';

interface FooterProps {
  gameState: GameState;
}

const Footer: React.FC<FooterProps> = ({ gameState }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <footer className="w-full px-12 pb-8 flex items-center justify-between">
      <div className="flex gap-4">
        <div className="glass-panel py-2 px-4 rounded-full flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-[#39ff14] animate-pulse shadow-[0_0_8px_#39ff14]"></span>
          <span className="text-xs font-bold tracking-wider text-white/80">LIVE MATCHING</span>
        </div>
        <div className="glass-panel py-2 px-4 rounded-full flex items-center gap-3">
          <span className="material-icons text-white/60 text-xs">group</span>
          <span className="text-xs font-bold tracking-wider text-white/80">14,204 PLAYERS ONLINE</span>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Time Remaining</span>
          <span className="text-2xl font-black text-white">{formatTime(gameState.timeRemaining)}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
