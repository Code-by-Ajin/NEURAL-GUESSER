import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../store/useGameStore';
import { ChevronRight, ArrowLeft } from 'lucide-react';

const SHAPES = ['Cube', 'Sphere', 'Pyramid'];
const COLORS = [
  { name: 'Cyan', class: 'bg-neon-cyan shadow-[0_0_10px_#00f2fe]' },
  { name: 'Purple', class: 'bg-electric-purple shadow-[0_0_10px_#7028ff]' },
  { name: 'Pink', class: 'bg-pink-500 shadow-[0_0_10px_#ec4899]' },
  { name: 'Green', class: 'bg-green-500 shadow-[0_0_10px_#22c55e]' },
  { name: 'Yellow', class: 'bg-yellow-400 shadow-[0_0_10px_#facc15]' },
];

const PlayerSetup = () => {
  const { setPhase, setPlayers } = useGameStore(state => state);
  const [playerCount, setPlayerCount] = useState(1);
  const [playerData, setPlayerData] = useState([
    { id: 1, name: '', shape: 'Cube', color: COLORS[0] }
  ]);

  const handleCountChange = (count) => {
    setPlayerCount(count);
    setPlayerData(prev => {
      const newData = [...prev];
      if (count > newData.length) {
        for (let i = newData.length; i < count; i++) {
          newData.push({ id: i + 1, name: '', shape: SHAPES[Math.floor(Math.random() * SHAPES.length)], color: COLORS[Math.floor(Math.random() * COLORS.length)] });
        }
      } else {
        newData.length = count;
      }
      return newData;
    });
  };

  const updatePlayer = (index, field, value) => {
    setPlayerData(prev => {
      const newData = [...prev];
      newData[index] = { ...newData[index], [field]: value };
      return newData;
    });
  };

  const handleNext = () => {
    const formattedPlayers = playerData.map((p, i) => ({
      ...p,
      name: p.name.trim() || `Player ${i + 1}`,
      attemptsUsed: 0,
      fastestTime: null
    }));
    setPlayers(formattedPlayers);
    setPhase('lab');
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Enter' && document.activeElement?.tagName !== 'INPUT') handleNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.5, type: 'spring', damping: 20 }}
      className="flex flex-col items-center w-full max-w-2xl p-6 glass-panel"
    >
      <div className="w-full flex justify-between items-center mb-8">
        <button onClick={() => setPhase('landing')} className="text-white/50 hover:text-neon-cyan transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="font-orbitron text-2xl md:text-3xl font-bold tracking-widest text-center">IDENTITY & SQUAD</h2>
        <div className="w-6"></div> {/* Spacer for symmetry */}
      </div>

      <div className="w-full mb-8">
        <p className="text-center font-inter text-white/70 mb-4 tracking-wider text-sm">SELECT SQUAD SIZE</p>
        <div className="flex justify-center space-x-3 md:space-x-6">
          {[1, 2, 3, 4, 5].map(num => (
            <motion.button
              key={num}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleCountChange(num)}
              className={`w-12 h-12 rounded-full font-orbitron font-bold text-xl border-2 transition-all duration-300 ${playerCount === num ? 'border-neon-cyan text-neon-cyan shadow-neon-cyan bg-neon-cyan/10' : 'border-white/20 text-white/50 hover:border-white/50'}`}
            >
              {num}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="w-full space-y-4 max-h-[400px] overflow-y-auto pr-2 pb-4">
        <AnimatePresence>
          {playerData.map((player, idx) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, height: 0, scale: 0.9 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="bg-black/40 border border-white/10 rounded-lg p-4 flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4"
            >
              <div className="flex-1 w-full">
                <input 
                  type="text" 
                  placeholder={`Player ${idx + 1} Name`}
                  value={player.name}
                  onChange={(e) => updatePlayer(idx, 'name', e.target.value)}
                  className="w-full bg-transparent border-b-2 border-white/20 focus:border-neon-cyan outline-none py-2 text-lg font-inter placeholder-white/30 transition-colors"
                />
              </div>
              
              <div className="flex space-x-4 items-center">
                <select 
                  value={player.shape}
                  onChange={(e) => updatePlayer(idx, 'shape', e.target.value)}
                  className="bg-black border border-white/30 rounded p-1 font-orbitron text-xs hover:border-neon-cyan outline-none"
                >
                  {SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>

                <div className="flex space-x-1">
                  {COLORS.map(c => (
                    <button
                      key={c.name}
                      onClick={() => updatePlayer(idx, 'color', c)}
                      className={`w-6 h-6 rounded-full border-2 ${player.color.name === c.name ? 'border-white scale-110' : 'border-transparent'} ${c.class}`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleNext}
        className="mt-8 flex items-center space-x-2 bg-gradient-to-r from-electric-purple to-neon-cyan py-3 px-10 rounded-full font-orbitron font-bold tracking-wider hover:shadow-neon-cyan transition-shadow"
      >
        <span>CONFIGURE LAB</span>
        <ChevronRight className="w-5 h-5" />
      </motion.button>
    </motion.div>
  );
};

export default PlayerSetup;
