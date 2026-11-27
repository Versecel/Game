import { COURT } from '../data/roster';
import type { BallEntity, GameState, PlayerEntity } from '../types/game';
import type { EngineContext } from './physics';

export function renderGameCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  engine: EngineContext
): void {
  const { state, ball, p1, p2 } = engine;
  ctx.clearRect(0, 0, width, height);

  const viewRatio = width / height;
  const baseZoom = Math.min(width / 980, height / 540);
  const zoom = Math.max(0.55, Math.min(1.6, baseZoom * (viewRatio < 1.1 ? 1.15 : 1.0)));
  const halfVisW = width / 2 / zoom;
  const clampedCamX = Math.max(
    halfVisW - 20,
    Math.min(COURT.worldW - halfVisW + 20, state.cameraX)
  );
  const finalCamX = halfVisW * 2 >= COURT.worldW ? COURT.midX : clampedCamX;

  ctx.save();
  let sx = 0;
  let sy = 0;
  if (state.shakeTime > 0) {
    sx = (Math.random() - 0.5) * state.shakePower * 2;
    sy = (Math.random() - 0.5) * state.shakePower * 2;
  }
  ctx.translate(width / 2 + sx, height / 2 + sy);
  ctx.scale(zoom, zoom);
  ctx.translate(-finalCamX, -335);

  drawArenaAndCourt(ctx, state);

  const entities: Array<{ y: number; fn: () => void }> = [
    { y: p1.y, fn: () => drawPlayer(ctx, p1, ball) },
    { y: p2.y, fn: () => drawPlayer(ctx, p2, ball) },
    { y: ball.y + (ball.owner ? 2 : 0), fn: () => drawBall(ctx, ball) },
    { y: COURT.centerY - 2, fn: () => drawHoop(ctx, 'left', state) },
    { y: COURT.centerY - 2, fn: () => drawHoop(ctx, 'right', state) }
  ];
  entities.sort((a, b) => a.y - b.y);
  entities.forEach((e) => e.fn());

  drawParticlesAndPopups(ctx, state);
  ctx.restore();
}

