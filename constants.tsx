
import { BlockColor } from './types';

export const GRID_SIZE = 8;
export const COLORS: BlockColor[] = ['blue', 'red', 'green', 'yellow', 'purple', 'orange'];

export const COLOR_MAP: Record<BlockColor, string> = {
  blue: 'bg-[#256af4]',
  red: 'bg-[#ff0055]',
  green: 'bg-[#39ff14]',
  yellow: 'bg-[#fbff00]',
  purple: 'bg-[#a855f7]',
  orange: 'bg-[#ff8c00]',
};

export const GLOW_MAP: Record<BlockColor, string> = {
  blue: 'block-glow-blue',
  red: 'block-glow-red',
  green: 'block-glow-green',
  yellow: 'block-glow-yellow',
  purple: 'block-glow-purple',
  orange: 'block-glow-orange',
};

export const COLOR_HEX: Record<BlockColor, string> = {
  blue: '#256af4',
  red: '#ff0055',
  green: '#39ff14',
  yellow: '#fbff00',
  purple: '#a855f7',
  orange: '#ff8c00',
};

export const STAGES = [
  { name: 'NEON CITY', icon: 'location_city' },
  { name: 'CYBER ARENA', icon: 'sports_esports' },
  { name: 'QUANTUM REALM', icon: 'bubble_chart' },
];

export interface LevelConfig {
  goalScore: number;
  initialMoves: number;
  numColors: number; // How many colors to use (harder = more)
}

export const getLevelConfig = (level: number): LevelConfig => {
  if (level <= 3) {
    return { goalScore: 3000 + (level - 1) * 1500, initialMoves: 20, numColors: 4 };
  } else if (level <= 6) {
    return { goalScore: 8000 + (level - 4) * 2000, initialMoves: 18, numColors: 5 };
  } else if (level <= 9) {
    return { goalScore: 15000 + (level - 7) * 3000, initialMoves: 15, numColors: 5 };
  } else {
    return { goalScore: 25000 + (level - 10) * 5000, initialMoves: 12, numColors: 6 };
  }
};

// Special block icons
export const SPECIAL_ICONS: Record<string, string> = {
  striped_h: '↔',
  striped_v: '↕',
  wrapped: '💫',
  color_bomb: '🌈',
};
