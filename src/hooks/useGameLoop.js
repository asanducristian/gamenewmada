import { useEffect, useRef } from 'react';

function useGameLoop(callback, isRunning) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    let frameId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const loop = (now) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      const elapsed = (now - startTime) / 1000;

      callbackRef.current(delta, elapsed);
      lastTime = now;
      frameId = window.requestAnimationFrame(loop);
    };

    frameId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [isRunning]);
}

export default useGameLoop;
