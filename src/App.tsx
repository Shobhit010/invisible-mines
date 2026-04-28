/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Skull, 
  RotateCcw, 
  Trophy, 
  ShieldCheck, 
  Eye, 
  BrainCircuit,
  Settings2,
  ChevronRight
} from 'lucide-react';

// --- Types & Constants ---

type GameState = 'START' | 'PREPARATION' | 'REVEAL' | 'MEMORY' | 'EXPLOSION' | 'LEVEL_COMPLETE';

interface Config {
  gridSize: number;
  mineCount: number;
  revealDuration: number;
}

const LEVELS: Config[] = [
  { gridSize: 4, mineCount: 3, revealDuration: 1200 },
  { gridSize: 4, mineCount: 4, revealDuration: 1000 },
  { gridSize: 5, mineCount: 5, revealDuration: 1000 },
  { gridSize: 5, mineCount: 7, revealDuration: 800 },
  { gridSize: 6, mineCount: 8, revealDuration: 800 },
  { gridSize: 6, mineCount: 10, revealDuration: 700 },
  { gridSize: 7, mineCount: 12, revealDuration: 600 },
  { gridSize: 8, mineCount: 15, revealDuration: 500 },
];

const INITIAL_LIVES = 3;

// --- Sub-components ---

const BackgroundGrid = () => (
  <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
    <div className="absolute inset-0 bg-[radial-gradient(#1a1a1a_1px,transparent_1px)] [background-size:40px_40px]"></div>
  </div>
);

// --- Main Game Component ---

