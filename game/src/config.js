// config.js — every tunable constant of Morning Stars vs Red Foxes lives here.
// One place to change the pitch, the kits, the clock and the feel of the ball.
export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  // The pitch sits between two stands; the top bar holds the scoreboard.
  pitch: { x: 70, y: 96, width: 1140, height: 500 },
  goalMouth: 120, // height of each goal mouth, in pixels
  goalDepth: 26, // how deep the net sticks out past the goal line
  matchSeconds: 90, // one real second is one match minute: a full game in 90 seconds
  goalCelebrationSeconds: 3,
  cornerPauseSeconds: 1.2,
  playerRadius: 13,
  ballRadius: 8,
  walkSpeed: 205,
  sprintSpeed: 305,
  staminaMax: 100,
  staminaDrain: 26, // per second while sprinting
  staminaRegen: 15, // per second while not sprinting
  shootPower: 640,
  passPower: 430,
  // How far a player can reach the ball to dribble or tackle it.
  touchDistance: 26,
  home: {
    name: 'Morning Stars',
    short: 'MOR',
    chinese: '晨星联队',
    shirt: '#2563eb',
    shorts: '#ffffff',
    socks: '#1e40af',
    trim: '#bfdbfe',
  },
  away: {
    name: 'Red Foxes',
    short: 'FOX',
    chinese: '赤狐队',
    shirt: '#dc2626',
    shorts: '#111827',
    socks: '#7f1d1d',
    trim: '#fecaca',
  },
};

// Formation anchors as fractions of the pitch (0..1), home attacking right.
// Order: goalkeeper, defender, defender, midfielder, forward.
export const HOME_FORMATION = [
  { x: 0.05, y: 0.5, role: 'GK' },
  { x: 0.24, y: 0.28, role: 'DF' },
  { x: 0.24, y: 0.72, role: 'DF' },
  { x: 0.45, y: 0.5, role: 'MF' },
  { x: 0.62, y: 0.5, role: 'FW' },
];

// Away mirrors home and attacks left.
export const AWAY_FORMATION = HOME_FORMATION.map((spot) => ({
  x: 1 - spot.x,
  y: spot.y,
  role: spot.role,
}));

/** Convert a formation fraction into pitch pixels. */
export function formationPoint(spot) {
  return {
    x: CONFIG.pitch.x + spot.x * CONFIG.pitch.width,
    y: CONFIG.pitch.y + spot.y * CONFIG.pitch.height,
  };
}

/** The centre spot, where every kick-off starts. */
export function centreSpot() {
  return {
    x: CONFIG.pitch.x + CONFIG.pitch.width / 2,
    y: CONFIG.pitch.y + CONFIG.pitch.height / 2,
  };
}
