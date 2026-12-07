// ai.js — the brains off the ball: teammates find space, rivals press,
// and both goalkeepers guard their line and dive at shots.
// Every AI player steers toward a target point, then walks there.
import { CONFIG, formationPoint, centreSpot } from './config.js';
import { movePlayer, nearestPlayer } from './players.js';
import { distance } from './physics.js';

function steerToward(player, targetX, targetY, dt, speedScale = 1) {
  const dx = targetX - player.x;
  const dy = targetY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    player.moving = false;
    return;
  }
  const sprint = dist > 170 && player.stamina > 30;
  movePlayer(player, (dx / dist) * speedScale, (dy / dist) * speedScale, dt, sprint);
}

/** A goalkeeper shuffles along the goal line, tracking the ball, and dives at shots. */
export function updateGoalkeeper(player, ball, dt) {
  const p = CONFIG.pitch;
  const goalX = player.home ? p.x + 14 : p.x + p.width - 14;
  const centreY = p.y + p.height / 2;
  // Stand on the line, shifted a little toward the ball's height.
  const targetY = centreY + (ball.y - centreY) * 0.42;
  const ballComing = player.home ? ball.vx > 260 : ball.vx < -260;
  const ballNear = distance(player, ball) < 190;
  if (ballComing && ballNear) {
    // Dive: rush at the ball to smother the shot.
    steerToward(player, ball.x, ball.y, dt, 1.15);
    return;
  }
  const dx = goalX - player.x;
  const dy = targetY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 3) {
    movePlayer(player, dx / dist, dy / dist, dt, false);
  } else {
    player.moving = false;
  }
}

/** A teammate drifts toward a spot between its anchor and the ball, ready for a pass. */
export function updateTeammate(player, ball, dt) {
  const attackDir = player.home ? 1 : -1;
  // Push up when our side has the ball, drop back when we don't.
  const shiftX = (ball.x - player.homeX) * 0.28 + attackDir * 26;
  const shiftY = (ball.y - player.homeY) * 0.22;
  steerToward(player, player.homeX + shiftX, player.homeY + shiftY, dt, 0.9);
}

/** An outfield rival: the nearest one presses the ball, the rest mark and cover. */
export function updateOpponent(player, ball, players, dt, isClosestChaser) {
  if (isClosestChaser) {
    // Press: chase the ball, but ease off when it is moving fast away.
    steerToward(player, ball.x, ball.y, dt, 1);
    return;
  }
  // Cover: hold a goal-side position between the ball and our own goal.
  const ownGoalX = player.home
    ? CONFIG.pitch.x
    : CONFIG.pitch.x + CONFIG.pitch.width;
  const coverX = ball.x + (ownGoalX - ball.x) * 0.3;
  const coverY = ball.y + (player.homeY - ball.y) * 0.35;
  steerToward(player, coverX, coverY, dt, 0.85);
}

/** Run one AI tick for every player the user is not controlling. */
export function updateAI(players, ball, controlled, dt) {
  const awayOutfield = players.filter((p) => !p.home && p.role !== 'GK');
  const chaser = nearestPlayer(awayOutfield, ball.x, ball.y);
  for (const player of players) {
    if (player === controlled) continue;
    if (player.role === 'GK') {
      updateGoalkeeper(player, ball, dt);
    } else if (player.home) {
      updateTeammate(player, ball, dt);
    } else {
      updateOpponent(player, ball, players, dt, player === chaser);
    }
  }
}

/** Where a kick-off puts everyone: formation anchors, ball on the centre spot. */
export function resetPositions(players, ball, kickingOffHome) {
  const centre = centreSpot();
  for (const player of players) {
    player.x = player.homeX;
    player.y = player.homeY;
    player.vx = 0;
    player.vy = 0;
    player.stamina = CONFIG.staminaMax;
    player.moving = false;
  }
  // The kick-off taker stands just behind the ball.
  const taker = players.find(
    (p) => p.home === kickingOffHome && p.role === 'FW',
  );
  if (taker) {
    taker.x = centre.x + (kickingOffHome ? -34 : 34);
    taker.y = centre.y;
  }
  ball.x = centre.x;
  ball.y = centre.y;
  ball.vx = 0;
  ball.vy = 0;
  ball.z = 0;
  ball.vz = 0;
}