export default function App() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [gameState, setGameState] = useState<GameState>('START');
  const [mines, setMines] = useState<Set<number>>(new Set());
  const [clickedTiles, setClickedTiles] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [isExploding, setIsExploding] = useState<number | null>(null);

  const currentConfig = useMemo(() => LEVELS[Math.min(levelIndex, LEVELS.length - 1)], [levelIndex]);
  const totalSafeTiles = useMemo(() => 
    (currentConfig.gridSize * currentConfig.gridSize) - currentConfig.mineCount, 
    [currentConfig]
  );

  // Initialize Level
  const initLevel = useCallback(() => {
    const size = currentConfig.gridSize * currentConfig.gridSize;
    const newMines = new Set<number>();
    while (newMines.size < currentConfig.mineCount) {
      newMines.add(Math.floor(Math.random() * size));
    }
    setMines(newMines);
    setClickedTiles(new Set());
    setIsExploding(null);
    setGameState('PREPARATION');
  }, [currentConfig]);

  // Handle Game Start/Restart
  const startGame = () => {
    setScore(0);
    setLives(INITIAL_LIVES);
    setLevelIndex(0);
    initLevel();
  };

  const nextLevel = () => {
    setLevelIndex(prev => prev + 1);
    setScore(s => s + (currentConfig.mineCount * 10));
    setGameState('PREPARATION');
  };

  useEffect(() => {
    if (gameState === 'PREPARATION') {
      const timer = setTimeout(() => setGameState('REVEAL'), 800);
      return () => clearTimeout(timer);
    }
    if (gameState === 'REVEAL') {
      const timer = setTimeout(() => setGameState('MEMORY'), currentConfig.revealDuration);
      return () => clearTimeout(timer);
    }
  }, [gameState, currentConfig.revealDuration]);

  useEffect(() => {
    if (score > highScore) setHighScore(score);
  }, [score, highScore]);

  // Logic: Tile Click
  const handleTileClick = (index: number) => {
    if (gameState !== 'MEMORY' || clickedTiles.has(index)) return;

    if (mines.has(index)) {
      setGameState('EXPLOSION');
      setIsExploding(index);
      setLives(prev => prev - 1);
      
      // Dramatic pause before resetting or checking game over
      setTimeout(() => {
        if (lives <= 1) {
          setGameState('START');
        } else {
          initLevel();
        }
      }, 1500);
    } else {
      const newClicked = new Set(clickedTiles);
      newClicked.add(index);
      setClickedTiles(newClicked);
      setScore(s => s + 5);

      if (newClicked.size === totalSafeTiles) {
        setGameState('LEVEL_COMPLETE');
      }
    }
  };

  // Logic: Neural Glitch Effect (Mental Stress)
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    if (gameState === 'MEMORY' && levelIndex >= 4) {
      const interval = setInterval(() => {
        if (Math.random() > 0.8) {
          setGlitch(true);
          setTimeout(() => setGlitch(false), 150);
        }
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [gameState, levelIndex]);

  return (
    <motion.div 
      animate={glitch ? { 
        x: [0, -5, 5, -5, 0],
        filter: ['contrast(1)', 'contrast(2) brightness(1.5)', 'contrast(1)']
      } : {}}
      className="flex flex-col h-screen w-full bg-brand-bg text-[#D1D1D1] font-sans overflow-hidden relative"
    >
      <BackgroundGrid />
      
      {/* Scanline Effect */}
      <div className="fixed inset-0 z-40 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] opacity-15" />

      {/* Visual Glitch Overlays */}
      {glitch && (
        <div className="fixed inset-0 z-50 pointer-events-none bg-brand-danger/5 mix-blend-overlay" />
      )}

      {/* Header Section */}
      <header className="p-10 flex justify-between items-end border-b border-white/5 z-10 shrink-0">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.4em] text-white/40 uppercase mb-2">Cognitive Interaction System</span>
          <h1 className="text-4xl font-extralight tracking-tighter text-white">
            INVISIBLE<span className="font-black">MINES</span>
          </h1>
        </div>
        <div className="flex gap-16">
          <div className="flex flex-col items-end">
            <span className="text-[10px] tracking-[0.2em] text-white/30 uppercase">Neural Status</span>
            <span className={`text-2xl font-light ${lives > 1 ? 'text-brand-accent' : 'text-brand-danger'}`}>
              {lives === 3 ? '100%' : lives === 2 ? '66.6%' : lives === 1 ? '33.3%' : 'OFFLINE'}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] tracking-[0.2em] text-white/30 uppercase">Sequence</span>
            <span className="text-2xl font-light text-white">
              {String(levelIndex + 1).padStart(2, '0')} <span className="text-white/20">/ 0{LEVELS.length}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden z-10">
        {/* Sidebar Left: Stats & Status */}
        <aside className="w-64 border-r border-white/5 p-10 flex flex-col justify-between shrink-0">
          <div className="space-y-12">
            <div>
              <h3 className="text-[10px] tracking-[0.2em] text-brand-accent uppercase font-bold mb-4">Current Phase</h3>
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.8)] ${
                  gameState === 'REVEAL' ? 'bg-white' : 
                  gameState === 'EXPLOSION' ? 'bg-brand-danger animate-pulse' : 
                  'bg-brand-accent'
                }`}></div>
                <span className="text-sm tracking-widest uppercase truncate">
                  {gameState === 'START' ? 'Idle' :
                   gameState === 'REVEAL' ? 'Syncing Map' :
                   gameState === 'MEMORY' ? 'Navigate' :
                   gameState === 'EXPLOSION' ? 'System Fail' :
                   'Clearing...'}
                </span>
              </div>
              <p className="text-xs text-white/40 mt-3 leading-relaxed">
                {gameState === 'REVEAL' ? 'Scanning neural patterns. Memorize the anomalies.' :
                 gameState === 'MEMORY' ? 'Mines are hidden. Rely on spatial recall to clear zones.' :
                 'Awaiting initialization signal...'}
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] tracking-[0.2em] text-white/30 uppercase">Memory Metrics</h3>
              <div className="text-[11px] font-mono space-y-2 opacity-60">
                <div className="flex justify-between"><span>Batch Score</span><span className="text-white">{score}</span></div>
                <div className="flex justify-between"><span>High Record</span><span className="text-white">{highScore}</span></div>
                <div className="flex justify-between"><span>Density</span><span className="text-white">{(currentConfig.mineCount / (currentConfig.gridSize * currentConfig.gridSize)).toFixed(2)}</span></div>
              </div>
            </div>
          </div>

          <div>
            <div className="h-1 w-full bg-white/5 rounded-full mb-2 overflow-hidden">
              <motion.div 
                animate={{ width: `${(clickedTiles.size / totalSafeTiles) * 100 || 0}%` }}
                className="h-full bg-white/20" 
              />
            </div>
            <span className="text-[9px] uppercase tracking-tighter text-white/30">Progression Buffer</span>
          </div>
        </aside>

        {/* Central Game Section */}
        <section className="flex-1 flex flex-col items-center justify-center bg-brand-bg-lighter relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
          
          <AnimatePresence mode="wait">
            {gameState === 'START' ? (
              <motion.div
                key="start-screen"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="text-center z-10 max-w-sm px-8"
              >
                <BrainCircuit size={48} className="text-brand-accent mx-auto mb-6 opacity-50" />
                <h2 className="text-xl font-light tracking-[0.3em] uppercase text-white mb-6">Initialize Link</h2>
                <p className="text-xs text-white/40 mb-10 leading-relaxed uppercase tracking-widest leading-loose">
                  Trust your recall.<br/>One deviation results in<br/>immediate disconnection.
                </p>
                <button
                  id="start-button"
                  onClick={startGame}
                  className="w-full py-5 border border-white/10 text-[10px] tracking-[0.4em] uppercase hover:bg-white hover:text-black transition-all bg-white/5 cursor-pointer"
                >
                  Confirm Neural Load
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="game-board"
                initial={{ opacity: 0 }}
                animate={gameState === 'EXPLOSION' ? {
                  x: [0, -10, 10, -10, 10, 0],
                  y: [0, 5, -5, 5, -5, 0],
                } : { opacity: 1 }}
                className="relative z-10"
              >
                <div 
                  id="grid-container"
                  className="grid gap-3 p-4 bg-white/[0.02] border border-white/5 rounded-xl shadow-2xl"
                  style={{
                    gridTemplateColumns: `repeat(${currentConfig.gridSize}, 1fr)`,
                    width: 'min(80vw, 500px)',
                    aspectRatio: '1/1'
                  }}
                >
                  {Array.from({ length: currentConfig.gridSize * currentConfig.gridSize }).map((_, i) => (
                    <Tile
                      key={i}
                      index={i}
                      isMine={mines.has(i)}
                      isRevealed={gameState === 'REVEAL'}
                      isClicked={clickedTiles.has(i)}
                      isExploding={isExploding === i}
                      gameState={gameState}
                      onClick={() => handleTileClick(i)}
                    />
                  ))}
                </div>

                {/* State Progress Bar */}
                {gameState === 'REVEAL' && (
                  <div className="absolute -bottom-16 left-0 right-0 px-4">
                    <div className="w-full h-[2px] bg-white/5 overflow-hidden">
                      <motion.div 
                        initial={{ width: '100%' }}
                        animate={{ width: '0%' }}
                        transition={{ duration: currentConfig.revealDuration / 1000, ease: 'linear' }}
                        className="h-full bg-brand-accent shadow-[0_0_15px_rgba(52,211,153,0.5)]"
                      />
                    </div>
                    <div className="text-[10px] text-white/30 uppercase mt-4 tracking-[0.4em] text-center font-light">
                      Syncing Neural Matrix...
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Level Complete Overlay */}
          <AnimatePresence>
            {gameState === 'LEVEL_COMPLETE' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-brand-bg/90 backdrop-blur-xl z-50"
              >
                <div className="text-center p-12 border border-brand-accent/20 rounded-2xl bg-brand-accent/5">
                  <Trophy size={48} className="text-brand-accent mx-auto mb-6" />
                  <h2 className="text-2xl font-light uppercase tracking-[0.4em] text-white mb-2">Sync Successful</h2>
                  <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-10">Data Integrity Maintained</p>
                  <button
                    id="next-level-button"
                    onClick={nextLevel}
                    className="px-12 py-4 border border-brand-accent/40 text-brand-accent uppercase text-[10px] tracking-[0.3em] hover:bg-brand-accent hover:text-black transition-all"
                  >
                    Load Next Sequence
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Sidebar Right: Controls & Help */}
        <aside className="w-64 border-l border-white/5 p-10 flex flex-col shrink-0">
          <div className="mb-auto">
            <h3 className="text-[10px] tracking-[0.2em] text-white/30 uppercase mb-8">System Analytics</h3>
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-widest text-white/40">Stress impact</span>
                <span className={`text-[10px] font-mono ${glitch ? 'text-brand-danger animate-pulse' : 'text-white'}`}>
                  {glitch ? 'CRITICAL' : levelIndex > 4 ? 'HIGH' : 'LOW'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-widest text-white/40">Grid Load</span>
                <span className="text-[10px] font-mono text-white">{currentConfig.gridSize}x{currentConfig.gridSize}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-widest text-white/40">Recall Buffer</span>
                <span className="text-[10px] font-mono text-white">{(currentConfig.revealDuration / 1000).toFixed(1)}s</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <button 
              id="reset-grid-button"
              onClick={startGame}
              className="w-full py-4 border border-white/10 text-[10px] tracking-[0.3em] uppercase hover:bg-white hover:text-black transition-colors bg-white/5"
            >
              Reset Terminal
            </button>
            <button className="w-full py-4 border border-white/10 text-[10px] tracking-[0.3em] uppercase opacity-20 cursor-not-allowed">
              Hint Replay
            </button>
          </div>
        </aside>
      </main>

      {/* Bottom Bar: Status & Version */}
      <footer className="px-10 py-6 border-t border-white/5 flex justify-between items-center bg-brand-bg-darker shrink-0 z-10">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${gameState === 'EXPLOSION' ? 'bg-brand-danger shadow-[0_0_10px_red]' : 'bg-brand-accent shadow-[0_0_10px_#34d399]'}`}></span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/40">
              {gameState === 'EXPLOSION' ? 'System Vulnerability Detected' : 'Core System Nominal'}
            </span>
          </div>
          <div className="text-[9px] uppercase tracking-[0.2em] text-white/20 italic hidden md:block">
            "Recall is the only pathway to clearance."
          </div>
        </div>
        <div className="text-[9px] font-mono text-white/20 uppercase tracking-tighter">
          v1.2.0 // Neural Memory Interaction Arch.
        </div>
      </footer>
    </motion.div>
  );
}

