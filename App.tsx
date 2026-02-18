
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlockColor, GameCell, GameState, Position, SpecialType } from './types';
import { GRID_SIZE, COLORS, STAGES, getLevelConfig } from './constants';
import GameGrid from './components/GameGrid';
import SidebarLeft from './components/SidebarLeft';
import Header from './components/Header';
import GameOverModal from './components/GameOverModal';

// ────────────────────────── helpers ──────────────────────────

const uid = () => Math.random().toString(36).substr(2, 9);

const makeCell = (row: number, col: number, numColors: number): GameCell => ({
  id: uid(),
  color: COLORS[Math.floor(Math.random() * numColors)],
  row, col,
  special: 'none',
});

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ─── initial grid without pre-existing matches ───
const buildCleanGrid = (numColors: number): GameCell[][] => {
  const g: GameCell[][] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    g.push([]);
    for (let c = 0; c < GRID_SIZE; c++) {
      let cell: GameCell;
      do { cell = makeCell(r, c, numColors); } while (wouldMatch(g, cell, r, c));
      g[r].push(cell);
    }
  }
  return g;
};

function wouldMatch(grid: GameCell[][], cell: GameCell, r: number, c: number) {
  if (c >= 2 && grid[r][c - 1]?.color === cell.color && grid[r][c - 2]?.color === cell.color) return true;
  if (r >= 2 && grid[r - 1]?.[c]?.color === cell.color && grid[r - 2]?.[c]?.color === cell.color) return true;
  return false;
}

// ─── find all matches ───
interface MatchGroup { cells: Position[]; length: number; direction: 'h' | 'v'; }

function findAllMatches(grid: GameCell[][]): MatchGroup[] {
  const matches: MatchGroup[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    let c = 0;
    while (c < GRID_SIZE) {
      const color = grid[r][c].color;
      let end = c;
      while (end + 1 < GRID_SIZE && grid[r][end + 1].color === color) end++;
      if (end - c + 1 >= 3) {
        const cells: Position[] = [];
        for (let i = c; i <= end; i++) cells.push({ row: r, col: i });
        matches.push({ cells, length: end - c + 1, direction: 'h' });
      }
      c = end + 1;
    }
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let r = 0;
    while (r < GRID_SIZE) {
      const color = grid[r][c].color;
      let end = r;
      while (end + 1 < GRID_SIZE && grid[end + 1][c].color === color) end++;
      if (end - r + 1 >= 3) {
        const cells: Position[] = [];
        for (let i = r; i <= end; i++) cells.push({ row: i, col: c });
        matches.push({ cells, length: end - r + 1, direction: 'v' });
      }
      r = end + 1;
    }
  }
  return matches;
}

function hasValidMove(grid: GameCell[][]): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (c + 1 < GRID_SIZE) {
        swapInPlace(grid, r, c, r, c + 1);
        if (findAllMatches(grid).length > 0) { swapInPlace(grid, r, c, r, c + 1); return true; }
        swapInPlace(grid, r, c, r, c + 1);
      }
      if (r + 1 < GRID_SIZE) {
        swapInPlace(grid, r, c, r + 1, c);
        if (findAllMatches(grid).length > 0) { swapInPlace(grid, r, c, r + 1, c); return true; }
        swapInPlace(grid, r, c, r + 1, c);
      }
    }
  }
  return false;
}

function swapInPlace(grid: GameCell[][], r1: number, c1: number, r2: number, c2: number) {
  const tmp = grid[r1][c1];
  grid[r1][c1] = grid[r2][c2];
  grid[r2][c2] = tmp;
}

function cloneGrid(grid: GameCell[][]): GameCell[][] {
  return grid.map(row => row.map(cell => ({ ...cell })));
}

// ────────────────── resolve one cascade step ──────────────────

function applySpecialEffects(grid: GameCell[][], toRemove: Set<string>): Set<string> {
  const extraRemove = new Set<string>();
  for (const key of toRemove) {
    const [r, c] = key.split(',').map(Number);
    const cell = grid[r][c];
    if (!cell) continue;

    if (cell.special === 'striped_h') {
      for (let cc = 0; cc < GRID_SIZE; cc++) extraRemove.add(`${r},${cc}`);
    } else if (cell.special === 'striped_v') {
      for (let rr = 0; rr < GRID_SIZE; rr++) extraRemove.add(`${rr},${c}`);
    } else if (cell.special === 'wrapped') {
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE)
            extraRemove.add(`${nr},${nc}`);
        }
    } else if (cell.special === 'color_bomb') {
      const targetColor = cell.color;
      for (let rr = 0; rr < GRID_SIZE; rr++)
        for (let cc = 0; cc < GRID_SIZE; cc++)
          if (grid[rr][cc]?.color === targetColor)
            extraRemove.add(`${rr},${cc}`);
    }
  }
  return extraRemove;
}

