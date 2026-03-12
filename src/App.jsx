import React, { useEffect, useState } from 'react';
import Game from './components/Game';
import StartScreen from './components/StartScreen';
import GameOverScreen from './components/GameOverScreen';
import PasswordPage from './components/PasswordPage';
import { grantAccess, getHasAccess, isPasswordValid } from './utils/auth';

const ACCESS_ROUTE = '/access';
const GAME_ROUTE = '/game';

function getRoute() {
  const path = window.location.pathname;

  if (path === GAME_ROUTE || path === ACCESS_ROUTE) {
    return path;
  }

  return getHasAccess() ? GAME_ROUTE : ACCESS_ROUTE;
}

function navigate(path, replace = false) {
  const method = replace ? 'replaceState' : 'pushState';
  window.history[method]({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function App() {
  const [route, setRoute] = useState(() => getRoute());
  const [hasAccess, setHasAccess] = useState(() => getHasAccess());
  const [screen, setScreen] = useState('start');
  const [sessionId, setSessionId] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    const syncRoute = () => {
      const access = getHasAccess();
      const nextRoute = getRoute();

      setHasAccess(access);
      setRoute(nextRoute);

      if (!access && nextRoute === GAME_ROUTE) {
        navigate(ACCESS_ROUTE, true);
        return;
      }

      if (access && nextRoute === ACCESS_ROUTE) {
        navigate(GAME_ROUTE, true);
      }
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);

    return () => {
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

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

  const handlePasswordSubmit = async (password) => {
    const valid = await isPasswordValid(password.trim());

    if (!valid) {
      setPasswordError('Wrong password. Access denied.');
      return;
    }

    grantAccess();
    setHasAccess(true);
    setPasswordError('');
    navigate(GAME_ROUTE, true);
    setRoute(GAME_ROUTE);
  };

  if (!hasAccess || route === ACCESS_ROUTE) {
    return (
      <div className="app-shell app-shell--gate">
        <PasswordPage onSubmit={handlePasswordSubmit} errorMessage={passwordError} />
      </div>
    );
  }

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