function drawArenaAndCourt(ctx: CanvasRenderingContext2D, state: GameState): void {
  // Deep arena backdrop
  ctx.fillStyle = '#13172b';
  ctx.fillRect(-400, -300, 2200, 1200);

  // Overhead stadium light beams
  const beamGrad = ctx.createLinearGradient(0, -100, 0, 290);
  beamGrad.addColorStop(0, 'rgba(255, 225, 160, 0.14)');
  beamGrad.addColorStop(1, 'rgba(255, 225, 160, 0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(100, -100, 1200, 390);

  // Back wall
  ctx.fillStyle = '#1e2444';
  ctx.fillRect(0, 50, COURT.worldW, 235);

  // Arena scoreboard / banner strip
  ctx.fillStyle = '#0f1326';
  ctx.fillRect(COURT.midX - 180, 58, 360, 42);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 3;
  ctx.strokeRect(COURT.midX - 180, 58, 360, 42);
  ctx.fillStyle = '#ffb703';
  ctx.font = '800 18px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('STREET & PRO ARENA · 1V1 SHOWDOWN', COURT.midX, 79);

  // Bleachers & bobbing crowd silhouettes
  const t = performance.now() * 0.004;
  const excitement = state.shakeTime > 0 ? 2.4 : 1;
  const crowdColors = ['#ffb703', '#00e5ff', '#fb5607', '#38e54d', '#e0e7ff'];
  for (let row = 0; row < 3; row++) {
    ctx.fillStyle = row % 2 === 0 ? '#181d38' : '#22294c';
    ctx.fillRect(40, 115 + row * 48, COURT.worldW - 80, 44);
    for (let cx = 75; cx < COURT.worldW - 75; cx += 42) {
      const bob = Math.sin(t * excitement + cx * 0.1 + row) * (3 * excitement);
      ctx.fillStyle = crowdColors[((cx + row * 17) | 0) % crowdColors.length];
      ctx.beginPath();
      ctx.arc(cx, 134 + row * 48 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#090b12';
      ctx.stroke();
    }
  }

  // Court apron
  ctx.fillStyle = '#1d3557';
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 6;
  ctx.fillRect(
    COURT.leftX - 50,
    COURT.topY - 25,
    COURT.rightX - COURT.leftX + 100,
    COURT.bottomY - COURT.topY + 55
  );
  ctx.strokeRect(
    COURT.leftX - 50,
    COURT.topY - 25,
    COURT.rightX - COURT.leftX + 100,
    COURT.bottomY - COURT.topY + 55
  );

  // Hardwood floor
  const cw = COURT.rightX - COURT.leftX;
  const ch = COURT.bottomY - COURT.topY;
  ctx.fillStyle = '#e6a15c';
  ctx.fillRect(COURT.leftX, COURT.topY, cw, ch);

  ctx.save();
  ctx.beginPath();
  ctx.rect(COURT.leftX, COURT.topY, cw, ch);
  ctx.clip();

  // Plank stripes
  for (let y = COURT.topY; y < COURT.bottomY; y += 22) {
    ctx.fillStyle =
      ((y / 22) | 0) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(130,65,15,0.07)';
    ctx.fillRect(COURT.leftX, y, cw, 22);
  }

  // Subtle floor sheen
  const sheen = ctx.createRadialGradient(COURT.midX, COURT.centerY, 40, COURT.midX, COURT.centerY, 520);
  sheen.addColorStop(0, 'rgba(255, 240, 210, 0.16)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(COURT.leftX, COURT.topY, cw, ch);

  // Painted Keys
  const keyW = COURT.ftOffset + 52;
  ctx.fillStyle = '#d62828';
  ctx.fillRect(COURT.leftX, COURT.centerY - COURT.paintHalfH, keyW, COURT.paintHalfH * 2);
  ctx.fillRect(COURT.rightX - keyW, COURT.centerY - COURT.paintHalfH, keyW, COURT.paintHalfH * 2);

  // Center court circle
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.ellipse(COURT.midX, COURT.centerY, 58, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Center court emblem
  ctx.fillStyle = '#141933';
  ctx.font = '800 22px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOOPS', COURT.midX, COURT.centerY);

  // Court outer boundary
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(COURT.leftX, COURT.topY, cw, ch);

  // Half-court line
  ctx.beginPath();
  ctx.moveTo(COURT.midX, COURT.topY);
  ctx.lineTo(COURT.midX, COURT.bottomY);
  ctx.stroke();

  // Key borders
  ctx.strokeRect(COURT.leftX, COURT.centerY - COURT.paintHalfH, keyW, COURT.paintHalfH * 2);
  ctx.strokeRect(COURT.rightX - keyW, COURT.centerY - COURT.paintHalfH, keyW, COURT.paintHalfH * 2);

  // Free throw circles (2.5D ellipses)
  const ftLeftX = COURT.leftX + keyW;
  const ftRightX = COURT.rightX - keyW;
  ctx.beginPath();
  ctx.ellipse(ftLeftX, COURT.centerY, 44, 30, 0, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(ftRightX, COURT.centerY, 44, 30, 0, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.ellipse(ftLeftX, COURT.centerY, 44, 30, 0, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(ftRightX, COURT.centerY, 44, 30, 0, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();

  // 3-Point lines (matching isThreePointer geometry!)
  const rx = COURT.threePtRadius;
  const ry = COURT.threePtRadius / 1.45;
  const cornerDx = 135;
  const cornerDy = 88;

  // Left 3pt
  ctx.beginPath();
  ctx.moveTo(COURT.leftX, COURT.centerY - cornerDy);
  ctx.lineTo(COURT.hoopLeftX + cornerDx, COURT.centerY - cornerDy);
  ctx.ellipse(
    COURT.hoopLeftX,
    COURT.centerY,
    rx,
    ry,
    0,
    -Math.atan2(cornerDy * 1.45, cornerDx),
    Math.atan2(cornerDy * 1.45, cornerDx)
  );
  ctx.lineTo(COURT.leftX, COURT.centerY + cornerDy);
  ctx.stroke();

  // Right 3pt
  ctx.beginPath();
  ctx.moveTo(COURT.rightX, COURT.centerY - cornerDy);
  ctx.lineTo(COURT.hoopRightX - cornerDx, COURT.centerY - cornerDy);
  ctx.ellipse(
    COURT.hoopRightX,
    COURT.centerY,
    rx,
    ry,
    0,
    Math.PI - Math.atan2(cornerDy * 1.45, cornerDx),
    Math.PI + Math.atan2(cornerDy * 1.45, cornerDx)
  );
  ctx.lineTo(COURT.rightX, COURT.centerY + cornerDy);
  ctx.stroke();

  ctx.restore();
}

function drawHoop(ctx: CanvasRenderingContext2D, side: 'left' | 'right', state: GameState): void {
  const isLeft = side === 'left';
  const rimX = isLeft ? COURT.hoopLeftX : COURT.hoopRightX;
  const groundY = COURT.centerY;
  const rimY = groundY - COURT.rimZ;
  const postX = isLeft ? COURT.leftX - 24 : COURT.rightX + 24;
  const boardX = isLeft ? rimX - 22 : rimX + 22;

  const shake = isLeft ? state.rimShakeL : state.rimShakeR;
  const shakeY = shake > 0 ? Math.sin(shake * 55) * 5 : 0;
  const swish = isLeft ? state.netSwishL : state.netSwishR;

  ctx.save();
  // Stanchion base shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(postX, groundY, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vertical Pole + Boom Arm
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(postX, groundY);
  ctx.lineTo(postX, rimY - 22);
  ctx.lineTo(boardX, rimY - 22);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(postX, groundY);
  ctx.lineTo(postX, rimY - 22);
  ctx.lineTo(boardX, rimY - 22);
  ctx.stroke();

  // Backboard (angled 2.5D glass)
  const dir = isLeft ? 1 : -1;
  ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(boardX, rimY - 56);
  ctx.lineTo(boardX + dir * 8, rimY - 46);
  ctx.lineTo(boardX + dir * 8, rimY + 18);
  ctx.lineTo(boardX, rimY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red shooter's square
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(boardX + (isLeft ? 1 : -5), rimY - 28, 4, 24);

  // Net (swishes when scored!)
  const netTopY = rimY + shakeY;
  const netBotY = netTopY + 26;
  const sway = swish > 0 ? Math.sin(swish * 28) * 9 * (swish / 0.55) : 0;

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    const topX = rimX + i * 7;
    const botX = rimX + i * 4.5 + sway;
    ctx.beginPath();
    ctx.moveTo(topX, netTopY);
    ctx.lineTo(botX, netBotY);
    ctx.stroke();
  }
  // Cross net weave
  ctx.beginPath();
  ctx.moveTo(rimX - 12 + sway * 0.4, netTopY + 10);
  ctx.lineTo(rimX + 12 + sway * 0.4, netTopY + 10);
  ctx.moveTo(rimX - 9 + sway * 0.8, netTopY + 19);
  ctx.lineTo(rimX + 9 + sway * 0.8, netTopY + 19);
  ctx.stroke();

  // Rim
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(rimX, netTopY, COURT.rimRadius, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fb5607';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(rimX, netTopY, COURT.rimRadius, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, p: PlayerEntity, ball: BallEntity): void {
  const { char } = p;
  const hs = char.heightScale;
  const bs = char.bulkScale;
  const screenX = p.x;
  const groundY = p.y;
  const bodyY = groundY - p.z;

  ctx.save();

  // Floor shadow
  const shadowScale = Math.max(0.45, 1 - p.z / 260);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(screenX, groundY + 3, 21 * bs * shadowScale, 8.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Player selection indicator ring on floor
  const ringColor = p.id === 1 ? '#00e5ff' : '#fb5607';
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(screenX, groundY + 3, 24 * bs, 9.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Stamina arc if < 92%
  if (p.stamina < 92) {
    ctx.strokeStyle = p.stamina > 30 ? '#38e54d' : '#ff3b5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(
      screenX,
      groundY + 3,
      28 * bs,
      11.5,
      0,
      -Math.PI / 2,
      -Math.PI / 2 + (Math.PI * 2 * p.stamina) / 100
    );
    ctx.stroke();
  }

  // Fire streak aura
  if (p.fireStreak >= 2) {
    const pulse = 1 + Math.sin(performance.now() * 0.014) * 0.1;
    ctx.fillStyle = 'rgba(251, 86, 7, 0.24)';
    ctx.beginPath();
    ctx.ellipse(screenX, bodyY - 38 * hs, 28 * bs * pulse, 44 * hs * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Body transform for spin/cross/stumble
  ctx.translate(screenX, bodyY);

  if (p.stumbleTimer > 0) {
    ctx.rotate(Math.sin(p.stumbleTimer * 18) * 0.32);
  } else if (p.spinTimer > 0) {
    const spinScale = Math.cos(p.spinTimer * 22);
    ctx.scale(Math.abs(spinScale) < 0.25 ? 0.25 : spinScale, 1);
  } else if (p.crossTimer > 0) {
    ctx.rotate(p.facing * 0.14);
  } else if (p.dunkAnim) {
    ctx.rotate(p.facing * 0.22);
  }

  // Stride calculation
  const moving = Math.hypot(p.vx, p.vy) > 15 && p.z === 0;
  const stride = moving ? Math.sin(performance.now() * 0.018) * 9 : 0;

  // Legs & Shorts
  const legW = 9 * bs;
  const legH = 26 * hs;
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#090b12';

  // Back leg
  ctx.fillStyle = char.skin;
  ctx.fillRect(-10 * bs - stride * 0.4, -legH, legW, legH - 4);
  ctx.strokeRect(-10 * bs - stride * 0.4, -legH, legW, legH - 4);
  // Front leg
  ctx.fillRect(2 * bs + stride * 0.4, -legH, legW, legH - 4);
  ctx.strokeRect(2 * bs + stride * 0.4, -legH, legW, legH - 4);

  // Sneakers
  ctx.fillStyle = char.secondary;
  ctx.fillRect(-12 * bs - stride * 0.4, -6, 13 * bs, 7);
  ctx.strokeRect(-12 * bs - stride * 0.4, -6, 13 * bs, 7);
  ctx.fillRect(1 * bs + stride * 0.4, -6, 13 * bs, 7);
  ctx.strokeRect(1 * bs + stride * 0.4, -6, 13 * bs, 7);

  // Basketball Shorts
  ctx.fillStyle = char.primary;
  ctx.beginPath();
  ctx.roundRect(-14 * bs, -legH - 12 * hs, 28 * bs, 18 * hs, 5);
  ctx.fill();
  ctx.stroke();

  // Torso / Jersey
  const torsoBottom = -legH - 8 * hs;
  const torsoH = 34 * hs;
  const torsoTop = torsoBottom - torsoH;
  ctx.fillStyle = char.primary;
  ctx.beginPath();
  ctx.roundRect(-15 * bs, torsoTop, 30 * bs, torsoH, 8);
  ctx.fill();
  ctx.stroke();

  // Jersey side trim
  ctx.fillStyle = char.secondary;
  ctx.fillRect(-14 * bs, torsoTop + 6, 4 * bs, torsoH - 10);
  ctx.fillRect(10 * bs, torsoTop + 6, 4 * bs, torsoH - 10);

  // Jersey Number
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 3;
  ctx.font = `800 ${Math.round(15 * hs)}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText(char.jerseyNum, 0, torsoTop + torsoH * 0.54);
  ctx.fillText(char.jerseyNum, 0, torsoTop + torsoH * 0.54);

  // Arms
  const hasBall = ball.owner === p;
  const armRaised = p.chargingShot || p.dunkAnim || p.z > 15 || p.pumpFakeTimer > 0;
  const stealReach = p.stealAnim > 0 ? p.facing * 16 : 0;

  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 3;
  ctx.fillStyle = char.skin;

  // Back arm
  ctx.beginPath();
  ctx.roundRect(
    -19 * bs,
    armRaised ? torsoTop - 16 * hs : torsoTop + 4,
    7 * bs,
    22 * hs,
    4
  );
  ctx.fill();
  ctx.stroke();

  // Front arm (shooting / dribbling / stealing)
  ctx.save();
  ctx.translate(p.facing * (12 * bs) + stealReach * 0.4, torsoTop + 6);
  if (armRaised) ctx.rotate(p.facing * -2.35);
  else if (p.stealAnim > 0) ctx.rotate(p.facing * -1.3);
  else if (hasBall) ctx.rotate(p.facing * -0.45 + Math.sin(p.dribblePhase) * 0.25);
  ctx.beginPath();
  ctx.roundRect(-3.5 * bs, 0, 7 * bs, 22 * hs, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head
  const headR = 14.5 * Math.min(1.12, hs);
  const headY = torsoTop - headR + 2;
  ctx.fillStyle = char.skin;
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#090b12';
  ctx.stroke();

  // Character-specific Hair, Beard, Headband
  if (char.style === 'lebron') {
    // Hairline + headband + full beard
    ctx.fillStyle = char.hair;
    ctx.beginPath();
    ctx.arc(0, headY - 3, headR, Math.PI, 0);
    ctx.fill();
    // Gold headband
    ctx.fillStyle = char.secondary;
    ctx.fillRect(-headR, headY - 6, headR * 2, 5);
    ctx.strokeRect(-headR, headY - 6, headR * 2, 5);
    // Beard
    ctx.fillStyle = char.hair;
    ctx.beginPath();
    ctx.arc(0, headY + 2, headR - 1, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.fill();
  } else if (char.style === 'kyrie') {
    // Curly fade + goatee
    ctx.fillStyle = char.hair;
    ctx.beginPath();
    ctx.arc(0, headY - 5, headR + 1.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.facing * 2, headY + 8, 5, 0, Math.PI);
    ctx.fill();
  } else if (char.style === 'stephen') {
    // Short wavy hair + light beard
    ctx.fillStyle = char.hair;
    ctx.beginPath();
    ctx.arc(0, headY - 4, headR, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.facing * 1.5, headY + 7, 6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.fill();
  } else if (char.style === 'shaq') {
    // Bald shine + bold goatee
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-3, headY - 7, 4, 2.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = char.hair;
    ctx.beginPath();
    ctx.arc(p.facing * 2, headY + 7, 6.5, 0, Math.PI);
    ctx.fill();
  }

  // Cartoon Eyes
  const eyeX = p.facing * 5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(eyeX - 3, headY - 1, 3.2, 0, Math.PI * 2);
  ctx.arc(eyeX + 4, headY - 1, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.arc(eyeX - 2.2 + p.facing * 0.8, headY - 1, 1.6, 0, Math.PI * 2);
  ctx.arc(eyeX + 4.8 + p.facing * 0.8, headY - 1, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Stumble cartoon stars
  if (p.stumbleTimer > 0) {
    const st = performance.now() * 0.008;
    for (let i = 0; i < 3; i++) {
      const a = st + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 18;
      const sy = headY - headR - 10 + Math.sin(a) * 5;
      ctx.fillStyle = '#ffb703';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Shot Meter when charging
  if (p.chargingShot) {
    const meterX = p.facing * -28;
    const meterY = headY - 10;
    const meterH = 54;
    const fill = Math.min(1, p.shotCharge);

    ctx.fillStyle = '#090b12';
    ctx.beginPath();
    ctx.roundRect(meterX - 5, meterY - meterH / 2, 10, meterH, 5);
    ctx.fill();

    // Green release zone centered at 0.78
    const greenTop = meterY + meterH / 2 - 0.85 * meterH;
    const greenH = 0.14 * meterH;
    ctx.fillStyle = '#38e54d';
    ctx.fillRect(meterX - 3, greenTop, 6, greenH);

    // Current fill bar
    const fillH = fill * (meterH - 4);
    ctx.fillStyle = Math.abs(fill - 0.78) < 0.08 ? '#38e54d' : '#ffb703';
    ctx.fillRect(meterX - 3, meterY + meterH / 2 - 2 - fillH, 6, fillH);
  }

  // Shot release text tag
  if (p.shotReleaseShow > 0) {
    ctx.font = '800 14px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    const col = p.shotReleaseText === 'GREEN!' ? '#38e54d' : p.shotReleaseText === 'GOOD' ? '#4cc9f0' : '#ffb703';
    ctx.strokeStyle = '#090b12';
    ctx.lineWidth = 4;
    ctx.strokeText(p.shotReleaseText, 0, headY - headR - 14);
    ctx.fillStyle = col;
    ctx.fillText(p.shotReleaseText, 0, headY - headR - 14);
  }

  ctx.restore();
}

function drawBall(ctx: CanvasRenderingContext2D, ball: BallEntity): void {
  // Floor shadow
  const shScale = Math.max(0.35, 1 - ball.z / 300);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 3, 12 * shScale, 5.5 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shot trail
  if (ball.state === 'shot' && ball.trail.length > 1) {
    for (let i = 0; i < ball.trail.length; i++) {
      const pt = ball.trail[i];
      const alpha = ((i + 1) / ball.trail.length) * 0.32;
      ctx.fillStyle = `rgba(255, 183, 3, ${alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y - pt.z, 5 + (i / ball.trail.length) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Basketball sphere
  const bx = ball.x;
  const by = ball.y - ball.z;
  const r = 11.5;

  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(ball.spin);

  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Basketball highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.arc(-3.5, -3.5, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Seams
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r + 1, 0);
  ctx.lineTo(r - 1, 0);
  ctx.moveTo(0, -r + 1);
  ctx.lineTo(0, r - 1);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-r * 0.72, 0, r * 0.72, -0.8, 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.72, 0, r * 0.72, Math.PI - 0.8, Math.PI + 0.8);
  ctx.stroke();

  ctx.restore();
}

function drawParticlesAndPopups(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const pt of state.particles) {
    const alpha = Math.max(0, Math.min(1, pt.life * 2));
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y - pt.z, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const pop of state.popups) {
    const alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife + 0.2));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${Math.round(20 * pop.scale)}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#090b12';
    ctx.strokeText(pop.text, pop.x, pop.y - pop.z);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y - pop.z);
    ctx.restore();
  }
}