function resolveOneStep(currentGrid: GameCell[][], numColors: number, chain: number): {
  newGrid: GameCell[][];
  points: number;
  hadMatch: boolean;
  matchedPositions: Set<string>;
} {
  const matches = findAllMatches(currentGrid);
  if (matches.length === 0) {
    return { newGrid: currentGrid, points: 0, hadMatch: false, matchedPositions: new Set() };
  }

  const toRemove = new Set<string>();

  for (const m of matches) {
    if (m.length === 4) {
      const mid = m.cells[1];
      currentGrid[mid.row][mid.col] = {
        ...currentGrid[mid.row][mid.col],
        special: m.direction === 'h' ? 'striped_v' : 'striped_h',
      };
      for (const p of m.cells) {
        if (p.row !== mid.row || p.col !== mid.col) toRemove.add(`${p.row},${p.col}`);
      }
    } else if (m.length >= 5) {
      const mid = m.cells[2];
      currentGrid[mid.row][mid.col] = {
        ...currentGrid[mid.row][mid.col],
        special: 'color_bomb',
      };
      for (const p of m.cells) {
        if (p.row !== mid.row || p.col !== mid.col) toRemove.add(`${p.row},${p.col}`);
      }
    } else {
      for (const p of m.cells) toRemove.add(`${p.row},${p.col}`);
    }
  }

  // Special block effects
  const extraRemove = applySpecialEffects(currentGrid, toRemove);
  for (const k of extraRemove) toRemove.add(k);

  const points = toRemove.size * 50 * (chain + 1);

  // Remove
  for (const key of toRemove) {
    const [r, c] = key.split(',').map(Number);
    (currentGrid[r][c] as any) = null;
  }

  // Gravity
  for (let c = 0; c < GRID_SIZE; c++) {
    let writeRow = GRID_SIZE - 1;
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      if (currentGrid[r][c] !== null) {
        currentGrid[writeRow][c] = { ...currentGrid[r][c]!, row: writeRow, col: c };
        if (writeRow !== r) (currentGrid[r][c] as any) = null;
        writeRow--;
      }
    }
    for (let r = writeRow; r >= 0; r--) {
      currentGrid[r][c] = makeCell(r, c, numColors);
    }
  }

  return { newGrid: currentGrid, points, hadMatch: true, matchedPositions: toRemove };
}


// ────────────────────────── App ──────────────────────────

