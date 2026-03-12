import React, { useEffect, useRef, useState } from 'react';
import { ASSET_PATHS, GAME_CONFIG, getStageIndex, getStageName } from '../config/gameConfig';
import useGameLoop from '../hooks/useGameLoop';
import useKeyboard from '../hooks/useKeyboard';
import { isColliding } from '../utils/collision';
import { getDifficulty } from '../utils/difficulty';
import { clamp } from '../utils/math';
import { buildSpawnLanes, createBeer, pickLaneX } from '../utils/spawn';
import { playOptionalSound } from '../utils/audio';
import AssetSprite from './AssetSprite';
import HUD from './HUD';
import StagePanel from './StagePanel';

const PLAYER_Y = GAME_CONFIG.height - GAME_CONFIG.groundHeight - GAME_CONFIG.player.height + GAME_CONFIG.player.yOffset;

function createInitialState() {
  return {
    score: 0,
    lives: GAME_CONFIG.lives,
    beers: [],
    elapsed: 0,
    playerX: GAME_CONFIG.player.startX,
    spawnTimer: 0,
    beerId: 0,
    previousLaneIndex: -1,
    isPaused: false,
    isStageTransitioning: false,
    stageTransitionTimer: 0,
    stageIndex: 0,
  };
}

function Game({ screen, onGameOver }) {
  const keys = useKeyboard();
  const playfieldRef = useRef(null);
  const worldRef = useRef(null);
  const mouseInsideRef = useRef(false);
  const gameStateRef = useRef(createInitialState());
  const pauseLatchRef = useRef(false);
  const viewportRef = useRef({
    visibleMinX: 0,
    visibleMaxX: GAME_CONFIG.width,
    lanes: buildSpawnLanes(
      GAME_CONFIG.width,
      GAME_CONFIG.spawn.laneCount,
      GAME_CONFIG.spawn.horizontalPadding,
      GAME_CONFIG.beer.width,
    ),
  });

  const [renderState, setRenderState] = useState(() => ({
    score: 0,
    lives: GAME_CONFIG.lives,
    beers: [],
    playerX: GAME_CONFIG.player.startX,
    stageIndex: 0,
    stageName: 'stage1',
    isPaused: false,
    isStageTransitioning: false,
  }));
  const [viewportStyle, setViewportStyle] = useState({
    transform: 'translate(0px, 0px) scale(1)',
  });

  useEffect(() => {
    gameStateRef.current = createInitialState();
    setRenderState({
      score: 0,
      lives: GAME_CONFIG.lives,
      beers: [],
      playerX: GAME_CONFIG.player.startX,
      stageIndex: 0,
      stageName: 'stage1',
      isPaused: false,
      isStageTransitioning: false,
    });
  }, []);

  useEffect(() => {
    const updateViewport = () => {
      const bounds = playfieldRef.current?.getBoundingClientRect();

      if (!bounds) {
        return;
      }

      const scale = bounds.height / GAME_CONFIG.height;
      const offsetX = (bounds.width - GAME_CONFIG.width * scale) / 2;
      const visibleMinX = clamp(-offsetX / scale, 0, GAME_CONFIG.width - GAME_CONFIG.beer.width);
      const visibleMaxX = clamp(
        (bounds.width - offsetX) / scale,
        GAME_CONFIG.beer.width,
        GAME_CONFIG.width,
      );
      const visibleWidth = Math.max(visibleMaxX - visibleMinX, GAME_CONFIG.beer.width);

      viewportRef.current = {
        visibleMinX,
        visibleMaxX,
        lanes: buildSpawnLanes(
          visibleWidth,
          GAME_CONFIG.spawn.laneCount,
          Math.min(GAME_CONFIG.spawn.horizontalPadding, visibleWidth * 0.12),
          GAME_CONFIG.beer.width,
        ).map((lane) => Math.round(lane + visibleMinX)),
      };

      setViewportStyle({
        transform: `translate(${offsetX}px, 0px) scale(${scale})`,
      });
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);

    return () => {
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

  useEffect(() => {
    const togglePressed = keys.KeyP || keys.Escape;

    if (screen === 'playing' && togglePressed && !pauseLatchRef.current) {
      pauseLatchRef.current = true;
      if (gameStateRef.current.isStageTransitioning) {
        return;
      }
      gameStateRef.current.isPaused = !gameStateRef.current.isPaused;
      setRenderState((current) => ({
        ...current,
        isPaused: gameStateRef.current.isPaused,
      }));
    }

    if (!togglePressed) {
      pauseLatchRef.current = false;
    }
  }, [keys.Escape, keys.KeyP, screen]);

  useEffect(() => {
    if (screen !== 'playing') {
      gameStateRef.current.isPaused = false;
      gameStateRef.current.isStageTransitioning = false;
      gameStateRef.current.stageTransitionTimer = 0;
      setRenderState((current) => ({
        ...current,
        isPaused: false,
        isStageTransitioning: false,
      }));
    }
  }, [screen]);

  const handleMouseMove = (event) => {
    if (screen !== 'playing' || gameStateRef.current.isPaused) {
      return;
    }

    const bounds = worldRef.current?.getBoundingClientRect();

    if (!bounds) {
      return;
    }

    const relativeX = ((event.clientX - bounds.left) / bounds.width) * GAME_CONFIG.width;
    const minX = viewportRef.current.visibleMinX;
    const maxX = viewportRef.current.visibleMaxX - GAME_CONFIG.player.width;
    const nextX = clamp(
      relativeX - GAME_CONFIG.player.width / 2,
      minX,
      Math.max(minX, maxX),
    );

    mouseInsideRef.current = true;
    gameStateRef.current.playerX = nextX;
    setRenderState((current) => ({
      ...current,
      playerX: nextX,
    }));
  };

  const handleMouseLeave = () => {
    mouseInsideRef.current = false;
  };

  useGameLoop(
    (delta, elapsed) => {
      const state = gameStateRef.current;

      if (screen !== 'playing') {
        return;
      }

      if (state.isStageTransitioning) {
        state.stageTransitionTimer -= delta;

        if (state.stageTransitionTimer <= 0) {
          state.isStageTransitioning = false;
          state.stageTransitionTimer = 0;
          setRenderState((current) => ({
            ...current,
            isStageTransitioning: false,
          }));
        }

        return;
      }

      if (state.isPaused) {
        return;
      }

      state.elapsed = elapsed;

      const moveLeft = keys.ArrowLeft || keys.KeyA;
      const moveRight = keys.ArrowRight || keys.KeyD;
      const horizontalInput = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      const minPlayerX = viewportRef.current.visibleMinX;
      const maxPlayerX = Math.max(
        minPlayerX,
        viewportRef.current.visibleMaxX - GAME_CONFIG.player.width,
      );

      if (horizontalInput !== 0 || !mouseInsideRef.current || !GAME_CONFIG.player.mouseSnap) {
        state.playerX = clamp(
          state.playerX + horizontalInput * GAME_CONFIG.player.speed * delta,
          minPlayerX,
          maxPlayerX,
        );
      }

      const difficulty = getDifficulty(state.score, elapsed);
      state.spawnTimer += delta;

      while (
        state.spawnTimer >= difficulty.spawnInterval &&
        state.beers.length < difficulty.maxActiveBeers
      ) {
        const { laneX, laneIndex } = pickLaneX(
          viewportRef.current.lanes,
          state.previousLaneIndex,
        );

        state.beers.push(
          createBeer({
            id: state.beerId,
            laneX,
            speed: difficulty.fallSpeed,
            width: GAME_CONFIG.beer.width,
            height: GAME_CONFIG.beer.height,
          }),
        );

        state.previousLaneIndex = laneIndex;
        state.beerId += 1;
        state.spawnTimer -= difficulty.spawnInterval;
      }

      const playerBox = {
        x: state.playerX,
        y: PLAYER_Y,
        width: GAME_CONFIG.player.width,
        height: GAME_CONFIG.player.height,
      };

      let scoreChanged = false;
      let livesChanged = false;

      state.beers = state.beers.filter((beer) => {
        const nextBeer = beer;
        nextBeer.y += nextBeer.speed * delta;

        if (isColliding(nextBeer, playerBox)) {
          state.score += 1;
          scoreChanged = true;
          playOptionalSound(ASSET_PATHS.sounds.catch);
          return false;
        }

        if (nextBeer.y + nextBeer.height >= GAME_CONFIG.height - GAME_CONFIG.groundHeight + 12) {
          state.lives -= 1;
          livesChanged = true;
          playOptionalSound(ASSET_PATHS.sounds.miss);
          return false;
        }

        return true;
      });

      if (state.lives <= 0) {
        setRenderState({
          score: state.score,
          lives: 0,
          beers: state.beers,
          playerX: state.playerX,
          stageIndex: getStageIndex(state.score),
          stageName: getStageName(state.score),
          isPaused: false,
          isStageTransitioning: false,
        });
        onGameOver(state.score);
        return;
      }

      const stageIndex = getStageIndex(state.score);
      const stageChanged = stageIndex !== state.stageIndex;

      if (stageChanged) {
        state.stageIndex = stageIndex;
        state.isStageTransitioning = true;
        state.stageTransitionTimer = GAME_CONFIG.stageTransitionDuration;
        setRenderState({
          score: state.score,
          lives: state.lives,
          beers: [...state.beers],
          playerX: state.playerX,
          stageIndex,
          stageName: getStageName(state.score),
          isPaused: false,
          isStageTransitioning: true,
        });
        return;
      }

      if (scoreChanged || livesChanged || horizontalInput !== 0 || state.beers.length > 0) {
        setRenderState({
          score: state.score,
          lives: state.lives,
          beers: [...state.beers],
          playerX: state.playerX,
          stageIndex,
          stageName: getStageName(state.score),
          isPaused: state.isPaused,
          isStageTransitioning: false,
        });
        return;
      }

      setRenderState((current) => ({
        ...current,
        beers: [...state.beers],
        playerX: state.playerX,
        stageIndex,
        stageName: getStageName(state.score),
        isStageTransitioning: false,
      }));
    },
    screen === 'playing',
  );

  const currentStageSrc = ASSET_PATHS.stages[renderState.stageIndex] || ASSET_PATHS.stages[0];

  return (
    <div className="game-shell">
      <div className="game-frame">
        <div className="game-layout">
          <div className="playfield-wrap">
            <HUD
              score={renderState.score}
              lives={renderState.lives}
              stageName={renderState.stageName}
              isPaused={renderState.isPaused || renderState.isStageTransitioning}
            />

            <div
              className="playfield"
              ref={playfieldRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <div
                className="playfield__world"
                ref={worldRef}
                style={{
                  width: `${GAME_CONFIG.width}px`,
                  height: `${GAME_CONFIG.height}px`,
                  ...viewportStyle,
                }}
              >
                <div className="playfield__backdrop">
                  <AssetSprite
                    src={ASSET_PATHS.background}
                    alt="background"
                    className="playfield__background-image"
                    fallbackClassName="playfield__background-fallback"
                    fallbackLabel="retro hall"
                  />
                </div>

                <div className="playfield__scanlines" />
                <div className="playfield__ground" />

                {renderState.beers.map((beer) => (
                  <div
                    key={beer.id}
                    className="beer"
                    style={{
                      width: `${beer.width}px`,
                      height: `${beer.height}px`,
                      transform: `translate(${beer.x}px, ${beer.y}px)`,
                    }}
                  >
                    <AssetSprite
                      src={ASSET_PATHS.beer}
                      alt="beer mug"
                      className="beer__image"
                      fallbackClassName="beer__fallback"
                      fallbackLabel="mug"
                    />
                  </div>
                ))}

                <div
                  className="player"
                  style={{
                    width: `${GAME_CONFIG.player.width}px`,
                    height: `${GAME_CONFIG.player.height}px`,
                    transform: `translate(${renderState.playerX}px, ${PLAYER_Y}px)`,
                  }}
                >
                  <AssetSprite
                    src={ASSET_PATHS.player}
                    alt="player"
                    className="player__image"
                    fallbackClassName="player__fallback"
                    fallbackLabel="player"
                  />
                </div>

                {(renderState.isPaused || renderState.isStageTransitioning) && screen === 'playing' && (
                  <div className="pause-banner">
                    <strong>{renderState.isStageTransitioning ? renderState.stageName : 'Paused'}</strong>
                    <span>
                      {renderState.isStageTransitioning
                        ? 'Stage changed. Resuming shortly.'
                        : 'Press P or Escape to continue'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <StagePanel stageName={renderState.stageName} stageSrc={currentStageSrc} />
        </div>
      </div>
    </div>
  );
}

export default Game;
