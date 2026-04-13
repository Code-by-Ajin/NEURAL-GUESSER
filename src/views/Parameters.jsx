import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import useGameStore from '../store/useGameStore';
import { ChevronRight, ArrowLeft, Settings2 } from 'lucide-react';

const PRESETS = [
  { name: 'Recruit', min: 0, max: 50, attempts: 10 },
  { name: 'Veteran', min: 0, max: 200, attempts: 7 },
  { name: 'Insane', min: 0, max: 500, attempts: 5 },
];

const Parameters = () => {
  const { setPhase, config, updateConfig, startGame } = useGameStore();

  const handlePreset = (preset) => {
    updateConfig({
      minRange: preset.min,
      maxRange: preset.max,
      baseAttempts: preset.attempts,
      difficulty: preset.name,
      override: false
    });
  };

  const handleStart = () => {
    startGame();
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Enter' && document.activeElement?.tagName !== 'INPUT') handleStart();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      transition={{ duration: 0.5, type: 'spring', damping: 20 }}
      className="flex flex-col items-center w-full max-w-2xl p-6 glass-panel"
    >
      <div className="w-full flex justify-between items-center mb-8">
        <button onClick={() => setPhase('setup')} className="text-white/50 hover:text-neon-cyan transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="font-orbitron text-2xl md:text-3xl font-bold tracking-widest text-center flex items-center gap-3">
          <Settings2 className="text-neon-cyan" />
          THE LAB
        </h2>
        <div className="w-6"></div>
      </div>

      <div className="w-full mb-8">
        <p className="text-center font-inter text-white/70 mb-4 tracking-wider text-sm">DIFFICULTY PRESETS</p>
        <div className="flex justify-center space-x-2 md:space-x-4">
          {PRESETS.map(preset => (
            <motion.button
              key={preset.name}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePreset(preset)}
              className={`px-4 py-2 border rounded font-orbitron text-sm md:text-base tracking-wider transition-all duration-300 ${config.difficulty === preset.name && !config.override ? 'border-neon-cyan text-neon-cyan shadow-neon-cyan bg-neon-cyan/10' : 'border-white/20 text-white/50 hover:border-white/50'}`}
            >
              {preset.name.toUpperCase()}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 border-t border-white/10 pt-8">
        {/* Bounds Lab */}
        <div className="space-y-4">
          <label className="font-orbitron tracking-widest text-sm text-neon-cyan/80 block mb-2">TARGET RANGE</label>
          <div className="flex items-center space-x-4">
            <div className="flex flex-col w-1/2">
              <span className="text-xs text-white/50 mb-1">MIN</span>
              <input 
                type="number" 
                value={config.minRange}
                onChange={(e) => updateConfig({ minRange: Number(e.target.value), override: true, difficulty: 'Custom' })}
                className="bg-black/40 border border-white/20 rounded p-2 text-center font-orbitron focus:border-neon-cyan outline-none"
              />
            </div>
            <span className="text-white/50">-</span>
            <div className="flex flex-col w-1/2">
              <span className="text-xs text-white/50 mb-1">MAX</span>
              <input 
                type="number" 
                value={config.maxRange}
                onChange={(e) => updateConfig({ maxRange: Number(e.target.value), override: true, difficulty: 'Custom' })}
                className="bg-black/40 border border-white/20 rounded p-2 text-center font-orbitron focus:border-neon-cyan outline-none"
              />
            </div>
          </div>
        </div>

        {/* Override Toggle & Attempts */}
        <div className="space-y-4 pl-0 md:pl-4 border-l-0 md:border-l border-white/10">
          <div className="flex justify-between items-center mb-2">
            <label className="font-orbitron tracking-widest text-sm text-neon-cyan/80">OVERRIDE (FREESTYLE)</label>
            <button 
              onClick={() => updateConfig({ override: !config.override })}
              className={`w-12 h-6 rounded-full p-1 transition-colors ${config.override ? 'bg-neon-cyan shadow-neon-cyan' : 'bg-gray-600'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform ${config.override ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>

          <div className={`transition-all duration-300 ${config.override ? 'opacity-50 pointer-events-none' : ''}`}>
            <label className="font-orbitron tracking-widest text-sm text-white/70 block mb-2 mt-4">ATTEMPTS LIMIT</label>
            <div className="flex items-center bg-black/40 border border-white/20 rounded">
              <button 
                onClick={() => updateConfig({ baseAttempts: Math.max(3, config.baseAttempts - 1), difficulty: 'Custom' })}
                className={`px-4 py-2 hover:bg-white/10 text-xl font-bold ${config.override ? 'hidden' : ''}`}
              >-</button>
              <div className="flex-1 text-center font-orbitron text-xl">
                 {config.override ? '∞' : config.baseAttempts}
              </div>
              <button 
                onClick={() => updateConfig({ baseAttempts: Math.min(20, config.baseAttempts + 1), difficulty: 'Custom' })}
                className={`px-4 py-2 hover:bg-white/10 text-xl font-bold ${config.override ? 'hidden' : ''}`}
              >+</button>
            </div>
          </div>
        </div>
      </div>

      {/* Rounds */}
      <div className="w-full mb-10 pt-4 border-t border-white/10">
        <label className="font-orbitron tracking-widest text-sm text-electric-purple block text-center mb-4">
           {config.override ? 'MATCH ROUNDS: ∞ (FREESTYLE)' : `MATCH ROUNDS: ${config.totalRounds}`}
        </label>
        <input 
          type="range" 
          min="1" 
          max="10" 
          value={config.totalRounds}
          onChange={(e) => updateConfig({ totalRounds: Number(e.target.value) })}
          disabled={config.override}
          className={`w-full h-2 bg-black/50 rounded-lg appearance-none cursor-pointer accent-electric-purple ${config.override ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={{ boxShadow: config.override ? 'none' : '0 0 10px #7028ff' }}
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.05, boxShadow: "0 0 20px #00f2fe" }}
        whileTap={{ scale: 0.95 }}
        onClick={handleStart}
        className="flex items-center space-x-3 bg-neon-cyan text-cyber-navy py-4 px-12 rounded-lg font-orbitron font-black text-xl tracking-wider transition-all"
      >
        <span>ENTER ARENA</span>
        <ChevronRight className="w-6 h-6" />
      </motion.button>
    </motion.div>
  );
};

export default Parameters;