const App: React.FC = () => {
  const numColorsRef = useRef(4);

  const initGame = useCallback((level: number = 1) => {
    const cfg = getLevelConfig(level);
    numColorsRef.current = cfg.numColors;
    return {
      state: {
        score: 0, level, goal: cfg.goalScore,
        movesLeft: cfg.initialMoves,
        gameOver: false, gameWon: false,
        hammerCount: 1, shuffleCount: 1,
      } as GameState,
      grid: buildCleanGrid(cfg.numColors),
    };
  }, []);

  const [gameState, setGameState] = useState<GameState>(() => initGame(1).state);
  const [grid, setGrid] = useState<GameCell[][]>(() => initGame(1).grid);
  const [selected, setSelected] = useState<Position | null>(null);
  const [combo, setCombo] = useState<number | null>(null);
  const [chainCount, setChainCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hammerMode, setHammerMode] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState<number | null>(null);
  const [matchedCells, setMatchedCells] = useState<Set<string>>(new Set());

  // ─── animated cascade processing ───
  const processBoardAnimated = useCallback(async (startGrid: GameCell[][]) => {
    let g = cloneGrid(startGrid);
    let totalScore = 0;
    let chain = 0;

    // Show the swapped grid first
    setGrid(cloneGrid(g));
    await wait(200);

    while (true) {
      const result = resolveOneStep(cloneGrid(g), numColorsRef.current, chain);

      if (!result.hadMatch) break;

      chain++;
      totalScore += result.points;

      // Step 1: Highlight matched cells (brief flash)
      setMatchedCells(result.matchedPositions);
      setChainCount(chain);
      setCombo(totalScore);
      await wait(300);

      // Step 2: Show the board after removal + gravity (blocks falling down)
      setMatchedCells(new Set());
      g = result.newGrid;
      setGrid(cloneGrid(g));

      // Wait for falling animation
      await wait(400);
    }

    setChainCount(0);
    return { finalGrid: g, totalScore };
  }, []);

  // ─── handle swap ───
  const handleSwap = useCallback(async (from: Position, to: Position) => {
    if (isProcessing || gameState.gameOver) return;
    setIsProcessing(true);

    let g = cloneGrid(grid);

    // Step 1: Show the swap animation
    swapInPlace(g, from.row, from.col, to.row, to.col);
    // Update positions
    g[from.row][from.col] = { ...g[from.row][from.col], row: from.row, col: from.col };
    g[to.row][to.col] = { ...g[to.row][to.col], row: to.row, col: to.col };
    setGrid(cloneGrid(g));
    await wait(250);

    // Check matches
    const matches = findAllMatches(g);

    if (matches.length === 0) {
      // Swap back with animation
      await wait(100);
      swapInPlace(g, from.row, from.col, to.row, to.col);
      g[from.row][from.col] = { ...g[from.row][from.col], row: from.row, col: from.col };
      g[to.row][to.col] = { ...g[to.row][to.col], row: to.row, col: to.col };
      setGrid(cloneGrid(g));
      await wait(200);
      setIsProcessing(false);
      return;
    }

    // Deduct move
    setGameState(prev => ({ ...prev, movesLeft: prev.movesLeft - 1 }));

    // Process cascade with animation
    const { finalGrid, totalScore } = await processBoardAnimated(g);
    setGrid(finalGrid);

    // Update score
    const newScore = gameState.score + totalScore;
    setGameState(prev => ({ ...prev, score: newScore }));

    // Check level up
    if (newScore >= gameState.goal) {
      await triggerLastBlast(finalGrid);

      setGameState(prev => {
        const next = prev.level + 1;
        const cfg = getLevelConfig(next);
        numColorsRef.current = cfg.numColors;

        setShowLevelUp(next);
        setTimeout(() => {
          setShowLevelUp(null);
          setGrid(buildCleanGrid(cfg.numColors));
        }, 2500);

        return {
          ...prev, score: 0, level: next,
          goal: cfg.goalScore, movesLeft: cfg.initialMoves,
          gameWon: false, gameOver: false,
          hammerCount: prev.hammerCount + 1,
          shuffleCount: prev.shuffleCount + 1,
        };
      });
    } else if (gameState.movesLeft - 1 <= 0) {
      setGameState(prev => ({ ...prev, gameOver: true }));
    }

    setTimeout(() => setCombo(null), 600);
    setIsProcessing(false);
  }, [grid, isProcessing, gameState, processBoardAnimated]);

  // ─── Last Blast: Clear remaining special blocks ───
  const triggerLastBlast = useCallback(async (startGrid: GameCell[][]) => {
    let g = cloneGrid(startGrid);

    while (true) {
      let specialPos: Position | null = null;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (g[r][c]?.special !== 'none') {
            specialPos = { row: r, col: c };
            break;
          }
        }
        if (specialPos) break;
      }

      if (!specialPos) break;

      const toRemove = new Set<string>();
      toRemove.add(`${specialPos.row},${specialPos.col}`);
      const extraRemove = applySpecialEffects(g, toRemove);
      for (const k of extraRemove) toRemove.add(k);

      const pts = toRemove.size * 100; // Bonus points for last blast

      setMatchedCells(toRemove);
      setCombo(pts);
      setGameState(prev => ({ ...prev, score: prev.score + pts }));
      await wait(500);

      // Remove and Gravity
      for (const key of toRemove) {
        const [r, c] = key.split(',').map(Number);
        (g[r][c] as any) = null;
      }
      for (let c = 0; c < GRID_SIZE; c++) {
        let wr = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (g[r][c] !== null) {
            g[wr][c] = { ...g[r][c]!, row: wr, col: c };
            if (wr !== r) (g[r][c] as any) = null;
            wr--;
          }
        }
        for (let r = wr; r >= 0; r--) g[r][c] = makeCell(r, c, numColorsRef.current);
      }

      setGrid(cloneGrid(g));
      setMatchedCells(new Set());
      await wait(500);
    }
  }, []);

  // ─── cell click ───
  const handleCellClick = useCallback((pos: Position) => {
    if (isProcessing || gameState.gameOver || showLevelUp) return;

    if (hammerMode) {
      setHammerMode(false);
      if (gameState.hammerCount <= 0) return;
      setIsProcessing(true);

      const g = cloneGrid(grid);
      (g[pos.row][pos.col] as any) = null;

      // Gravity
      for (let c = 0; c < GRID_SIZE; c++) {
        let wr = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (g[r][c] !== null) {
            g[wr][c] = { ...g[r][c]!, row: wr, col: c };
            if (wr !== r) (g[r][c] as any) = null;
            wr--;
          }
        }
        for (let r = wr; r >= 0; r--) g[r][c] = makeCell(r, c, numColorsRef.current);
      }
      setGrid(g);
      setGameState(prev => ({ ...prev, hammerCount: prev.hammerCount - 1 }));

      // Process any resulting matches
      (async () => {
        await wait(300);
        const { finalGrid, totalScore } = await processBoardAnimated(g);
        if (totalScore > 0) {
          setGrid(finalGrid);
          setGameState(prev => ({ ...prev, score: prev.score + totalScore }));
        }
        setIsProcessing(false);
      })();
      return;
    }

    if (!selected) {
      setSelected(pos);
      return;
    }

    const dr = Math.abs(selected.row - pos.row);
    const dc = Math.abs(selected.col - pos.col);
    if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
      handleSwap(selected, pos);
      setSelected(null);
    } else {
      setSelected(pos);
    }
  }, [selected, isProcessing, gameState.gameOver, hammerMode, gameState.hammerCount, grid, handleSwap, showLevelUp, processBoardAnimated]);

  // ─── shuffle ───
  const handleShuffle = useCallback(() => {
    if (gameState.shuffleCount <= 0 || isProcessing) return;
    setGrid(buildCleanGrid(numColorsRef.current));
    setGameState(prev => ({ ...prev, shuffleCount: prev.shuffleCount - 1 }));
  }, [gameState.shuffleCount, isProcessing]);

  // auto-shuffle if no valid move
  useEffect(() => {
    if (isProcessing || gameState.gameOver || showLevelUp) return;
    const g = grid.map(row => row.map(c => ({ ...c })));
    if (!hasValidMove(g)) {
      setTimeout(() => setGrid(buildCleanGrid(numColorsRef.current)), 500);
    }
  }, [grid, isProcessing, gameState.gameOver, showLevelUp]);

  // Initial Level 1 Intro
  useEffect(() => {
    setShowLevelUp(1);
    setTimeout(() => setShowLevelUp(null), 2500);
  }, []);

  // restart
  const handleRestart = useCallback(() => {
    const { state, grid: g } = initGame(1);
    setGameState(state);
    setGrid(g);
    setSelected(null);
    setCombo(null);
    setHammerMode(false);
    setShowLevelUp(null);
  }, [initGame]);

  return (
    <div className="flex flex-col min-h-screen text-white select-none relative overflow-hidden">
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#256af4]/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      <Header stages={STAGES} currentStageIndex={Math.min(Math.floor((gameState.level - 1) / 3), STAGES.length - 1)} />

      <main className="flex-1 flex flex-col lg:flex-row px-4 sm:px-6 lg:px-12 py-4 gap-4 sm:gap-6 lg:gap-12 items-center justify-center max-w-7xl mx-auto w-full">
        <div className="w-full lg:w-auto order-1">
          <SidebarLeft
            gameState={gameState}
            onHammer={() => setHammerMode(!hammerMode)}
            onShuffle={handleShuffle}
            hammerMode={hammerMode}
          />
        </div>

        <div className="relative order-2 scale-[0.85] sm:scale-95 lg:scale-100 origin-center">
          <GameGrid
            grid={grid}
            selected={selected}
            onCellClick={handleCellClick}
            combo={combo}
            chainCount={chainCount}
            isProcessing={isProcessing}
            hammerMode={hammerMode}
            matchedCells={matchedCells}
          />
        </div>
      </main>

      {/* ─── Level Up Overlay ─── */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
            style={{ background: 'radial-gradient(circle, rgba(37,106,244,0.3) 0%, rgba(5,2,10,0.95) 70%)' }}
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: [0, 1.3, 1], rotate: [-20, 5, 0] }}
                transition={{ duration: 0.6, ease: 'backOut' }}
                className="text-2xl sm:text-3xl font-bold text-[#fbff00] tracking-widest uppercase mb-4"
              >
                🎉 LEVEL CLEAR! 🎉
              </motion.div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.4, 1] }}
                transition={{ duration: 0.7, delay: 0.3, ease: 'backOut' }}
                className="text-7xl sm:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-[#256af4] drop-shadow-[0_0_60px_rgba(37,106,244,0.8)]"
              >
                LEVEL {showLevelUp}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
                className="mt-6 text-lg sm:text-xl text-white/60 font-medium"
              >
                준비하세요...
              </motion.div>

              {/* Decorative particles */}
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.5],
                    x: Math.cos(i * 30 * Math.PI / 180) * 200,
                    y: Math.sin(i * 30 * Math.PI / 180) * 200,
                  }}
                  transition={{ duration: 1.5, delay: 0.4 + i * 0.05, ease: 'easeOut' }}
                  className="absolute text-2xl sm:text-3xl"
                  style={{ left: '50%', top: '50%' }}
                >
                  {['✨', '🌟', '💫', '⭐'][i % 4]}
                </motion.div>
              ))}
            </div>
          </motion.div >
        )}
      </AnimatePresence >

      <GameOverModal
        isGameOver={gameState.gameOver}
        isWon={gameState.gameWon}
        score={gameState.score}
        level={gameState.level}
        onRestart={handleRestart}
      />
    </div >
  );
};

export default App;