// --- Tile Component ---

interface TileProps {
  index: number;
  isMine: boolean;
  isRevealed: boolean;
  isClicked: boolean;
  isExploding: boolean;
  gameState: GameState;
  onClick: () => void;
}

function Tile({ isMine, isRevealed, isClicked, isExploding, onClick, gameState }: TileProps) {
  const getVariants = () => {
    if (isExploding) return { 
      backgroundColor: '#ef4444', 
      scale: [1, 1.2, 0], 
      borderRadius: '50%',
      boxShadow: '0 0 30px #ef4444' 
    };
    if (isRevealed && isMine) return { 
      backgroundColor: '#ef4444', 
      scale: 1,
      boxShadow: '0 0 10px #ef4444',
      borderColor: 'transparent'
    };
    if (isClicked) return { 
      backgroundColor: 'rgba(52, 211, 153, 0.1)', 
      scale: 0.95,
      borderColor: 'rgba(52, 211, 153, 0.3)',
      boxShadow: 'inset 0 0 15px rgba(52, 211, 153, 0.05)'
    };
    return { 
      backgroundColor: 'rgba(255,255,255,0.03)', 
      scale: 1,
      borderColor: 'rgba(255,255,255,0.06)'
    };
  };

  return (
    <motion.button
      whileHover={gameState === 'MEMORY' && !isClicked ? { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.15)' } : {}}
      whileTap={gameState === 'MEMORY' && !isClicked ? { scale: 0.95 } : {}}
      animate={getVariants()}
      transition={isExploding ? {
        duration: 0.4,
        ease: 'easeOut'
      } : { 
        type: 'spring', 
        stiffness: 400, 
        damping: 30,
        duration: 0.2
      }}
      onClick={onClick}
      disabled={gameState !== 'MEMORY' || isClicked}
      className={`relative w-full h-full rounded-sm border flex items-center justify-center overflow-hidden transition-colors cursor-crosshair
        ${isClicked ? 'pointer-events-none' : ''}`}
    >
      <AnimatePresence>
        {isRevealed && isMine && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="text-white"
          >
            <Skull size={16} strokeWidth={2} />
          </motion.div>
        )}
        
        {isClicked && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-brand-accent font-mono text-[10px] font-bold"
          >
            +
          </motion.div>
        )}

        {isExploding && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 bg-white"
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}
