
import React from 'react';

interface HeaderProps {
  stages: { name: string; icon: string }[];
  currentStageIndex: number;
}

const Header: React.FC<HeaderProps> = ({ stages, currentStageIndex }) => {
  return (
    <header className="w-full px-8 pt-6 pb-2 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h1 className="text-4xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#256af4] to-cyan-400 drop-shadow-[0_0_10px_rgba(37,106,244,0.5)]">
          EXPLODI
        </h1>
      </div>

      <div className="flex-1 max-w-2xl px-12">
        <div className="relative h-4 bg-white/5 rounded-full overflow-hidden border border-white/10">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#256af4]/50 to-[#256af4] shadow-[0_0_20px_rgba(37,106,244,0.8)] transition-all duration-500"
            style={{ width: `${(currentStageIndex / (stages.length - 1)) * 100}%` }}
          ></div>
          <div className="absolute inset-0 flex justify-between px-2 items-center">
            {stages.map((stage, i) => (
              <div
                key={stage.name}
                className={`rounded-full transition-all duration-300 ${i <= currentStageIndex ? 'w-2 h-2 bg-white' : 'w-2 h-2 bg-white/30'
                  }`}
              ></div>
            ))}
          </div>
        </div>
        <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-widest text-white/40 px-1">
          {stages.map((stage, i) => (
            <span
              key={stage.name}
              className={i === currentStageIndex ? 'text-[#256af4]' : ''}
            >
              {stage.name}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-4">
        <button className="w-12 h-12 flex items-center justify-center rounded-xl glass-panel hover:bg-white/10 transition-all">
          <span className="material-icons">settings</span>
        </button>
        <button className="px-6 h-12 flex items-center justify-center rounded-xl bg-[#256af4] font-bold hover:brightness-110 transition-all shadow-lg shadow-[#256af4]/25">
          PAUSE
        </button>
      </div>
    </header>
  );
};

export default Header;

