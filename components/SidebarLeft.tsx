
import React from 'react';
import { GameState } from '../types';

interface SidebarLeftProps {
  gameState: GameState;
  onHammer: () => void;
  onShuffle: () => void;
  hammerMode: boolean;
}

const SidebarLeft: React.FC<SidebarLeftProps> = ({ gameState, onHammer, onShuffle, hammerMode }) => {
  return (
    <aside className="w-full lg:w-64 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-6">
      {/* Score & Level & Goal */}
      <div className="glass-panel p-4 sm:p-6 rounded-xl col-span-2 lg:col-span-1 flex flex-row lg:flex-col justify-between lg:justify-start items-center lg:items-stretch gap-4">
        <div className="lg:mb-6">
          <span className="text-xs font-bold text-white/40 uppercase tracking-widest hidden sm:block lg:block">점수</span>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mt-1">{gameState.score.toLocaleString()}</div>
        </div>

        <div className="lg:mb-6">
          <span className="text-xs font-bold text-white/40 uppercase tracking-widest hidden sm:block lg:block">레벨</span>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#256af4] mt-1">{gameState.level}</div>
        </div>

        <div className="flex-1 lg:flex-none text-right lg:text-left">
          <span className="text-xs font-bold text-white/40 uppercase tracking-widest hidden sm:block lg:block">목표</span>
          <div className="text-xl sm:text-2xl font-black text-[#fbff00] mt-1">{gameState.goal.toLocaleString()}</div>
          <div className="mt-2 lg:mt-3 h-1.5 lg:h-2 bg-white/10 rounded-full overflow-hidden w-24 sm:w-auto lg:w-full ml-auto lg:ml-0">
            <div
              className="h-full bg-gradient-to-r from-[#256af4] to-[#fbff00] transition-all duration-500"
              style={{ width: `${Math.min(100, (gameState.score / gameState.goal) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Moves Left */}
      <div className="glass-panel p-4 sm:p-6 rounded-xl col-span-1 flex flex-col justify-center items-center lg:items-start text-center lg:text-left">
        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">남은 이동</span>
        <div className={`text-3xl lg:text-5xl font-black mt-2 ${gameState.movesLeft <= 5 ? 'text-[#ff0055] animate-pulse' : 'text-white'}`}>
          {gameState.movesLeft}
        </div>
      </div>

      {/* Boosters */}
      <div className="glass-panel p-4 sm:p-6 rounded-xl col-span-1">
        <span className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3 block lg:text-left text-center">부스터</span>

        <div className="flex flex-col gap-2 lg:gap-3">
          {/* Hammer */}
          <button
            onClick={onHammer}
            disabled={gameState.hammerCount <= 0}
            className={`w-full p-2 lg:p-3 rounded-xl flex items-center justify-between transition-all ${hammerMode
                ? 'bg-[#ff0055] scale-105 shadow-[0_0_25px_rgba(255,0,85,0.6)]'
                : gameState.hammerCount > 0
                  ? 'bg-white/5 hover:bg-white/10 hover:scale-[1.02] active:scale-95 cursor-pointer border border-white/10'
                  : 'bg-white/5 opacity-30 cursor-not-allowed'
              }`}
          >
            <div className="flex items-center gap-2 lg:gap-3">
              <div className="text-xl lg:text-2xl">🔨</div>
              <div className="text-left hidden sm:block">
                <div className="text-xs lg:text-sm font-bold text-white">망치</div>
                <div className="text-xs lg:text-xs text-white/50">제거</div>
              </div>
            </div>
            <div className="text-lg lg:text-xl font-black text-white/80">{gameState.hammerCount}</div>
          </button>

          {/* Shuffle */}
          <button
            onClick={onShuffle}
            disabled={gameState.shuffleCount <= 0}
            className={`w-full p-2 lg:p-3 rounded-xl flex items-center justify-between transition-all ${gameState.shuffleCount > 0
                ? 'bg-white/5 hover:bg-white/10 hover:scale-[1.02] active:scale-95 cursor-pointer border border-white/10'
                : 'bg-white/5 opacity-30 cursor-not-allowed'
              }`}
          >
            <div className="flex items-center gap-2 lg:gap-3">
              <div className="text-xl lg:text-2xl">🔀</div>
              <div className="text-left hidden sm:block">
                <div className="text-xs lg:text-sm font-bold text-white">섞기</div>
                <div className="text-xs lg:text-xs text-white/50">재배치</div>
              </div>
            </div>
            <div className="text-lg lg:text-xl font-black text-white/80">{gameState.shuffleCount}</div>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default SidebarLeft;
