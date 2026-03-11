import React from 'react';

function HUD({ score, lives, stageName, isPaused }) {
  return (
    <div className="hud">
      <div className="hud-card">
        <span className="hud-label">Score</span>
        <strong>{score}</strong>
      </div>

      <div className="hud-card">
        <span className="hud-label">Lives</span>
        <strong>{lives}</strong>
      </div>

      <div className="hud-card">
        <span className="hud-label">Stage</span>
        <strong>{stageName}</strong>
      </div>

      <div className="hud-card hud-card--hint">
        <span className="hud-label">Controls</span>
        <strong>{isPaused ? 'Paused' : 'A / D / Arrows / Mouse'}</strong>
      </div>
    </div>
  );
}

export default HUD;
