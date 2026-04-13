import { create } from 'zustand';

const useGameStore = create((set, get) => ({
  phase: 'landing', // 'landing', 'setup', 'lab', 'arena', 'results'
  
  // Game Configuration Parameters
  config: {
    minRange: 0,
    maxRange: 50,
    baseAttempts: 5,
    totalRounds: 3,
    override: false,
    difficulty: 'Recruit',
  },
  
  // Players State
  players: [], // { id, name, shape, color, totalAttempts, totalTime, fastestTime, roundAttempts }
  
  // Active Game State
  gameState: {
    targetNumber: 0,
    currentRound: 1,
    currentPlayerIndex: 0,
    turnTimer: 0,
    isWinner: false,
    gameOver: false,
    hint: null,
    isPaused: false,
    gameStarted: false, // For Arena initial overlay
  },
  
  // Actions
  setPhase: (phase) => set({ phase }),
  
  updateConfig: (updates) => set((state) => ({ 
    config: { ...state.config, ...updates } 
  })),
  
  setPlayers: (players) => set({ players }),
  
  generateTargetNumber: () => {
    const { minRange, maxRange } = get().config;
    const targetNumber = Math.floor(Math.random() * (maxRange - minRange + 1)) + minRange;
    set(state => ({ gameState: { ...state.gameState, targetNumber } }));
    return targetNumber;
  },
  
  startGame: () => {
    get().generateTargetNumber();
    set((state) => ({
      phase: 'arena',
      gameState: {
        ...state.gameState,
        currentRound: 1,
        currentPlayerIndex: 0,
        isWinner: false,
        gameOver: false,
        hint: null,
        isPaused: true, // Start paused natively so overlay shows
        gameStarted: false,
      },
      players: state.players.map(p => ({ ...p, totalAttempts: 0, totalTime: 0, roundAttempts: 0, fastestTime: null }))
    }));
  },
  
  beginRound: () => {
    set(state => ({
      gameState: { ...state.gameState, isPaused: false, gameStarted: true }
    }));
  },

  togglePause: () => {
    set(state => ({
      gameState: { ...state.gameState, isPaused: !state.gameState.isPaused }
    }));
  },

  submitGuess: (guess, timeElapsed) => {
    const { targetNumber } = get().gameState;
    
    set(state => {
      const currentPlayer = state.players[state.gameState.currentPlayerIndex];
      const updatedPlayers = [...state.players];
      updatedPlayers[state.gameState.currentPlayerIndex] = {
        ...currentPlayer,
        totalAttempts: (currentPlayer.totalAttempts || 0) + 1,
        roundAttempts: (currentPlayer.roundAttempts || 0) + 1,
        totalTime: (currentPlayer.totalTime || 0) + (timeElapsed / 1000) // simple increment
      };
      return { players: updatedPlayers };
    });

    if (guess === targetNumber) {
      set(state => {
        const currentPlayer = state.players[state.gameState.currentPlayerIndex];
        const updatedPlayers = [...state.players];
        updatedPlayers[state.gameState.currentPlayerIndex] = {
          ...currentPlayer,
          fastestTime: currentPlayer.fastestTime ? Math.min(currentPlayer.fastestTime, timeElapsed) : timeElapsed
        };
        return { players: updatedPlayers, gameState: { ...state.gameState, isWinner: true, hint: { type: 'win', message: 'CORRECT' } } };
      });
      return 'win';
    } else if (guess < targetNumber) {
      set(state => ({ gameState: { ...state.gameState, hint: { type: 'higher', message: 'Target is HIGHER' } } }));
      return 'higher';
    } else {
      set(state => ({ gameState: { ...state.gameState, hint: { type: 'lower', message: 'Target is LOWER' } } }));
      return 'lower';
    }
  },
  
  nextTurn: () => {
    const state = get();
    const { currentPlayerIndex, currentRound } = state.gameState;
    const totalPlayers = state.players.length;
    
    let nextPlayerIndex = currentPlayerIndex + 1;
    let nextRound = currentRound;
    let newPhase = state.phase;
    
    if (nextPlayerIndex >= totalPlayers) {
      nextPlayerIndex = 0;
      nextRound++;
    }
    
    if (!state.config.override && nextRound > state.config.totalRounds) {
      newPhase = 'results';
    } else {
      get().generateTargetNumber();
    }
    
    set(state => ({
      phase: newPhase,
      gameState: {
        ...state.gameState,
        currentPlayerIndex: nextPlayerIndex,
        currentRound: nextRound,
        isWinner: false,
        hint: null,
        isPaused: true,
        gameStarted: false,
      },
      players: state.players.map((p, idx) => 
        idx === nextPlayerIndex ? { ...p, roundAttempts: 0 } : p
      )
    }));
  },
  
  resetGame: () => set((state) => ({
    phase: 'setup',
    players: [],
    gameState: {
      targetNumber: 0,
      currentRound: 1,
      currentPlayerIndex: 0,
      isWinner: false,
      gameOver: false,
      hint: null,
      isPaused: false,
      gameStarted: false,
    }
  }))
}));

export default useGameStore;
