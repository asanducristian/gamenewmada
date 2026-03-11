# Retro Beer Catch

A frontend-only one-screen arcade game built with React and Vite. The gameplay is inspired by old Flash-era catch games: move horizontally, catch falling mugs, avoid misses, and push for a higher score before your lives run out.

## Requirements

- Node.js 18+
- npm

## Install

```bash
npm install
```

## Run locally

```bash
npm run dev
```

## Build for production

```bash
npm run build
```

## Why this rendering approach

The game uses React with absolutely positioned HTML elements instead of canvas.

This keeps the project easy to tweak because:

- sprites are plain images loaded from predictable public asset paths
- sizes and tuning values live in one config file
- swapping placeholder art for final art does not require changing drawing code
- the number of on-screen objects is small enough that DOM rendering stays simple and responsive

Animation and gameplay are still driven by `requestAnimationFrame` through a dedicated hook.

## Project structure

```text
.
├── index.html
├── package.json
├── public
│   └── assets
│       ├── background.svg
│       ├── beer.svg
│       ├── player.svg
│       ├── sfx
│       └── stages
│           ├── stage1.png
│           ├── stage2.png
│           ├── stage3.png
│           └── stage4.png
└── src
    ├── App.jsx
    ├── components
    │   ├── AssetSprite.jsx
    │   ├── Game.jsx
    │   ├── GameOverScreen.jsx
    │   ├── HUD.jsx
    │   ├── StagePanel.jsx
    │   └── StartScreen.jsx
    ├── config
    │   └── gameConfig.js
    ├── hooks
    │   ├── useGameLoop.js
    │   └── useKeyboard.js
    ├── main.jsx
    ├── styles
    │   └── app.css
    └── utils
        ├── audio.js
        ├── collision.js
        ├── difficulty.js
        ├── math.js
        └── spawn.js
```

## Controls

- `ArrowLeft` or `A`: move left
- `ArrowRight` or `D`: move right
- Mouse move: set horizontal position directly
- `P` or `Escape`: pause / resume

## Asset replacement

All art paths are centralized in [src/config/gameConfig.js](/Users/alexandrusandu/workspace/acs/thegamemada/src/config/gameConfig.js).

Replace these files without changing code:

- `public/assets/background.svg`
- `public/assets/player.svg`
- `public/assets/beer.svg`
- `public/assets/stages/stage1.png`
- `public/assets/stages/stage2.png`
- `public/assets/stages/stage3.png`
- `public/assets/stages/stage4.png`

If an image is missing or fails to load, the game falls back to styled blocks and labels so it remains playable.

## Stage progression

Score milestones are defined in `GAME_CONFIG.stageMilestones`.

Default progression:

- `0-9`: `stage1`
- `10-19`: `stage2`
- `20-29`: `stage3`
- `30+`: `stage4`

The side panel visual updates automatically based on score.

## Tuning gameplay

The main tuning surface is [src/config/gameConfig.js](/Users/alexandrusandu/workspace/acs/thegamemada/src/config/gameConfig.js).

Useful values:

- `lives`: starting lives
- `player.speed`: horizontal movement speed
- `beer.baseFallSpeed`: starting falling speed
- `beer.maxFallSpeed`: late-game falling speed cap
- `spawn.baseInterval`: starting spawn delay in seconds
- `spawn.minInterval`: fastest spawn delay
- `spawn.laneCount`: number of safe spawn lanes
- `difficulty.scoreWeight`: difficulty gain per score point
- `difficulty.timeWeight`: difficulty gain over elapsed time
- `stageMilestones`: score thresholds for stage visual changes

## Audio

The audio helper is intentionally optional.

Configured paths:

- `/assets/sfx/catch.wav`
- `/assets/sfx/miss.wav`

If those files do not exist, gameplay continues without breaking.

## Extension ideas

- add combo scoring or perfect-catch bonuses
- add title music and UI sound toggles
- add sprite-sheet animation for the player
- add multiple mug types with different scores
- add local high-score persistence with `localStorage`
- add touch drag controls for mobile
