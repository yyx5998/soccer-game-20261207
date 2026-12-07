// render.js — everything the eye sees: striped grass, chalk lines, goals,
// the two kits, a spinning ball, the stands full of fans, and the scoreboard.
// All art is drawn with canvas paths; there are no image files.
import { CONFIG } from './config.js';
import { clockText } from './match.js';

const STAND_COLORS = ['#f59e0b', '#38bdf8', '#f472b6', '#a3e635', '#e879f9', '#fca5a5'];

/** The whole frame: HUD, stands, pitch, players, ball, banners. */
export function render(ctx, match, controlled, tick) {
  drawBackdrop(ctx);
  drawStands(ctx, match, tick, 'top');
  drawPitch(ctx);
  drawGoals(ctx);
  drawPlayers(ctx, match.players, controlled);
  drawBall(ctx, match.ball);
  drawStands(ctx, match, tick, 'bottom');
  drawScoreboard(ctx, match);
  drawBanner(ctx, match);
  if (match.phase === 'title') drawTitle(ctx, match);
  if (match.phase === 'fulltime') drawFullTime(ctx, match);
  if (match.phase === 'corner') drawCornerNote(ctx, match);
}

function drawBackdrop(ctx) {
  ctx.fillStyle = '#0f2a1a';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
}

/** A stand: rows of little fans who bounce when the crowd is excited. */
function drawStands(ctx, match, tick, side) {
  const p = CONFIG.pitch;
  const standY = side === 'top' ? 64 : p.y + p.height + 8;
  const standH = side === 'top' ? p.y - 64 - 6 : CONFIG.canvasHeight - standY - 8;
  ctx.fillStyle = '#1c3a2a';
  ctx.fillRect(40, standY, CONFIG.canvasWidth - 80, standH);
  const rows = 2;
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < 64; i++) {
      const x = 56 + i * 18.4;
      const y = standY + 10 + row * 13;
      const fan = (i * 7 + row * 13) % STAND_COLORS.length;
      const jump = match.excitement > 0.15
        ? Math.abs(Math.sin(tick * 0.12 + i * 0.9 + row)) * 5 * match.excitement
        : 0;
      ctx.fillStyle = STAND_COLORS[fan];
      ctx.beginPath();
      ctx.arc(x, y - jump, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 3, y + 3 - jump, 6, 6);
    }
  }
}

