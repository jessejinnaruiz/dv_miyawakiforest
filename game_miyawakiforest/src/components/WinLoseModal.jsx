import React from 'react';

export default function WinLoseModal({ status, time, forestCount, offset, onReset }) {
  if (status !== 'won' && status !== 'lost') return null;

  const isWin = status === 'won';

  return (
    <div className="modal-overlay">
      <div className={`modal-card ${isWin ? 'modal-win' : 'modal-lose'}`}>
        <div className="modal-icon">{isWin ? '🎉' : '🔥'}</div>
        <h2>{isWin ? 'Net Zero Achieved!' : 'Catastrophic Emissions'}</h2>
        <p className="modal-subtitle">
          {isWin
            ? `You planted ${forestCount} forests and reached net-zero in ${Math.floor(time)} years!`
            : `Emissions exceeded 100 Gt CO₂/yr after ${Math.floor(time)} years. The planet couldn't recover.`
          }
        </p>

        <div className="modal-stats">
          <div className="modal-stat">
            <span className="modal-stat-label">Years Elapsed</span>
            <span className="modal-stat-value">{Math.floor(time)}</span>
          </div>
          <div className="modal-stat">
            <span className="modal-stat-label">Forests Planted</span>
            <span className="modal-stat-value">{forestCount}</span>
          </div>
          <div className="modal-stat">
            <span className="modal-stat-label">Total Offset</span>
            <span className="modal-stat-value">{offset.toFixed(2)} Gt</span>
          </div>
        </div>

        {isWin && (
          <p className="modal-fact">
            💡 In reality, the Miyawaki method can create mature forests in just 20-30 years instead
            of 200+ years with conventional methods.
          </p>
        )}

        <button className="start-btn" onClick={onReset}>
          <span>Play Again</span>
          <span className="btn-arrow">↺</span>
        </button>
      </div>
    </div>
  );
}
