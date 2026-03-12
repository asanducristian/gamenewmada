export const GAME_CONFIG = {
  width: 960,
  height: 540,
  groundHeight: 86,
  uiPadding: 20,
  lives: 3,
  player: {
    width: 196,
    height: 122,
    speed: 700,
    mouseSnap: true,
    startX: 382,
    yOffset: 34,
  },
  beer: {
    width: 42,
    height: 104,
    baseFallSpeed: 185,
    maxFallSpeed: 390,
  },
  spawn: {
    baseInterval: 1.08,
    minInterval: 0.4,
    laneCount: 10,
    horizontalPadding: 52,
    maxActive: 6,
  },
  difficulty: {
    scoreWeight: 0.035,
    timeWeight: 0.015,
    rampCap: 1,
  },
  stageTransitionDuration: 2,
  stageMilestones: [0, 10, 20, 30],
};

export const ASSET_PATHS = {
  background: '/assets/background.svg',
  player: '/assets/player.svg',
  beer: '/assets/beer.svg',
  stages: [
    '/assets/stages/stage1.png',
    '/assets/stages/stage2.png',
    '/assets/stages/stage3.png',
    '/assets/stages/stage4.png',
  ],
  sounds: {
    catch: '/assets/sfx/catch.wav',
    miss: '/assets/sfx/miss.wav',
  },
};

export const ACCESS_CONFIG = {
  sessionKey: 'beer-catch-access',
  passwordHash: 'f873df7c610c58042bb66b2de18bb5f43be252f8c5d82acc3caaf21cc74c71e3'
};

export function getStageIndex(score) {
  const milestones = GAME_CONFIG.stageMilestones;

  for (let index = milestones.length - 1; index >= 0; index -= 1) {
    if (score >= milestones[index]) {
      return index;
    }
  }

  return 0;
}

export function getStageName(score) {
  return `stage${getStageIndex(score) + 1}`;
}
