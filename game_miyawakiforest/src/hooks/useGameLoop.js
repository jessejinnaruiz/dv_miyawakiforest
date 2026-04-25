import { useState, useRef, useCallback, useEffect } from 'react';
import { netEmissions, checkGameStatus } from '../simulation/netEmissions.js';
import { DEFAULT_E0, DEFAULT_GROWTH_RATE } from '../simulation/emissionModel.js';

/**
 * Custom hook that manages the game simulation loop.
 * Advances simulation time and recalculates emissions each frame.
 * Now also tracks history snapshots for the emissions chart.
 */
export function useGameLoop(timeScale = 0.5) {
  const [gameState, setGameState] = useState({
    time: 0,
    emissions: DEFAULT_E0,
    offset: 0,
    net: DEFAULT_E0,
    forests: [],
    status: 'idle',
    speed: 1,
    history: [],        // Array of { year, emissions, offset, net }
  });

  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(null);
  const forestIdRef = useRef(0);
  const lastSnapshotYearRef = useRef(-1);

  const updateSimulation = useCallback((timestamp) => {
    if (!lastTimeRef.current) {
      lastTimeRef.current = timestamp;
    }
    const deltaMs = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;

    setGameState(prev => {
      if (prev.status !== 'playing') return prev;

      const deltaYears = (deltaMs / 1000) * timeScale * prev.speed;
      const newTime = prev.time + deltaYears;

      const result = netEmissions(newTime, prev.forests, DEFAULT_E0, DEFAULT_GROWTH_RATE);
      const status = checkGameStatus(result.net);

      // Record a history snapshot every ~1 simulation year
      const currentYear = Math.floor(newTime);
      let newHistory = prev.history;
      if (currentYear > lastSnapshotYearRef.current) {
        lastSnapshotYearRef.current = currentYear;
        newHistory = [...prev.history, {
          year: currentYear,
          emissions: result.emissions,
          offset: result.offset,
          net: result.net,
        }];
        // Cap history at 500 entries to prevent memory issues
        if (newHistory.length > 500) {
          newHistory = newHistory.slice(-500);
        }
      }

      return {
        ...prev,
        time: newTime,
        emissions: result.emissions,
        offset: result.offset,
        net: result.net,
        history: newHistory,
        status: status === 'playing' ? 'playing' : status,
      };
    });

    animFrameRef.current = requestAnimationFrame(updateSimulation);
  }, [timeScale]);

  const startGame = useCallback(() => {
    lastTimeRef.current = null;
    lastSnapshotYearRef.current = -1;
    setGameState(prev => ({
      ...prev,
      time: 0,
      forests: [],
      status: 'playing',
      emissions: DEFAULT_E0,
      offset: 0,
      net: DEFAULT_E0,
      speed: 1,
      history: [{ year: 0, emissions: DEFAULT_E0, offset: 0, net: DEFAULT_E0 }],
    }));
  }, []);

  const plantForest = useCallback((lat, lon, suitability) => {
    if (suitability <= 0.15) return false;

    setGameState(prev => {
      if (prev.status !== 'playing') return prev;
      const newForest = {
        id: ++forestIdRef.current,
        lat,
        lon,
        plantedAt: prev.time,
        suitability,
      };
      return {
        ...prev,
        forests: [...prev.forests, newForest],
      };
    });
    return true;
  }, []);

  const setSpeed = useCallback((speed) => {
    setGameState(prev => ({ ...prev, speed }));
  }, []);

  const resetGame = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    lastTimeRef.current = null;
    lastSnapshotYearRef.current = -1;
    forestIdRef.current = 0;
    setGameState({
      time: 0,
      emissions: DEFAULT_E0,
      offset: 0,
      net: DEFAULT_E0,
      forests: [],
      status: 'idle',
      speed: 1,
      history: [],
    });
  }, []);

  useEffect(() => {
    if (gameState.status === 'playing') {
      animFrameRef.current = requestAnimationFrame(updateSimulation);
    } else {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    }
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [gameState.status, updateSimulation]);

  return {
    ...gameState,
    startGame,
    plantForest,
    setSpeed,
    resetGame,
  };
}
