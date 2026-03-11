import { GAME_CONFIG } from '../config/gameConfig';
import { clamp, lerp } from './math';

export function getDifficulty(score, elapsed) {
  const { baseInterval, minInterval, maxActive } = GAME_CONFIG.spawn;
  const { baseFallSpeed, maxFallSpeed } = GAME_CONFIG.beer;
  const { scoreWeight, timeWeight, rampCap } = GAME_CONFIG.difficulty;

  const ramp = clamp(score * scoreWeight + elapsed * timeWeight, 0, rampCap);

  return {
    ramp,
    spawnInterval: lerp(baseInterval, minInterval, ramp),
    fallSpeed: lerp(baseFallSpeed, maxFallSpeed, ramp),
    maxActiveBeers: Math.round(lerp(2, maxActive, ramp)),
  };
}
