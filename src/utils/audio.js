const audioPool = new Map();

export function playOptionalSound(src, enabled = true) {
  if (!enabled || !src) {
    return;
  }

  let prototype = audioPool.get(src);

  if (!prototype) {
    prototype = new Audio(src);
    prototype.preload = 'auto';
    audioPool.set(src, prototype);
  }

  const instance = prototype.cloneNode();
  instance.volume = 0.35;
  instance.play().catch(() => {});
}
