import React from 'react';

export default function Instructions({ onStart }) {
  return (
    <div className="instructions-overlay">
      <div className="instructions-card">
        <div className="instructions-icon">🌍</div>
        <h1>Regenerative Forest</h1>
        <p className="instructions-subtitle">Plant. Grow. Offset.</p>
        
        <div className="instructions-body">
          <div className="instruction-step">
            <span className="step-num">1</span>
            <p><strong>Click</strong> anywhere on the map to plant a Miyawaki forest</p>
          </div>
          <div className="instruction-step">
            <span className="step-num">2</span>
            <p><strong>Watch</strong> your forests grow and absorb CO₂ over time</p>
          </div>
          <div className="instruction-step">
            <span className="step-num">3</span>
            <p><strong>Offset</strong> all global emissions before they reach catastrophic levels</p>
          </div>
        </div>

        <div className="instructions-tips">
          <p>💡 <em>Tropical regions grow fastest. Deserts and oceans can't support forests.</em></p>
          <p>📊 <em>Based on real Miyawaki forest carbon sequestration research data.</em></p>
        </div>

        <button className="start-btn" onClick={onStart}>
          <span>Start Planting</span>
          <span className="btn-arrow">→</span>
        </button>
      </div>
    </div>
  );
}
