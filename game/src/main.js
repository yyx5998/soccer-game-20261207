// main.js — the game loop: input, AI, physics, match flow and rendering,
// wired together. The ?scene= parameter freezes a screenshot moment.
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { SoundFX } from './audio.js';
import { createBall, stepBall, checkBallBounds, shootBall, passBall, collideBallWithPlayer, distance } from './physics.js';
import { movePlayer, nearestHomeOutfield, nearestTeammate } from './players.js';
import { updateAI } from './ai.js';
import { createMatch, startMatch, registerGoal, registerCorner, fullTime, tickMatch, applyScene } from './match.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvasWidth;
canvas.height = CONFIG.canvasHeight;

const input = new Input(canvas);
const sound = new SoundFX();
const match = createMatch();
const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
const frozenScene = scene === 'kickoff' || scene === 'play' || scene === 'goal' || scene === 'fulltime';
if (frozenScene) applyScene(match, scene);

let controlled = nearestHomeOutfield(match.players, match.ball);
let tick = 0;
let lastTime = performance.now();

/** The user shoots toward the far goal, aiming a little off-centre. */
function doShoot() {
  if (match.phase !== 'playing' || !controlled) return;
  const p = CONFIG.pitch;
  const goalY = p.y + p.height / 2 + (Math.random() - 0.5) * 70;
  shootBall(match.ball, p.x + p.width + 10, goalY, 1);
  sound.kick(1);
}

/** The user passes to the teammate best placed toward the click (or nearest). */
function doPass(toward) {
  if (match.phase !== 'playing' || !controlled) return;
  const mate = nearestTeammate(match.players, controlled, toward);
  if (!mate) return;
  passBall(match.ball, mate.x, mate.y);
  sound.pass();
}

/** One frame of play: move the controlled player, run the AI, move the ball. */
function update(dt) {
  if (match.phase === 'title') {
    if (input.consumeEnter() || input.consumeAnyClick()) {
      sound.unlock();
      sound.click();
      sound.whistle(1);
      startMatch(match);
    }
    return;
  }
  if (match.phase === 'fulltime') {
    if (input.consumeRestart()) {
      sound.unlock();
      sound.click();
      sound.whistle(1);
      startMatch(match);
    }
    return;
  }

  // Goal and corner pauses just let the clock of the phase run out.
  if (match.phase === 'goal' || match.phase === 'corner') {
    // A scored ball settles in the net instead of rolling away.
    if (match.phase === 'goal') {
      match.ball.vx *= 0.86;
      match.ball.vy *= 0.86;
    }
    tickMatch(match, dt);
    stepBall(match.ball, dt);
    return;
  }

  // Playing: the user drives the nearest blue outfield player.
  controlled = nearestHomeOutfield(match.players, match.ball);
  if (controlled) {
    const move = input.moveVector();
    movePlayer(controlled, move.x, move.y, dt, input.sprinting);
    if (input.consumeShoot()) doShoot();
    if (input.consumePassKey()) doPass(null);
    const click = input.consumeClick();
    if (click) doPass(click);
  }

  updateAI(match.players, match.ball, controlled, dt);

  // Dribbling: a player touching a slow ball carries it along.
  for (const player of match.players) {
    if (distance(player, match.ball) < 24 && Math.hypot(match.ball.vx, match.ball.vy) < 260) {
      collideBallWithPlayer(match.ball, player);
      if (player.moving && player === controlled) {
        const dir = input.moveVector();
        match.ball.x += dir.x * 60 * dt;
        match.ball.y += dir.y * 60 * dt;
      }
    }
  }
  // Tackles: a rival touching a fast ball knocks it loose.
  for (const player of match.players) {
    if (!player.home && distance(player, match.ball) < 20) {
      match.ball.vx *= 0.92;
      match.ball.vy *= 0.92;
    }
  }

  stepBall(match.ball, dt);
  const event = checkBallBounds(match.ball);
  if (event === 'home-goal') {
    sound.cheer();
    sound.whistle(1);
    registerGoal(match, true);
  } else if (event === 'away-goal') {
    sound.cheer();
    sound.whistle(1);
    registerGoal(match, false);
  } else if (event === 'corner-home') {
    registerCorner(match, true);
  } else if (event === 'corner-away') {
    registerCorner(match, false);
  }

  const ended = tickMatch(match, dt);
  if (ended === 'fulltime') {
    sound.whistle(3);
    fullTime(match);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  tick += 1;
  if (!frozenScene) update(dt);
  render(ctx, match, match.phase === 'playing' ? controlled : null, tick);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
