import { useEffect, useState } from 'react';

const DEFAULT_KEYS = {
  ArrowLeft: false,
  ArrowRight: false,
  KeyA: false,
  KeyD: false,
  KeyP: false,
  Escape: false,
};

function useKeyboard() {
  const [keys, setKeys] = useState(DEFAULT_KEYS);

  useEffect(() => {
    const updateKey = (event, pressed) => {
      const { code } = event;

      if (!(code in DEFAULT_KEYS)) {
        return;
      }

      if (
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space' ||
        code === 'KeyP'
      ) {
        event.preventDefault();
      }

      setKeys((current) => {
        if (current[code] === pressed) {
          return current;
        }

        return {
          ...current,
          [code]: pressed,
        };
      });
    };

    const handleKeyDown = (event) => updateKey(event, true);
    const handleKeyUp = (event) => updateKey(event, false);
    const handleBlur = () => setKeys(DEFAULT_KEYS);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  return keys;
}

export default useKeyboard;
