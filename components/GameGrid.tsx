
import React, { useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameCell, Position } from '../types';
import { GRID_SIZE, COLOR_MAP, GLOW_MAP, SPECIAL_ICONS } from '../constants';

interface GameGridProps {
  grid: GameCell[][];
  selected: Position | null;
  onCellClick: (pos: Position) => void;
  combo: number | null;
  chainCount: number;
  isProcessing: boolean;
  hammerMode: boolean;
  matchedCells: Set<string>;
}

const GameGrid: React.FC<GameGridProps> = ({
  grid, selected, onCellClick, combo, chainCount, isProcessing, hammerMode, matchedCells,
}) => {
  const dragStart = useRef<Position | null>(null);

  const handlePointerDown = useCallback((pos: Position) => {
    if ('vibrate' in navigator) navigator.vibrate(30);
    dragStart.current = pos;
    onCellClick(pos);
  }, [onCellClick]);

  const handlePointerMove = useCallback((e: React.PointerEvent, pos: Position) => {
    if (!dragStart.current || isProcessing) return;
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const cellSize = rect.width;
    const dx = e.clientX - (rect.left + cellSize / 2);
    const dy = e.clientY - (rect.top + cellSize / 2);
    const threshold = cellSize * 0.5;

    let target: Position | null = null;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
      target = { row: pos.row, col: pos.col + (dx > 0 ? 1 : -1) };
    } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > threshold) {
      target = { row: pos.row + (dy > 0 ? 1 : -1), col: pos.col };
    }

    if (target && target.row >= 0 && target.row < GRID_SIZE && target.col >= 0 && target.col < GRID_SIZE) {
      dragStart.current = null;
      onCellClick(target);
    }
  }, [onCellClick, isProcessing]);

  const handlePointerUp = useCallback(() => {
    dragStart.current = null;
  }, []);

  const isSelected = (r: number, c: number) =>
    selected !== null && selected.row === r && selected.col === c;

  const isMatched = (r: number, c: number) =>
    matchedCells.has(`${r},${c}`);

  const chainLabel = chainCount >= 3 ? 'AMAZING!!' : chainCount >= 2 ? 'GREAT!' : 'SWEET!';
  const chainEmoji = chainCount >= 3 ? '🔥🔥🔥' : chainCount >= 2 ? '⚡⚡' : '✨';

  return (
    <div className="relative">
      <div className={`glass-panel p-3 sm:p-4 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl transition-all ${hammerMode ? 'ring-4 ring-[#ff0055] shadow-[0_0_40px_rgba(255,0,85,0.5)]' : ''}`}>
        <div
          className="grid gap-1 sm:gap-1.5 bg-white/5 p-3 sm:p-4 rounded-[1.5rem] sm:rounded-[2rem]"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          }}
        >
          <AnimatePresence mode="popLayout">
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const matched = isMatched(r, c);
                const sel = isSelected(r, c);

                return (
                  <motion.div
                    key={cell.id}
                    layout
                    initial={{ scale: 0, opacity: 0, y: -60 }}
                    animate={{
                      scale: matched ? [1, 1.3, 0] : sel ? 1.12 : 1,
                      opacity: matched ? [1, 1, 0] : 1,
                      y: 0,
                      rotate: matched ? [0, 10, -10] : 0,
                    }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{
                      layout: { type: 'spring', stiffness: 200, damping: 22, mass: 0.8 },
                      scale: matched ? { duration: 0.3 } : { duration: 0.12 },
                      y: { type: 'spring', stiffness: 250, damping: 20 },
                      opacity: matched ? { duration: 0.3 } : { duration: 0.15 },
                    }}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handlePointerDown({ row: r, col: c });
                    }}
                    onPointerMove={(e) => handlePointerMove(e, { row: r, col: c })}
                    onPointerUp={handlePointerUp}
                    className={`
                      w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12
                      rounded-xl sm:rounded-2xl cursor-pointer select-none
                      ${COLOR_MAP[cell.color]} ${GLOW_MAP[cell.color]}
                      relative flex items-center justify-center overflow-hidden touch-none
                      transition-shadow duration-150
                      ${sel ? 'ring-[3px] ring-white shadow-[0_0_20px_rgba(255,255,255,0.5)] z-10' : ''}
                      ${matched ? 'z-20' : ''}
                      ${hammerMode ? 'cursor-crosshair' : ''}
                    `}
                    style={{
                      WebkitTapHighlightColor: 'transparent',
                      WebkitTouchCallout: 'none',
                      WebkitUserSelect: 'none',
                    }}
                    whileTap={{ scale: 0.88 }}
                  >
                    {/* Candy shine */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-black/25 pointer-events-none rounded-xl sm:rounded-2xl" />
                    <div className="absolute w-2 h-2 sm:w-2.5 sm:h-2.5 bg-white/35 rounded-full top-1 left-1 sm:top-1.5 sm:left-1.5 blur-[1px] pointer-events-none" />

                    {/* Special icon */}
                    {cell.special !== 'none' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1, rotate: [0, 360] }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0 flex items-center justify-center text-base sm:text-lg pointer-events-none font-bold drop-shadow-lg z-10"
                      >
                        {SPECIAL_ICONS[cell.special]}
                      </motion.div>
                    )}

                    {/* Matched flash */}
                    {matched && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 bg-white rounded-xl sm:rounded-2xl pointer-events-none"
                      />
                    )}

                    {/* Hammer target */}
                    {hammerMode && (
                      <div className="absolute inset-0 flex items-center justify-center text-base sm:text-lg pointer-events-none opacity-70">
                        🔨
                      </div>
                    )}
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Combo / Chain display */}
      <AnimatePresence>
        {combo !== null && (
          <motion.div
            initial={{ scale: 0, opacity: 0, y: 30 }}
            animate={{ scale: [1, 1.15, 1.05], opacity: 1, y: 0 }}
            exit={{ scale: 1.5, opacity: 0, y: -30 }}
            transition={{ duration: 0.4, ease: 'backOut' }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-50"
          >
            <div className="text-center">
              <motion.div
                className="text-5xl sm:text-6xl font-black italic tracking-tighter text-white uppercase"
                style={{
                  textShadow: '0 0 40px rgba(37,106,244,0.9), 0 0 80px rgba(37,106,244,0.5)',
                }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 0.3, repeat: Infinity }}
              >
                +{combo}
              </motion.div>

              {chainCount > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-lg sm:text-xl font-bold text-[#fbff00] tracking-widest uppercase mt-2"
                >
                  {chainEmoji} {chainCount}x CHAIN - {chainLabel} {chainEmoji}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GameGrid;
