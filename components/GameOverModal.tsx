
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface GameOverModalProps {
    isGameOver: boolean;
    isWon: boolean;
    score: number;
    level: number;
    onRestart: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ isGameOver, isWon, score, level, onRestart }) => {
    if (!isGameOver) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center"
            >
                <motion.div
                    initial={{ scale: 0.5, y: 50, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: "spring", duration: 0.5 }}
                    className="glass-panel p-12 rounded-3xl max-w-lg w-full text-center"
                >
                    {isWon ? (
                        <>
                            <motion.div
                                animate={{ rotate: [0, 10, -10, 0] }}
                                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                                className="text-8xl mb-6"
                            >
                                🎉
                            </motion.div>
                            <h2 className="text-5xl font-black text-[#fbff00] mb-4 uppercase tracking-tight">
                                레벨 클리어!
                            </h2>
                            <p className="text-xl text-white/80 mb-2">
                                축하합니다! 레벨 {level}을 완료했습니다!
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="text-8xl mb-6">😢</div>
                            <h2 className="text-5xl font-black text-[#ff0055] mb-4 uppercase tracking-tight">
                                게임 오버
                            </h2>
                            <p className="text-xl text-white/80 mb-2">
                                목표 점수에 도달하지 못했습니다
                            </p>
                        </>
                    )}

                    <div className="my-8 p-6 bg-white/5 rounded-2xl">
                        <div className="text-sm text-white/60 mb-2 uppercase tracking-widest">최종 점수</div>
                        <div className="text-4xl font-black text-white">{score.toLocaleString()}</div>
                    </div>

                    <button
                        onClick={onRestart}
                        className="w-full py-4 px-8 bg-gradient-to-r from-[#256af4] to-[#ff0055] rounded-full font-bold text-lg text-white uppercase tracking-wider hover:scale-105 active:scale-95 transition-transform"
                    >
                        다시 시작
                    </button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default GameOverModal;