function drawPitch(ctx) {
  const p = CONFIG.pitch;
  // Mown stripes.
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3da35d' : '#35944f';
    ctx.fillRect(p.x + (i * p.width) / stripes, p.y, p.width / stripes + 1, p.height);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.width, p.height);
  // Halfway line and centre circle.
  const cx = p.x + p.width / 2;
  const cy = p.y + p.height / 2;
  ctx.beginPath();
  ctx.moveTo(cx, p.y);
  ctx.lineTo(cx, p.y + p.height);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes and six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const boxW = 150;
    const boxH = 250;
    const sixW = 62;
    const sixH = 140;
    const bx = side === 0 ? p.x : p.x + p.width - boxW;
    const by = p.y + (p.height - boxH) / 2;
    ctx.strokeRect(bx, by, boxW, boxH);
    const sx = side === 0 ? p.x : p.x + p.width - sixW;
    const sy = p.y + (p.height - sixH) / 2;
    ctx.strokeRect(sx, sy, sixW, sixH);
    // Penalty spot.
    ctx.beginPath();
    ctx.arc(side === 0 ? p.x + 108 : p.x + p.width - 108, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    const cornerX = side === 0 ? p.x : p.x + p.width;
    for (const cornerY of [p.y, p.y + p.height]) {
      ctx.beginPath();
      ctx.arc(cornerX, cornerY, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Corner flags.
  ctx.fillStyle = '#fbbf24';
  for (const fx of [p.x, p.x + p.width]) {
    for (const fy of [p.y, p.y + p.height]) {
      ctx.fillRect(fx - 1, fy - 22, 2, 22);
      ctx.beginPath();
      ctx.moveTo(fx, fy - 22);
      ctx.lineTo(fx + (fx === p.x ? 14 : -14), fy - 18);
      ctx.lineTo(fx, fy - 14);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawGoals(ctx) {
  const p = CONFIG.pitch;
  const cy = p.y + p.height / 2;
  const half = CONFIG.goalMouth / 2;
  for (const side of [0, 1]) {
    const lineX = side === 0 ? p.x : p.x + p.width;
    const outerX = side === 0 ? p.x - CONFIG.goalDepth : p.x + p.width + CONFIG.goalDepth;
    // Net.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(Math.min(lineX, outerX), cy - half, CONFIG.goalDepth, CONFIG.goalMouth);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = cy - half + (i * CONFIG.goalMouth) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.min(lineX, outerX), y);
      ctx.lineTo(Math.max(lineX, outerX), y);
      ctx.stroke();
    }
    // Posts and crossbar.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(lineX, cy - half);
    ctx.lineTo(lineX, cy + half);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(lineX, cy - half, 5, 0, Math.PI * 2);
    ctx.arc(lineX, cy + half, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayers(ctx, players, controlled) {
  // Draw away first so the home side (and the controlled ring) sits on top.
  const ordered = [...players].sort((a, b) => Number(a.home) - Number(b.home));
  for (const player of ordered) {
    drawPlayer(ctx, player, player === controlled);
  }
}

function drawPlayer(ctx, player, isControlled) {
  const team = player.home ? CONFIG.home : CONFIG.away;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + CONFIG.playerRadius - 1, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (isControlled) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y, CONFIG.playerRadius + 6, 0, Math.PI * 2);
    ctx.stroke();
    // A small marker above the controlled player.
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - CONFIG.playerRadius - 14);
    ctx.lineTo(player.x - 6, player.y - CONFIG.playerRadius - 24);
    ctx.lineTo(player.x + 6, player.y - CONFIG.playerRadius - 24);
    ctx.closePath();
    ctx.fill();
  }
  // Body: shirt circle with trim ring, shorts, head.
  ctx.fillStyle = team.shirt;
  ctx.beginPath();
  ctx.arc(player.x, player.y, CONFIG.playerRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y, CONFIG.playerRadius - 1, 0, Math.PI * 2);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(player.x, player.y - 4, 6, 0, Math.PI * 2);
  ctx.fill();
  // Shirt number.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), player.x, player.y + 6);
  // Stamina bar under a tired player.
  if (player.stamina < 45) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(player.x - 13, player.y + CONFIG.playerRadius + 5, 26, 4);
    ctx.fillStyle = player.stamina < 25 ? '#ef4444' : '#f59e0b';
    ctx.fillRect(player.x - 13, player.y + CONFIG.playerRadius + 5, 26 * (player.stamina / 100), 4);
  }
}

function drawBall(ctx, ball) {
  // A fast ball leaves a short motion trail, so it reads at speed.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 260) {
    const steps = 4;
    for (let i = steps; i >= 1; i--) {
      const t = i / steps;
      ctx.fillStyle = `rgba(255,255,255,${0.16 * (1 - t)})`;
      ctx.beginPath();
      ctx.arc(ball.x - ball.vx * 0.012 * i, ball.y - ball.z - ball.vy * 0.012 * i, CONFIG.ballRadius * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const shadowScale = Math.max(0.4, 1 - ball.z / 220);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, CONFIG.ballRadius * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - ball.z;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, by, CONFIG.ballRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, by, CONFIG.ballRadius - 0.5, 0, Math.PI * 2);
  ctx.stroke();
  // Spinning pentagon patches, so the ball reads at speed.
  ctx.fillStyle = '#111827';
  ctx.save();
  ctx.translate(ball.x, by);
  ctx.rotate(ball.spin);
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 5.5, Math.sin(a) * 5.5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawScoreboard(ctx, match) {
  const w = 460;
  const h = 52;
  const x = (CONFIG.canvasWidth - w) / 2;
  const y = 6;
  ctx.fillStyle = 'rgba(10,20,14,0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${CONFIG.home.short} ${match.scoreHome} : ${match.scoreAway} ${CONFIG.away.short}`, x + w / 2 - 40, y + h / 2);
  // Clock on the right of the board.
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(clockText(match), x + w - 62, y + h / 2);
  // Team colour chips.
  ctx.fillStyle = CONFIG.home.shirt;
  ctx.fillRect(x + 10, y + h / 2 - 8, 16, 16);
  ctx.fillStyle = CONFIG.away.shirt;
  ctx.fillRect(x + w - 148, y + h / 2 - 8, 16, 16);
  // Small stamina readout for the controlled player lives in the HUD text below.
  // (Controls + match info hints live on the start screen and page footer.)
}

function drawBanner(ctx, match) {
  if (match.phase !== 'goal' || !match.banner) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, match.phaseTime * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 300, CONFIG.canvasWidth, 110);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(match.banner, CONFIG.canvasWidth / 2, 340);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px sans-serif';
  ctx.fillText(match.bannerSub, CONFIG.canvasWidth / 2, 385);
  ctx.restore();
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(6,20,12,0.72)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('MORNING STARS', CONFIG.canvasWidth / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('vs  RED FOXES', CONFIG.canvasWidth / 2, 305);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#d1fae5';
  ctx.fillText('A five-a-side football match — first whistle to full time in 90 seconds.', CONFIG.canvasWidth / 2, 360);
  ctx.fillText('Move with WASD or arrows · Space shoots · X or click passes · Shift sprints', CONFIG.canvasWidth / 2, 395);
  ctx.fillText('You control the blue player with the yellow ring — the one nearest the ball.', CONFIG.canvasWidth / 2, 425);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Click or press Enter to kick off', CONFIG.canvasWidth / 2, 480);
}

function drawFullTime(ctx, match) {
  ctx.fillStyle = 'rgba(6,20,12,0.66)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('FULL TIME', CONFIG.canvasWidth / 2, 280);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(`${CONFIG.home.name}  ${match.scoreHome} : ${match.scoreAway}  ${CONFIG.away.name}`, CONFIG.canvasWidth / 2, 350);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#d1fae5';
  ctx.fillText(match.bannerSub, CONFIG.canvasWidth / 2, 405);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R to play again', CONFIG.canvasWidth / 2, 460);
}

function drawCornerNote(ctx, match) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, CONFIG.canvasWidth / 2 - 150, 300, 300, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(match.banner, CONFIG.canvasWidth / 2, 318);
  ctx.font = '16px sans-serif';
  ctx.fillText(match.bannerSub, CONFIG.canvasWidth / 2, 342);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
