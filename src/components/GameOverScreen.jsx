import React from 'react';

function GameOverScreen({ score, onRestart }) {
  return (
    <div className="overlay-screen">
      <div className="overlay-panel overlay-panel--gameover">
        <p className="overlay-kicker">Game Over</p>
        <h1>Final Score: {score}</h1>
        <p>Restart instantly and chase a cleaner run.</p>
        <button type="button" className="action-button" onClick={onRestart}>
          Restart
        </button>
      </div>
    </div>
  );
}

export default GameOverScreen;
