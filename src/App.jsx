import React, { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import useGameStore from './store/useGameStore';

import Landing from './views/Landing';
import PlayerSetup from './views/PlayerSetup';
import Parameters from './views/Parameters';
import Arena from './views/Arena';
import Results from './views/Results';

function App() {
  const phase = useGameStore((state) => state.phase);

  return (
    <>
      <div className="stars"></div>
      <div className="stars2"></div>
      <div className="stars3"></div>
      
      <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center font-inter text-white">
        <AnimatePresence mode="wait">
          {phase === 'landing' && <Landing key="landing" />}
          {phase === 'setup' && <PlayerSetup key="setup" />}
          {phase === 'lab' && <Parameters key="lab" />}
          {phase === 'arena' && <Arena key="arena" />}
          {phase === 'results' && <Results key="results" />}
        </AnimatePresence>
      </div>
    </>
  );
}

export default App;
