import React, { useCallback, useState, useMemo, useEffect, useRef } from 'react';
import GameMap from './components/GameMap.jsx';
import HUD from './components/HUD.jsx';
import EmissionsChart from './components/EmissionsChart.jsx';
import BiomeLegend from './components/BiomeLegend.jsx';
import Instructions from './components/Instructions.jsx';
import WinLoseModal from './components/WinLoseModal.jsx';
import Footer from './components/Footer.jsx';
import { useGameLoop } from './hooks/useGameLoop.js';
import {
  playPlantSound,
  playErrorSound,
  startAmbient,
  stopAmbient,
  playWinSound,
  playLoseSound,
} from './audio/soundManager.js';

export default function App() {
  const {
    time,
    emissions,
    offset,
    net,
    forests,
    status,
    speed,
    history,
    startGame,
    plantForest,
    setSpeed,
    resetGame,
  } = useGameLoop(0.5);

  const [notification, setNotification] = useState(null);
  const prevStatusRef = useRef(status);

  // Sound effects for game state transitions
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (status === 'playing' && prev !== 'playing') {
      startAmbient();
    } else if (status === 'won' && prev === 'playing') {
      stopAmbient();
      playWinSound();
    } else if (status === 'lost' && prev === 'playing') {
      stopAmbient();
      playLoseSound();
    } else if (status === 'idle' && prev !== 'idle') {
      stopAmbient();
    }
  }, [status]);

  const handlePlantForest = useCallback((lat, lon, suitability, biomeName) => {
    if (suitability <= 0.15) {
      playErrorSound();
      setNotification({ text: `❌ ${biomeName} — too harsh for forests`, type: 'error' });
      setTimeout(() => setNotification(null), 2000);
      return;
    }
    const success = plantForest(lat, lon, suitability);
    if (success) {
      playPlantSound();
      setNotification({
        text: `🌳 Forest planted in ${biomeName} (${Math.round(suitability * 100)}% suitability)`,
        type: 'success'
      });
      setTimeout(() => setNotification(null), 2000);
    }
  }, [plantForest]);

  const handleReset = useCallback(() => {
    resetGame();
  }, [resetGame]);

  // Throttle forest age recalculation to every ~1 simulation year
  const timeRounded = Math.floor(time);
  const forestsWithAge = useMemo(() => {
    return forests.map(f => ({
      ...f,
      age: Math.max(0, time - f.plantedAt),
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forests, timeRounded]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <span className="header-icon">🌿</span>
          <h1>Regenerative Forest</h1>
        </div>
        {status === 'playing' && (
          <div className="header-badge">
            <span className="badge-dot" /> Live Simulation
          </div>
        )}
      </header>

      <main className="app-main">
        {status === 'idle' && <Instructions onStart={startGame} />}

        <div className="game-area">
          <div className="map-section">
            <GameMap
              onPlantForest={handlePlantForest}
              forests={forestsWithAge}
              status={status}
            />
            <BiomeLegend />
            {notification && (
              <div className={`notification notification-${notification.type}`}>
                {notification.text}
              </div>
            )}
          </div>

          {status === 'playing' && (
            <aside className="hud-section">
              <HUD
                time={time}
                emissions={emissions}
                offset={offset}
                net={net}
                forestCount={forests.length}
                speed={speed}
                onSetSpeed={setSpeed}
              />
              <EmissionsChart history={history} />
            </aside>
          )}
        </div>

        <WinLoseModal
          status={status}
          time={time}
          forestCount={forests.length}
          offset={offset}
          onReset={handleReset}
        />
      </main>

      <Footer />
    </div>
  );
}
