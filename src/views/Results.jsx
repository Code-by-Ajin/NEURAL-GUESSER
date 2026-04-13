import React from 'react';
import { motion } from 'framer-motion';
import useGameStore from '../store/useGameStore';
import { Trophy, RefreshCcw, Power } from 'lucide-react';

const Results = () => {
  const { players, resetGame, setPhase } = useGameStore();

  const sortedPlayers = [...players].sort((a, b) => {
    if (a.totalAttempts === b.totalAttempts) {
       return (a.fastestTime || Infinity) - (b.fastestTime || Infinity);
    }
    return a.totalAttempts - b.totalAttempts;
  });

  const podium = sortedPlayers.slice(0, 3);
  const others = sortedPlayers.slice(3);

  const formatTime = (ms) => {
    if (!ms) return '--';
    const s = Math.floor(ms / 1000);
    const msStr = (Math.floor((ms % 1000) / 10)).toString().padStart(2, '0');
    return `${s}.${msStr}s`;
  };

  const getPodiumColor = (index) => {
     if (index === 0) return 'shadow-[0_0_30px_#facc15] border-yellow-400 bg-yellow-400/10 text-yellow-400';
     if (index === 1) return 'shadow-[0_0_20px_#94a3b8] border-slate-300 bg-slate-300/10 text-slate-300';
     if (index === 2) return 'shadow-[0_0_20px_#b45309] border-amber-600 bg-amber-600/10 text-amber-600';
     return '';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center w-full max-w-4xl p-6"
    >
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-12"
      >
        <h2 className="font-orbitron font-black text-5xl md:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-electric-purple to-neon-cyan neon-text-cyan mb-4 tracking-widest leading-tight">
          SYSTEM<br/>EVALUATION
        </h2>
        <p className="font-inter text-white/50 tracking-widest text-sm md:text-base">RANKING PROTOCOL COMPLETE</p>
      </motion.div>

      {/* Podium */}
      <div className="flex flex-col md:flex-row items-end justify-center w-full gap-4 md:gap-8 mb-16 h-auto md:h-64">
        {/* 2nd Place */}
        {podium[1] && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            transition={{ delay: 0.6 }}
            className={`w-full md:w-1/3 border p-4 rounded-t-xl flex flex-col items-center pb-8 ${getPodiumColor(1)}`}
          >
            <span className="font-orbitron font-bold text-2xl mb-2">2ND</span>
            <span className="font-inter font-bold text-lg text-white mb-2">{podium[1].name}</span>
            <span className="text-sm font-orbitron opacity-80">{podium[1].totalAttempts} ATTEMPTS</span>
            <span className="text-xs font-inter opacity-60">BEST: {formatTime(podium[1].fastestTime)}</span>
          </motion.div>
        )}

        {/* 1st Place */}
        {podium[0] && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            transition={{ delay: 0.8 }}
            className={`w-full md:w-1/3 border p-6 rounded-t-xl flex flex-col items-center pb-12 relative ${getPodiumColor(0)}`}
          >
            <Trophy className="absolute -top-10 w-12 h-12 text-yellow-400 drop-shadow-[0_0_10px_#facc15]" />
            <span className="font-orbitron font-black text-4xl mb-2">1ST</span>
            <span className="font-inter font-bold text-2xl text-white mb-2 text-center">{podium[0].name}</span>
            <span className="text-base font-orbitron font-bold opacity-90">{podium[0].totalAttempts} ATTEMPTS</span>
            <span className="text-sm font-inter opacity-80">BEST: {formatTime(podium[0].fastestTime)}</span>
          </motion.div>
        )}

        {/* 3rd Place */}
        {podium[2] && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            transition={{ delay: 0.4 }}
            className={`w-full md:w-1/3 border p-4 rounded-t-xl flex flex-col items-center pb-4 ${getPodiumColor(2)}`}
          >
            <span className="font-orbitron font-bold text-xl mb-2">3RD</span>
            <span className="font-inter font-bold text-lg text-white mb-2">{podium[2].name}</span>
            <span className="text-sm font-orbitron opacity-80">{podium[2].totalAttempts} ATTEMPTS</span>
            <span className="text-xs font-inter opacity-60">BEST: {formatTime(podium[2].fastestTime)}</span>
          </motion.div>
        )}
      </div>

      {/* Others */}
      {others.length > 0 && (
        <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 1 }}
           className="w-full max-w-2xl flex flex-col space-y-2 mb-12"
        >
          {others.map((p, i) => (
            <div key={p.id} className="flex justify-between items-center bg-white/5 px-6 py-3 rounded border border-white/10">
               <div className="flex space-x-4 items-center">
                 <span className="font-orbitron text-white/50">{i + 4}</span>
                 <span className="font-inter font-semibold">{p.name}</span>
               </div>
               <div className="text-right font-orbitron text-xs text-white/70">
                 {p.totalAttempts} ATTEMPTS | {formatTime(p.fastestTime)}
               </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Actions */}
      <motion.div 
        className="flex space-x-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <button 
          onClick={resetGame}
          className="flex items-center space-x-2 border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan/20 px-6 py-3 rounded-lg transition-all font-orbitron tracking-widest"
        >
          <RefreshCcw className="w-5 h-5" />
          <span>REMATCH</span>
        </button>
        <button 
          onClick={() => { resetGame(); setPhase('landing'); }}
          className="flex items-center space-x-2 border-2 border-white/20 text-white/50 hover:border-white/80 hover:text-white px-6 py-3 rounded-lg transition-all font-orbitron tracking-widest"
        >
          <Power className="w-5 h-5" />
          <span>MAIN MENU</span>
        </button>
      </motion.div>
    </motion.div>
  );
};

export default Results;
