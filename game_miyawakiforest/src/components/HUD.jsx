import React from 'react';

export default function HUD({ time, emissions, offset, net, forestCount, speed, onSetSpeed }) {
  const netColor = net > 50 ? '#ff4444' : net > 25 ? '#ff8844' : net > 10 ? '#ffcc44' : net > 0 ? '#88cc44' : '#00ff88';
  const progressPercent = Math.max(0, Math.min(100, ((emissions - net) / emissions) * 100));

  return (
    <div className="hud">
      <div className="hud-row">
        <div className="hud-stat">
          <span className="hud-icon">⏱️</span>
          <div>
            <span className="hud-label">Year</span>
            <span className="hud-value">{Math.floor(time)}</span>
          </div>
        </div>
        <div className="hud-stat">
          <span className="hud-icon">🌳</span>
          <div>
            <span className="hud-label">Forests</span>
            <span className="hud-value">{forestCount}</span>
          </div>
        </div>
      </div>

      <div className="hud-divider" />

      <div className="hud-row">
        <div className="hud-stat">
          <span className="hud-icon">📈</span>
          <div>
            <span className="hud-label">Global Emissions</span>
            <span className="hud-value emission">{emissions.toFixed(1)} <small>Gt CO₂/yr</small></span>
          </div>
        </div>
        <div className="hud-stat">
          <span className="hud-icon">📉</span>
          <div>
            <span className="hud-label">Forest Offset</span>
            <span className="hud-value offset">{offset.toFixed(2)} <small>Gt CO₂/yr</small></span>
          </div>
        </div>
      </div>

      <div className="hud-net">
        <div className="hud-net-header">
          <span className="hud-icon">⚖️</span>
          <span className="hud-label">Net Emissions</span>
        </div>
        <span className="hud-net-value" style={{ color: netColor }}>
          {net.toFixed(1)} <small>Gt CO₂/yr</small>
        </span>
        <div className="hud-progress-bar">
          <div
            className="hud-progress-fill"
            style={{
              width: `${progressPercent}%`,
              background: `linear-gradient(90deg, #00ff88, ${netColor})`,
            }}
          />
        </div>
      </div>

      <div className="hud-speed">
        <span className="hud-label">Speed</span>
        <div className="speed-buttons">
          {[1, 2, 5, 10].map(s => (
            <button
              key={s}
              className={`speed-btn ${speed === s ? 'active' : ''}`}
              onClick={() => onSetSpeed(s)}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
