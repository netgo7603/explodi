
export type BlockColor = 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'orange';

export type SpecialType = 'none' | 'striped_h' | 'striped_v' | 'wrapped' | 'color_bomb';

export interface GameCell {
  id: string;
  color: BlockColor;
  row: number;
  col: number;
  special: SpecialType;
}

export interface GameState {
  score: number;
  level: number;
  goal: number;
  movesLeft: number;
  gameOver: boolean;
  gameWon: boolean;
  // Boosters
  hammerCount: number;
  shuffleCount: number;
}

export interface Position {
  row: number;
  col: number;
}
