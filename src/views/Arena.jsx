import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../store/useGameStore';
import { synth } from '../utils/audioApi';
import { ArrowUpCircle, ArrowDownCircle, Clock, Play, Pause, OctagonX, ChevronRight, Home } from 'lucide-react';

const AvatarBadge = ({ shape, colorClass }) => {
  if (shape === 'Sphere') {
     return <div className={`w-8 h-8 rounded-full ${colorClass}`}></div>;
  }
  if (shape === 'Pyramid') {
     return (
        <div 
          className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[28px]"
          style={{ borderBottomColor: 'currentcolor' }}
        />
     );
  }
  return <div className={`w-8 h-8 rounded-sm ${colorClass}`}></div>;
};

const Arena = () => {
  const { config, players, gameState, submitGuess, nextTurn, beginRound, togglePause, setPhase, resetGame } = useGameStore();
  const [guess, setGuess] = useState('');
  const [timer, setTimer] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [showTransition, setShowTransition] = useState(false);
  const [roundStats, setRoundStats] = useState(null);
  const inputRef = useRef(null);
  const [wrongGuessMsg, setWrongGuessMsg] = useState(null);
  const [isShaking, setIsShaking] = useState(false);
  
  const currentPlayer = players[gameState.currentPlayerIndex];
  
  // Shake effect for wrong guess
  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };
  
  // Escape key to toggle pause, Enter key for contextual actions
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && gameState.gameStarted && !showTransition) {
        togglePause();
      }
      if (e.key === 'Enter') {
        if (!gameState.gameStarted && !showTransition) {
          beginRound();
        } else if (gameState.isPaused && gameState.gameStarted) {
          togglePause();
        } else if (showTransition) {
          handleNextRound();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.gameStarted, showTransition, gameState.isPaused, togglePause, beginRound]);

  // Auto-focus input when game is active
  useEffect(() => {
    if (gameState.gameStarted && !gameState.isPaused && !showTransition && !gameState.isWinner) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [gameState.gameStarted, gameState.isPaused, showTransition, gameState.isWinner, gameState.hint]);
  
  // Timer logic
  useEffect(() => {
    let interval;
    if (gameState.gameStarted && !gameState.isPaused && !gameState.isWinner && !showTransition) {
      interval = setInterval(() => {
        setTimer(prev => prev + 10);
      }, 10);
    }
    return () => clearInterval(interval);
  }, [gameState.gameStarted, gameState.isPaused, gameState.isWinner, showTransition]);

  // Reset round timer when switching turns
  useEffect(() => {
    setGuess('');
    setTimer(0);
  }, [gameState.currentPlayerIndex, gameState.currentRound]);

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    const msStr = (Math.floor((ms % 1000) / 10)).toString().padStart(2, '0');
    return `${m}:${s}.${msStr}`;
  };
  const handleGuess = (e) => {
    e.preventDefault();
    const currentGuess = guess;
    if (!currentGuess) return;

    // Clear the input immediately for a "refresh" feel
    setGuess('');

    if (!gameState.isWinner && !gameState.isPaused) {
      const g = parseInt(currentGuess, 10);
      const result = submitGuess(g, timer);
      
      const pState = useGameStore.getState().players[gameState.currentPlayerIndex];
      
      if (result === 'win') {
        synth.playSuccess();
        setTimeout(() => {
          const updatedState = useGameStore.getState();
          const p = updatedState.players[gameState.currentPlayerIndex];
          showRoundEnd(p.roundAttempts, timer, true);
        }, 1500);
      } else {
        // Wrong guess feedback
        synth.playError();
        triggerShake();
        
        const currentAttempts = pState.roundAttempts;
        if (!config.override && currentAttempts >= config.baseAttempts) {
           // Turn over - show results much faster
           setTimeout(() => {
             const updatedState = useGameStore.getState();
             const p = updatedState.players[gameState.currentPlayerIndex];
             showRoundEnd(p.roundAttempts, timer, false);
           }, 600);
        } else {
           showWrongPopup(WRONG_MESSAGES[Math.floor(Math.random() * WRONG_MESSAGES.length)]);
        }
      }
    }
  };

  const showRoundEnd = (atts, roundTime, isWin) => {
    const newTotalTime = totalTime + roundTime;
    setTotalTime(newTotalTime);
    setRoundStats({ attempts: atts, time: roundTime, totalTime: newTotalTime, isWin, playerName: currentPlayer?.name });
    setShowTransition(true);
  };

  const handleNextRound = () => {
    setShowTransition(false);
    setRoundStats(null);
    nextTurn();
  };

  const isTimerLow = config.difficulty === 'Insane' && (timer > 10000);
  const unlimitedAttempts = config.override;
  const attemptsLeft = unlimitedAttempts ? '∞' : Math.max(0, config.baseAttempts - (currentPlayer?.roundAttempts || 0));

  // Figure out who plays next for the transition overlay
  const getNextPlayerName = () => {
    const nextIdx = (gameState.currentPlayerIndex + 1) % players.length;
    return players[nextIdx]?.name || 'Player 1';
  };

  return (
    <div className="w-full h-screen flex flex-col items-center justify-between p-6 overflow-hidden relative">
      
      {/* Top Header */}
      <div className="w-full max-w-7xl flex justify-between items-start z-10">
        <div className="flex flex-col space-y-4">
           <div className={`glass-panel p-4 flex flex-col items-center space-y-1 transition-colors ${isTimerLow ? 'text-red-500 shadow-[0_0_15px_#ef4444]' : 'text-neon-cyan'}`}>
             <div className="flex items-center space-x-3">
               <Clock className={`w-6 h-6 ${isTimerLow ? 'animate-pulse' : ''}`} />
               <span className="font-orbitron font-bold text-3xl tracking-widest">{formatTime(timer)}</span>
             </div>
             <span className="text-xs text-white/40 font-inter">Total: {formatTime(totalTime + timer)}</span>
           </div>
           
           {gameState.gameStarted && !gameState.isWinner && !showTransition && !gameState.isPaused && (
             <div className="flex space-x-2">
                 <button 
                   onClick={togglePause}
                   className="glass-panel p-3 text-white/70 hover:text-white transition-colors flex items-center space-x-2"
                 >
                   <Pause className="w-5 h-5" />
                   <span className="font-orbitron text-xs">PAUSE</span>
                 </button>
                 {config.override && (
                   <button 
                     onClick={() => setPhase('results')}
                     className="glass-panel p-3 text-red-400 hover:text-red-300 hover:shadow-[0_0_10px_#f87171] transition-all flex items-center space-x-2"
                   >
                     <OctagonX className="w-5 h-5" />
                     <span className="font-orbitron text-xs font-bold">END SIMULATION</span>
                   </button>
                 )}
             </div>
           )}
        </div>

        <div className="glass-panel p-4 flex flex-col items-end space-y-2 text-right">
          <span className="font-orbitron text-electric-purple text-sm tracking-widest font-bold">
             {config.override ? 'FREESTYLE MODE' : `ROUND ${gameState.currentRound} / ${config.totalRounds}`}
          </span>
          <div className="flex items-center space-x-4 border-t border-white/10 pt-2">
            <div className={`text-${currentPlayer?.color?.name?.toLowerCase() || 'white'}`}>
                <AvatarBadge shape={currentPlayer?.shape} colorClass={currentPlayer?.color?.class} />
            </div>
            <span className="font-inter text-white text-xl font-semibold tracking-wider uppercase">{currentPlayer?.name}</span>
          </div>
          <span className="text-white/50 text-xs font-orbitron">TURN ATTEMPTS LEFT: {attemptsLeft}</span>
        </div>
      </div>

      {/* Main Cube / Question Box */}
      <div className={`flex-1 flex flex-col items-center justify-center w-full z-10 transition-opacity ${gameState.isPaused ? 'opacity-20' : 'opacity-100'}`}>
        
        {/* Hint Area */}
        <div className="h-16 mb-8 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {gameState.hint && !gameState.isWinner && (
              <motion.div
                key={gameState.hint.message}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex items-center space-x-3 font-orbitron text-3xl font-bold tracking-widest ${gameState.hint.type === 'higher' ? 'text-red-400 drop-shadow-[0_0_10px_#f87171]' : 'text-blue-400 drop-shadow-[0_0_10px_#60a5fa]'}`}
              >
                {gameState.hint.type === 'higher' ? <ArrowUpCircle className="w-10 h-10" /> : <ArrowDownCircle className="w-10 h-10" />}
                <span>{gameState.hint.message}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Wrong Guess Popup Overlay */}
        <AnimatePresence>
          {wrongGuessMsg && (
            <motion.div
              key="wrong-guess-popup"
              initial={{ opacity: 0, scale: 0.8, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] bg-cyber-navy/90 backdrop-blur-xl border-2 border-red-500/50 p-8 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.3)] flex flex-col items-center justify-center space-y-4 pointer-events-none"
            >
              <div className="w-16 h-16 rounded-full border-4 border-red-500 flex items-center justify-center">
                 <OctagonX className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="font-orbitron text-2xl text-white font-bold tracking-widest">{wrongGuessMsg}</h3>
              <p className="font-inter text-red-400/80 text-sm tracking-widest uppercase">Input Refreshed</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Isometric Cube */}
        <div className="relative w-48 h-48 sm:w-64 sm:h-64 mb-12">
          <div className={`w-full h-full isometric-cube ${gameState.isWinner ? 'shattered' : ''} border-4 border-neon-cyan/50 bg-black/60 shadow-neon-cyan flex items-center justify-center`}>
             <span className={`font-orbitron font-black transition-all duration-1000 ${gameState.isWinner ? 'text-7xl text-yellow-400 drop-shadow-[0_0_20px_#facc15]' : 'text-8xl text-neon-cyan neon-text-cyan'}`}>
                 {gameState.isWinner ? gameState.targetNumber : '?'}
             </span>
             <div className="absolute inset-0 border-t-[20px] border-l-[20px] border-b-[20px] border-r-[20px] border-transparent border-t-white/10 border-l-white/5 box-border pointer-events-none mix-blend-overlay"></div>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <motion.div 
        className="w-full max-w-md z-10"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <form onSubmit={handleGuess} className="flex flex-col space-y-4">
          <motion.input 
            type="number"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            disabled={gameState.isWinner || (!unlimitedAttempts && attemptsLeft <= 0) || !gameState.gameStarted || gameState.isPaused}
            placeholder={`Guess (${config.minRange} - ${config.maxRange})`}
            ref={inputRef}
            autoFocus
            animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={`w-full bg-black/50 backdrop-blur-md border rounded-xl py-6 text-center font-orbitron text-3xl text-white outline-none focus:border-neon-cyan shadow-lg transition-all placeholder-white/20 disabled:opacity-50 ${isShaking ? 'border-red-500 shadow-[0_0_20px_#ef4444]' : 'border-white/20'}`}
          />
          <button 
            type="submit"
            disabled={gameState.isWinner || (!unlimitedAttempts && attemptsLeft <= 0) || !guess || !gameState.gameStarted || gameState.isPaused}
            onClick={() => synth.playClick()}
            className="group py-4 rounded-xl bg-neon-cyan/10 border border-neon-cyan hover:bg-neon-cyan hover:text-black font-orbitron font-bold text-xl tracking-widest text-neon-cyan transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {gameState.isWinner ? 'CORRECT!' : 'SUBMIT GUESS'}
          </button>
        </form>
      </motion.div>

      {/* ===== Start Game Overlay — shows who plays first ===== */}
      <AnimatePresence>
         {!gameState.gameStarted && !showTransition && (
            <motion.div 
              initial={{ backdropFilter: "blur(0px)", backgroundColor: "rgba(10,11,30,0)" }}
              animate={{ backdropFilter: "blur(8px)", backgroundColor: "rgba(10,11,30,0.85)" }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex flex-col items-center justify-center p-4"
            >
               <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }} className="bg-black/60 border border-neon-cyan p-10 rounded-2xl shadow-[0_0_40px_#00f2fe] flex flex-col items-center text-center max-w-lg">
                  <h2 className="font-orbitron font-black text-4xl text-white mb-4">TARGET ACQUIRED</h2>
                  
                  <div className="mb-6 py-4 px-8 border border-white/10 rounded-xl bg-white/5">
                    <p className="font-inter text-white/50 text-sm mb-2 tracking-widest">FIRST TO PLAY</p>
                    <div className="flex items-center justify-center space-x-4">
                      <AvatarBadge shape={currentPlayer?.shape} colorClass={currentPlayer?.color?.class} />
                      <span className="font-orbitron text-2xl text-neon-cyan font-bold uppercase">{currentPlayer?.name}</span>
                    </div>
                  </div>

                  <p className="font-inter text-white/60 mb-8 text-sm">
                    Range: <span className="text-white font-semibold">{config.minRange} – {config.maxRange}</span>
                    <span className="mx-3 text-white/30">|</span>
                    Attempts: <span className="text-white font-semibold">{unlimitedAttempts ? '∞' : config.baseAttempts}</span>
                    <span className="mx-3 text-white/30">|</span>
                    Rounds: <span className="text-white font-semibold">{config.override ? '∞' : config.totalRounds}</span>
                  </p>

                  <motion.button 
                    onClick={beginRound}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-3 py-4 px-12 bg-gradient-to-r from-neon-cyan to-electric-purple text-white font-orbitron font-bold text-2xl rounded-lg shadow-[0_0_20px_#00f2fe] transition-all"
                  >
                    <Play className="w-7 h-7" />
                    <span>START GAME</span>
                  </motion.button>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>

      {/* ===== Paused Overlay with Resume + Main Menu ===== */}
      <AnimatePresence>
         {gameState.isPaused && gameState.gameStarted && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center space-y-8"
            >
               <h2 className="font-orbitron font-black text-6xl text-white tracking-widest drop-shadow-2xl">SYSTEM PAUSED</h2>
               <p className="font-inter text-white/40 text-sm tracking-widest">Press ESC to resume</p>
               <div className="flex flex-col space-y-4 w-full max-w-xs">
                 <motion.button
                   onClick={togglePause}
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   className="flex items-center justify-center space-x-3 py-4 px-10 bg-gradient-to-r from-green-500 to-green-400 text-black font-orbitron font-bold text-2xl rounded-lg shadow-[0_0_20px_#22c55e] transition-transform w-full"
                 >
                   <Play className="w-7 h-7" />
                   <span>RESUME</span>
                 </motion.button>
                 <motion.button
                   onClick={() => { resetGame(); setPhase('landing'); }}
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   className="flex items-center justify-center space-x-3 py-3 px-10 border-2 border-white/30 text-white/70 hover:border-white hover:text-white font-orbitron font-bold text-lg rounded-lg transition-all w-full"
                 >
                   <Home className="w-5 h-5" />
                   <span>MAIN MENU</span>
                 </motion.button>
               </div>
            </motion.div>
         )}
      </AnimatePresence>

      {/* ===== End-of-Round Overlay — with manual "Next Round" button ===== */}
      <AnimatePresence>
        {showTransition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-cyber-navy/95 backdrop-blur-md flex flex-col items-center justify-center text-center px-4"
          >
             <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="space-y-6 w-full max-w-md"
            >
              {/* Title */}
              <h2 className={`font-orbitron text-4xl md:text-6xl font-black tracking-widest uppercase ${roundStats?.isWin ? 'text-yellow-400 drop-shadow-[0_0_15px_#facc15]' : 'text-red-500 drop-shadow-[0_0_15px_#ef4444]'}`}>
                 {roundStats?.isWin ? 'TARGET SECURED' : 'BETTER LUCK NEXT TIME'}
              </h2>

              {/* Player who just played */}
              <p className="font-inter text-white/60 text-lg">
                Player: <span className="text-white font-bold">{roundStats?.playerName}</span>
              </p>
              
              {/* Stats */}
              <div className="flex flex-col space-y-3 py-6 border-y border-white/20">
                 <div className="flex justify-between font-orbitron text-xl">
                    <span className="text-white/50">ROUND TIME:</span>
                    <span className="text-neon-cyan font-bold">{formatTime(roundStats?.time || 0)}</span>
                 </div>
                 <div className="flex justify-between font-orbitron text-xl">
                    <span className="text-white/50">ATTEMPTS USED:</span>
                    <span className="text-white font-bold">{roundStats?.attempts}</span>
                 </div>
                 <div className="flex justify-between font-orbitron text-lg border-t border-white/10 pt-3">
                    <span className="text-electric-purple">TOTAL TIME:</span>
                    <span className="text-electric-purple font-bold">{formatTime(roundStats?.totalTime || 0)}</span>
                 </div>
                 {!roundStats?.isWin && (
                    <div className="flex justify-between font-orbitron text-lg mt-2 text-red-300 border-t border-white/10 pt-3">
                      <span>ACTUAL TARGET:</span>
                      <span className="font-bold">{gameState.targetNumber}</span>
                    </div>
                 )}
              </div>

              {/* Next Round Button */}
              <motion.button
                onClick={handleNextRound}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center justify-center space-x-3 w-full py-4 bg-gradient-to-r from-neon-cyan to-electric-purple text-white font-orbitron font-bold text-xl rounded-lg shadow-[0_0_15px_#00f2fe] transition-all mt-4"
              >
                <span>NEXT ROUND</span>
                <ChevronRight className="w-6 h-6" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};


export default Arena;
