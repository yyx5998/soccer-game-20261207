// match.js — the match itself: the clock, the score, kick-offs, goals,
// corners and the final whistle. Phases: title, playing, goal, corner, fulltime.
import { CONFIG, centreSpot } from './config.js';
import { createBall } from './physics.js';
import { createPlayers } from './players.js';
import { resetPositions } from './ai.js';

export function createMatch() {
  const centre = centreSpot();
  const match = {
    phase: 'title', // title | playing | goal | corner | fulltime
    phaseTime: 0, // seconds spent in this phase
    clock: 0, // elapsed real seconds; one second is one match minute
    scoreHome: 0,
    scoreAway: 0,
    lastScorer: null, // 'home' | 'away'
    banner: '',
    bannerSub: '',
    ball: createBall(centre.x, centre.y),
    players: createPlayers(),
    excitement: 0, // 0..1, how wildly the crowd is jumping
    cornerForHome: true,
  };
  return match;
}

/** Start the match from the title screen. */
export function startMatch(match) {
  match.phase = 'playing';
  match.phaseTime = 0;
  match.clock = 0;
  match.scoreHome = 0;
  match.scoreAway = 0;
  match.lastScorer = null;
  match.banner = '';
  match.excitement = 0;
  resetPositions(match.players, match.ball, true);
}

/** The match clock as the scoreboard shows it: 00:00 up to 90:00. */
export function clockText(match) {
  const totalSeconds = Math.min(match.clock, CONFIG.matchSeconds) * 60;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** A goal: update the score, raise the banner, set the crowd roaring. */
export function registerGoal(match, scorerHome) {
  if (scorerHome) match.scoreHome += 1;
  else match.scoreAway += 1;
  match.lastScorer = scorerHome ? 'home' : 'away';
  match.phase = 'goal';
  match.phaseTime = 0;
  const team = scorerHome ? CONFIG.home : CONFIG.away;
  match.banner = 'GOAL!';
  match.bannerSub = `${team.name} scores — ${match.scoreHome} : ${match.scoreAway}`;
  match.excitement = 1;
}

/** A corner: the ball goes to the nearest corner, the other side kicks it in. */
export function registerCorner(match, attackingHome) {
  const p = CONFIG.pitch;
  const cornerX = attackingHome ? p.x + p.width - 30 : p.x + 30;
  const cornerY = match.ball.y < p.y + p.height / 2 ? p.y + 30 : p.y + p.height - 30;
  match.ball.x = cornerX;
  match.ball.y = cornerY;
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.ball.z = 0;
  match.ball.vz = 0;
  match.phase = 'corner';
  match.phaseTime = 0;
  match.banner = 'CORNER';
  match.bannerSub = attackingHome ? 'Morning Stars corner' : 'Red Foxes corner';
  match.cornerForHome = attackingHome;
}

/** The final whistle: the game is over and the score stands. */
export function fullTime(match) {
  match.phase = 'fulltime';
  match.phaseTime = 0;
  match.banner = 'FULL TIME';
  const winner =
    match.scoreHome > match.scoreAway
      ? CONFIG.home.name
      : match.scoreAway > match.scoreHome
        ? CONFIG.away.name
        : null;
  match.bannerSub = winner ? `${winner} win!` : 'A hard-fought draw';
  match.excitement = 0.6;
}

/** Advance the clock and phase timers; returns 'fulltime' on the whistle. */
export function tickMatch(match, dt) {
  match.phaseTime += dt;
  if (match.phase === 'playing') {
    match.clock += dt;
    if (match.clock >= CONFIG.matchSeconds) {
      match.clock = CONFIG.matchSeconds;
      return 'fulltime';
    }
  }
  if (match.phase === 'goal' && match.phaseTime >= CONFIG.goalCelebrationSeconds) {
    // Back to the centre spot; the side that conceded kicks off.
    resetPositions(match.players, match.ball, match.lastScorer !== 'home');
    match.phase = 'playing';
    match.phaseTime = 0;
    match.banner = '';
    match.excitement = 0.25;
  }
  if (match.phase === 'corner' && match.phaseTime >= CONFIG.cornerPauseSeconds) {
    match.phase = 'playing';
    match.phaseTime = 0;
    match.banner = '';
  }
  // The crowd slowly calms down after a goal.
  if (match.phase === 'playing') {
    match.excitement = Math.max(0.08, match.excitement - dt * 0.12);
  }
  return null;
}

/**
 * Deterministic scenes for screenshots (?scene=kickoff|play|goal|fulltime):
 * the same game code renders them, frozen in a telling moment.
 */
export function applyScene(match, scene) {
  const p = CONFIG.pitch;
  const centre = centreSpot();
  if (scene === 'kickoff') {
    match.phase = 'title';
    resetPositions(match.players, match.ball, true);
    return;
  }
  if (scene === 'play') {
    match.phase = 'playing';
    match.clock = 42.3;
    match.scoreHome = 1;
    match.scoreAway = 0;
    match.excitement = 0.2;
    resetPositions(match.players, match.ball, true);
    match.ball.x = centre.x + 120;
    match.ball.y = centre.y - 40;
    match.ball.vx = 180;
    match.ball.vy = 60;
    const fw = match.players.find((pl) => pl.home && pl.role === 'FW');
    if (fw) {
      fw.x = centre.x + 70;
      fw.y = centre.y - 30;
    }
    const chaser = match.players.find((pl) => !pl.home && pl.role === 'MF');
    if (chaser) {
      chaser.x = centre.x + 190;
      chaser.y = centre.y + 20;
    }
    const winger = match.players.find((pl) => pl.home && pl.role === 'MF');
    if (winger) {
      winger.x = centre.x + 260;
      winger.y = centre.y - 130;
    }
    return;
  }
  if (scene === 'goal') {
    match.phase = 'goal';
    match.phaseTime = 1.1;
    match.clock = 67;
    match.scoreHome = 2;
    match.scoreAway = 1;
    match.lastScorer = 'home';
    match.banner = 'GOAL!';
    match.bannerSub = 'Morning Stars scores — 2 : 1';
    match.excitement = 1;
    resetPositions(match.players, match.ball, true);
    match.ball.x = p.x + p.width - 12;
    match.ball.y = p.y + p.height / 2 + 10;
    match.ball.z = 0;
    const scorer = match.players.find((pl) => pl.home && pl.role === 'FW');
    if (scorer) {
      scorer.x = p.x + p.width - 90;
      scorer.y = p.y + p.height / 2 + 30;
    }
    return;
  }
  if (scene === 'fulltime') {
    match.phase = 'fulltime';
    match.phaseTime = 0;
    match.clock = 90;
    match.scoreHome = 2;
    match.scoreAway = 1;
    match.banner = 'FULL TIME';
    match.bannerSub = 'Morning Stars win!';
    match.excitement = 0.6;
    resetPositions(match.players, match.ball, true);
    match.ball.x = centre.x;
    match.ball.y = centre.y;
  }
}
