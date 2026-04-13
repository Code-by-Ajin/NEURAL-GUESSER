import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import useGameStore from '../store/useGameStore';
import { Power, Play } from 'lucide-react';

const Landing = () => {
  const setPhase = useGameStore(state => state.setPhase);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Enter') setPhase('setup'); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [setPhase]);
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center justify-center space-y-12 w-full max-w-4xl p-6"
    >
      <div className="text-center relative">
        <motion.h1 
          className="font-orbitron font-black text-6xl md:text-8xl neon-text-cyan tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-white"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          NEURAL
          <br /> GUESSER
        </motion.h1>
        <motion.p 
          className="mt-6 text-neon-cyan font-orbitron tracking-widest text-sm md:text-lg opacity-80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >

        </motion.p>
      </div>

      <div className="flex flex-col space-y-6 w-full max-w-sm">
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 0 30px #00f2fe, 0 0 60px #00f2fe" }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setPhase('setup')}
          className="group relative flex items-center justify-center space-x-3 glass-panel py-4 px-8 rounded-lg overflow-hidden border-neon-cyan/50 hover:border-neon-cyan transition-all duration-300"
        >
          <div className="absolute inset-0 bg-neon-cyan/10 group-hover:bg-neon-cyan/20 transition-colors duration-300"></div>
          <Play className="text-neon-cyan w-6 h-6 z-10" />
          <span className="font-orbitron font-bold text-xl text-white z-10 tracking-wider">SYSTEM START</span>
        </motion.button>

        <motion.button
          onClick={() => window.close()}
          whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(112,40,255,0.5)" }}
          whileTap={{ scale: 0.95 }}
          className="flex w-full items-center justify-center space-x-3 py-3 px-8 rounded-lg border-2 border-electric-purple/50 text-electric-purple hover:bg-electric-purple/10 transition-all duration-300"
        >
          <Power className="w-5 h-5" />
          <span className="font-orbitron font-medium tracking-widest">SHUTDOWN</span>
        </motion.button>
      </div>

      <motion.div 
        className="absolute bottom-8 flex items-center space-x-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e] animate-pulse"></div>
        <span className="font-orbitron text-xs text-white/50 tracking-widest">SYSTEM STATUS: ONLINE</span>
      </motion.div>
    </motion.div>
  );
};

export default Landing;
