// physics.js — the ball: friction, bouncing, shots that rise, and goal detection.
// The ball has a height (z) so a hard shot visibly lifts off the grass and drops back.
import { CONFIG } from './config.js';

const GRAVITY = 900; // px/s^2 pulling a lifted ball back to the grass

export function createBall(x, y) {
  return { x, y, vx: 0, vy: 0, z: 0, vz: 0, spin: 0 };
}

/** Slow the ball down: grass friction plus a little air drag. */
export function applyFriction(ball, dt) {
  const drag = Math.pow(0.4, dt); // the ball keeps ~40% of its speed after a second
  ball.vx *= drag;
  ball.vy *= drag;
  if (Math.hypot(ball.vx, ball.vy) < 6) {
    ball.vx = 0;
    ball.vy = 0;
  }
}

/** Integrate position, gravity for lifted shots, and spin for the drawn ball. */
export function stepBall(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  if (ball.z > 0 || ball.vz !== 0) {
    ball.vz -= GRAVITY * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      ball.vz = 0;
    }
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.02;
  applyFriction(ball, dt);
}

/**
 * Bounce off the touchlines, and report what happened at the goal lines.
 * Returns 'home-goal' | 'away-goal' | 'corner-home' | 'corner-away' | null.
 * A goal only counts inside the goal mouth; outside it the ball goes for a corner.
 */
export function checkBallBounds(ball) {
  const p = CONFIG.pitch;
  const r = CONFIG.ballRadius;
  const mouthTop = p.y + p.height / 2 - CONFIG.goalMouth / 2;
  const mouthBottom = p.y + p.height / 2 + CONFIG.goalMouth / 2;
  // Touchlines (top and bottom of the pitch): bounce.
  if (ball.y < p.y + r) {
    ball.y = p.y + r;
    ball.vy = Math.abs(ball.vy) * 0.72;
  }
  if (ball.y > p.y + p.height - r) {
    ball.y = p.y + p.height - r;
    ball.vy = -Math.abs(ball.vy) * 0.72;
  }
  // Goal lines.
  if (ball.x < p.x - r) {
    if (ball.y > mouthTop && ball.y < mouthBottom) return 'away-goal';
    return 'corner-away';
  }
  if (ball.x > p.x + p.width + r) {
    if (ball.y > mouthTop && ball.y < mouthBottom) return 'home-goal';
    return 'corner-home';
  }
  return null;
}

/** A shot: fast, toward a target, with a lift that makes it rise and drop. */
export function shootBall(ball, targetX, targetY, power = 1) {
  const dx = targetX - ball.x;
  const dy = targetY - ball.y;
  const len = Math.hypot(dx, dy) || 1;
  const speed = CONFIG.shootPower * power;
  ball.vx = (dx / len) * speed;
  ball.vy = (dy / len) * speed;
  ball.vz = 260 * power; // the shot lifts off the grass
}

/** A pass: quick and flat, aimed at a teammate with a little lead. */
export function passBall(ball, targetX, targetY) {
  const dx = targetX - ball.x;
  const dy = targetY - ball.y;
  const len = Math.hypot(dx, dy) || 1;
  const speed = Math.min(CONFIG.passPower, 180 + len * 0.9);
  ball.vx = (dx / len) * speed;
  ball.vy = (dy / len) * speed;
  ball.vz = 0;
}

/** Push the ball out of a player it overlaps, and let a dribbling player carry it. */
export function collideBallWithPlayer(ball, player) {
  const dx = ball.x - player.x;
  const dy = ball.y - player.y;
  const dist = Math.hypot(dx, dy);
  const minDist = CONFIG.playerRadius + CONFIG.ballRadius;
  if (dist >= minDist || dist === 0) return false;
  const push = (minDist - dist) / dist;
  ball.x += dx * push * 0.5;
  ball.y += dy * push * 0.5;
  return true;
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
