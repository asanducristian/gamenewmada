import { randomInt } from './math';

export function buildSpawnLanes(playWidth, laneCount, padding, beerWidth) {
  const usableWidth = playWidth - padding * 2 - beerWidth;
  const gap = laneCount > 1 ? usableWidth / (laneCount - 1) : 0;

  return Array.from({ length: laneCount }, (_, index) => {
    return Math.round(padding + gap * index);
  });
}

export function createBeer({ id, laneX, speed, width, height }) {
  return {
    id,
    x: laneX,
    y: -height,
    width,
    height,
    speed,
  };
}

export function pickLaneX(lanes, previousLaneIndex) {
  if (lanes.length === 1) {
    return { laneX: lanes[0], laneIndex: 0 };
  }

  let laneIndex = randomInt(0, lanes.length - 1);

  if (laneIndex === previousLaneIndex) {
    laneIndex = (laneIndex + 1) % lanes.length;
  }

  return {
    laneX: lanes[laneIndex],
    laneIndex,
  };
}
