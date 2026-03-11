import React, { useState } from 'react';
import Game from './components/Game';
import StartScreen from './components/StartScreen';
import GameOverScreen from './components/GameOverScreen';

function App() {
  const [screen, setScreen] = useState('start');
  const [sessionId, setSessionId] = useState(0);
  const [finalScore, setFinalScore] = useState(0);

  const startGame = () => {
    setFinalScore(0);
    setSessionId((current) => current + 1);
    setScreen('playing');
  };

  const restartGame = () => {
    setSessionId((current) => current + 1);
    setScreen('playing');
  };

  const handleGameOver = (score) => {
    setFinalScore(score);
    setScreen('gameover');
  };

  return (
    <div className="app-shell">
      <Game key={sessionId} screen={screen} onGameOver={handleGameOver} />

      {screen === 'start' && <StartScreen onStart={startGame} />}
      {screen === 'gameover' && (
        <GameOverScreen score={finalScore} onRestart={restartGame} />
      )}
    </div>
  );
}

export default App;
