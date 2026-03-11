import React from 'react';

function StartScreen({ onStart }) {
  return (
    <div className="overlay-screen">
      <div className="overlay-panel overlay-panel--start">
        <h1>te pup</h1>
        <button type="button" className="action-button" onClick={onStart}>
          Start Game
        </button>
      </div>
    </div>
  );
}

export default StartScreen;
