// players.js — the two squads: who they are, where they stand, how they run.
// Five a side including the goalkeeper, in each team's own colours.
import { CONFIG, HOME_FORMATION, AWAY_FORMATION, formationPoint } from './config.js';

const HOME_NUMBERS = [1, 4, 5, 8, 9];
const AWAY_NUMBERS = [1, 3, 6, 7, 10];

/** Build one squad from its formation; home attacks right, away attacks left. */
export function createSquad(isHome) {
  const formation = isHome ? HOME_FORMATION : AWAY_FORMATION;
  const numbers = isHome ? HOME_NUMBERS : AWAY_NUMBERS;
  return formation.map((spot, i) => {
    const pos = formationPoint(spot);
    return {
      id: (isHome ? 'H' : 'A') + (i + 1),
      number: numbers[i],
      home: isHome,
      role: spot.role,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      stamina: CONFIG.staminaMax,
      sprinting: false,
      homeX: pos.x, // formation anchor, for AI to drift back to
      homeY: pos.y,
      moving: false,
    };
  });
}

/** All ten players, home first. */
export function createPlayers() {
  return [...createSquad(true), ...createSquad(false)];
}

/** Move a player toward a direction, draining stamina while sprinting. */
export function movePlayer(player, dirX, dirY, dt, sprinting) {
  const wantSprint = sprinting && player.stamina > 1 && (dirX !== 0 || dirY !== 0);
  const speed = wantSprint ? CONFIG.sprintSpeed : CONFIG.walkSpeed;
  const tired = player.stamina < 25 ? 0.82 : 1; // exhausted legs run slower
  player.x += dirX * speed * tired * dt;
  player.y += dirY * speed * tired * dt;
  player.moving = dirX !== 0 || dirY !== 0;
  player.sprinting = wantSprint;
  if (wantSprint) {
    player.stamina = Math.max(0, player.stamina - CONFIG.staminaDrain * dt);
  } else {
    player.stamina = Math.min(CONFIG.staminaMax, player.stamina + CONFIG.staminaRegen * dt);
  }
  clampToPitch(player);
}

/** Keep a player inside the pitch (goalkeepers may step a little into the net). */
export function clampToPitch(player) {
  const p = CONFIG.pitch;
  const r = CONFIG.playerRadius;
  player.x = Math.max(p.x - 8 + r * 0.4, Math.min(p.x + p.width + 8 - r * 0.4, player.x));
  player.y = Math.max(p.y + r, Math.min(p.y + p.height - r, player.y));
}

/** The outfield home player nearest the ball — the one the user controls. */
export function nearestHomeOutfield(players, ball) {
  let best = null;
  let bestDist = Infinity;
  for (const player of players) {
    if (!player.home || player.role === 'GK') continue;
    const d = Math.hypot(player.x - ball.x, player.y - ball.y);
    if (d < bestDist) {
      bestDist = d;
      best = player;
    }
  }
  return best;
}

/** The nearest player of either side to a point. */
export function nearestPlayer(players, x, y, homeOnly = null) {
  let best = null;
  let bestDist = Infinity;
  for (const player of players) {
    if (homeOnly !== null && player.home !== homeOnly) continue;
    const d = Math.hypot(player.x - x, player.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = player;
    }
  }
  return best;
}

/** The nearest teammate of `player`, optionally in the direction of a point. */
export function nearestTeammate(players, player, toward = null) {
  let best = null;
  let bestScore = Infinity;
  for (const mate of players) {
    if (mate === player || mate.home !== player.home) continue;
    const d = Math.hypot(mate.x - player.x, mate.y - player.y);
    let score = d;
    if (toward) {
      // Prefer a mate roughly in the direction the user pointed.
      const toMate = Math.atan2(mate.y - player.y, mate.x - player.x);
      const toPoint = Math.atan2(toward.y - player.y, toward.x - player.x);
      let diff = Math.abs(toMate - toPoint);
      if (diff > Math.PI) diff = 2 * Math.PI - diff;
      score = d + diff * 120;
    }
    if (score < bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}
