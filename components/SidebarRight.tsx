
import React from 'react';
import { GameState } from '../types';
import { GLOW_MAP } from '../constants';

interface SidebarRightProps {
  gameState: GameState;
}

const SidebarRight: React.FC<SidebarRightProps> = ({ gameState }) => {
  return (
    <aside className="w-64 flex flex-col gap-6">
      <div className="glass-panel p-6 rounded-xl">
        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">Next Blocks</span>
        <div className="mt-4 flex flex-col gap-4 items-center">
          <div className="w-14 h-14 rounded-full bg-[#ff0055] block-glow-red flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-black/40 to-white/30"></div>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#fbff00] block-glow-yellow opacity-60 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-black/40 to-white/30"></div>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#39ff14] block-glow-green opacity-30 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-black/40 to-white/30"></div>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">Active Multiplier</span>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-[#256af4] flex items-center justify-center relative">
            <div className="absolute inset-0 rounded-full animate-pulse border border-[#256af4]/50"></div>
            <span className="text-2xl font-black text-white">x{gameState.multiplier}</span>
          </div>
          <div>
            <div className="text-sm font-bold text-[#256af4]">MEGA MODE</div>
            <div className="text-[10px] text-white/50">Ending in {gameState.megaModeTime}s</div>
          </div>
        </div>
      </div>

      <div className="mt-auto">
        <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
          <img 
            alt="Abstract nebula" 
            className="absolute inset-0 object-cover opacity-20 w-full h-full" 
            src="https://picsum.photos/id/10/300/200?blur=5"
          />
          <div className="relative z-10">
            <div className="text-[10px] font-bold text-white/40 uppercase mb-1">Upcoming Reward</div>
            <div className="flex items-center gap-2">
              <span className="material-icons text-[#fbff00] text-sm">stars</span>
              <span className="font-bold text-sm text-white">Legendary Skin</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default SidebarRight;
