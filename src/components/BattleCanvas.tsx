import { useEffect, useRef } from 'react';
import {
  ASSETS,
  ActiveAnimation,
  FighterId,
  MatchState,
  STAGES,
  StageId,
} from '../game/data';

interface BattleCanvasProps {
  match: MatchState;
  stageId: StageId;
  activeAnim: ActiveAnimation | null;
  reducedMotion: boolean;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  rot: number;
  rotSpeed: number;
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'heart' | 'star' | 'dot' | 'spark';
}

const INK = '#1f1826';

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fill: string,
  stroke = INK,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.65, -size * 0.35, -size * 1.15, size * 0.45, 0, size * 1.1);
  ctx.bezierCurveTo(size * 1.15, size * 0.45, size * 0.65, -size * 0.35, 0, size * 0.35);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, size * 0.14);
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.restore();
}

function drawStarBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  innerR: number,
  outerR: number,
  spikes: number,
  fill: string,
  stroke: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawFallbackStage(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#ffe8c7');
  sky.addColorStop(1, '#fff8f1');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft pastel awnings
  const awningY = h * 0.28;
  const stripeW = w / 10;
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f7c5cc' : '#c6d8f7';
    ctx.fillRect(i * stripeW, awningY, stripeW + 1, h * 0.1);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, awningY + h * 0.1);
  ctx.lineTo(w, awningY + h * 0.1);
  ctx.stroke();

  // Floor plane
  const floorY = h * 0.68;
  ctx.fillStyle = '#f2dec4';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = '#d3b695';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();
}

function drawMayaSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  pose: 'idle' | 'attack' | 'charm' | 'guard' | 'special' | 'hurt' | 'win' | 'lose',
  activeTurn: boolean,
  guarded: boolean,
  rattled: boolean,
) {
  ctx.save();
  ctx.translate(x, y);

  // Ground shadow & active indicator
  ctx.fillStyle = 'rgba(31,24,38,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 36 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (activeTurn) {
    ctx.strokeStyle = '#e14942';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const breathe = Math.sin(time * 4.2) * 2.8 * scale;
  const bounce = pose === 'win' ? -Math.abs(Math.sin(time * 7)) * 12 * scale : 0;
  const tilt =
    pose === 'attack' || pose === 'special'
      ? 0.14
      : pose === 'hurt'
        ? -0.2
        : pose === 'guard'
          ? -0.06
          : pose === 'lose'
            ? -0.26
            : 0;

  ctx.translate(0, bounce);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // High ponytail (behind body)
  const hairSwing = Math.sin(time * 5.2 + (pose === 'attack' ? 1.5 : 0)) * 5;
  ctx.save();
  ctx.translate(-14, -126 + breathe * 0.6);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-36 + hairSwing, -16, -42 + hairSwing * 1.4, 28);
  ctx.quadraticCurveTo(-30 + hairSwing, 38, -22 + hairSwing * 0.8, 12);
  ctx.quadraticCurveTo(-18, 22, -6, 10);
  ctx.closePath();
  ctx.fillStyle = '#3d2822';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();

  // Legs
  ctx.fillStyle = '#ffd5bf';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  // Back leg
  drawRoundedRect(ctx, -18, -44, 13, 36, 6);
  ctx.fill();
  ctx.stroke();
  // Front leg
  drawRoundedRect(ctx, 5, -44, 13, 36, 6);
  ctx.fill();
  ctx.stroke();

  // Red sneakers
  ctx.fillStyle = '#e14942';
  drawRoundedRect(ctx, -20, -14, 21, 13, 6);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 4, -14, 23, 13, 6);
  ctx.fill();
  ctx.stroke();

  // Sneaker sole
  ctx.fillStyle = '#fff8f1';
  ctx.fillRect(-17, -6, 16, 4);
  ctx.fillRect(7, -6, 18, 4);

  // Sporty white shorts
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, -22, -62, 44, 24, 7);
  ctx.fill();
  ctx.stroke();

  // Coral varsity bomber jacket torso
  ctx.fillStyle = '#e14942';
  drawRoundedRect(ctx, -26, -108 + breathe * 0.5, 52, 50, 14);
  ctx.fill();
  ctx.stroke();

  // White inner tee
  ctx.fillStyle = '#fff8f1';
  drawRoundedRect(ctx, -9, -106 + breathe * 0.5, 18, 45, 4);
  ctx.fill();
  ctx.stroke();

  // Varsity collar stripe
  ctx.fillStyle = '#1f1826';
  ctx.fillRect(-14, -108 + breathe * 0.5, 28, 6);

  // Front arm (animated by pose)
  ctx.save();
  ctx.translate(18, -96 + breathe * 0.5);
  let armAngle = 0.25;
  if (pose === 'attack') armAngle = -0.95;
  else if (pose === 'charm') armAngle = -0.6;
  else if (pose === 'guard') armAngle = -1.35;
  else if (pose === 'special') armAngle = -1.2;
  else if (pose === 'win') armAngle = -2.2;
  else if (pose === 'hurt') armAngle = 0.8;
  ctx.rotate(armAngle);
  ctx.fillStyle = '#fff8f1';
  drawRoundedRect(ctx, -6, -4, 34, 14, 7);
  ctx.fill();
  ctx.stroke();
  // Coral cuff
  ctx.fillStyle = '#e14942';
  ctx.fillRect(16, -4, 7, 14);
  // Hand
  ctx.fillStyle = '#ffd5bf';
  ctx.beginPath();
  ctx.arc(31, 3, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Coffee cup when charming
  if (pose === 'charm') {
    ctx.save();
    ctx.translate(32, -8);
    ctx.rotate(0.5);
    ctx.fillStyle = '#fff8f1';
    drawRoundedRect(ctx, -7, -14, 14, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b97b45';
    ctx.fillRect(-5, -8, 10, 8);
    ctx.fillStyle = '#28a99e';
    ctx.fillRect(-1, -22, 3, 10);
    ctx.restore();
  }
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(2, -130 + breathe * 0.7);
  ctx.fillStyle = '#ffd8c4';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bangs & hair cap
  ctx.fillStyle = '#3d2822';
  ctx.beginPath();
  ctx.arc(0, -6, 26, Math.PI * 0.96, Math.PI * 2.08);
  ctx.lineTo(22, -4);
  ctx.quadraticCurveTo(10, -14, 2, -6);
  ctx.quadraticCurveTo(-8, -16, -18, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hair tie
  ctx.fillStyle = '#e14942';
  ctx.beginPath();
  ctx.arc(-18, -10, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Blush
  ctx.fillStyle = 'rgba(225, 73, 66, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-8, 7, 5, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(14, 7, 5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & mouth
  ctx.fillStyle = INK;
  if (pose === 'hurt' || pose === 'lose') {
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(3, 4);
    ctx.moveTo(3, -2);
    ctx.lineTo(-4, 4);
    ctx.moveTo(11, -2);
    ctx.lineTo(18, 4);
    ctx.moveTo(18, -2);
    ctx.lineTo(11, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, 13, 4, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(-2, 1, 3.2, 4.2, 0, 0, Math.PI * 2);
    ctx.ellipse(12, 1, 3.2, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-1, -0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(13, -0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    // Brows
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7, -7);
    ctx.lineTo(2, -4);
    ctx.moveTo(17, -7);
    ctx.lineTo(9, -4);
    ctx.stroke();
    // Playful grin
    ctx.beginPath();
    if (pose === 'win' || pose === 'special') {
      ctx.fillStyle = '#ffffff';
      ctx.arc(5, 10, 6.5, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.arc(5, 9, 6, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Guard bubble
  if (guarded || pose === 'guard') {
    ctx.strokeStyle = '#e14942';
    ctx.fillStyle = 'rgba(225, 73, 66, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, -82, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rattled wobble stars
  if (rattled) {
    for (let i = 0; i < 3; i++) {
      const ang = time * 4 + (i * Math.PI * 2) / 3;
      drawStarBurst(ctx, Math.cos(ang) * 26, -166 + Math.sin(ang) * 7, 3, 7, 4, '#ffd24d', INK);
    }
  }

  ctx.restore();
}

function drawChloeSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  pose: 'idle' | 'attack' | 'charm' | 'guard' | 'special' | 'hurt' | 'win' | 'lose',
  activeTurn: boolean,
  guarded: boolean,
  dazed: boolean,
) {
  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(31,24,38,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 36 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (activeTurn) {
    ctx.strokeStyle = '#2858d6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const breathe = Math.sin(time * 3.8 + 1.4) * 2.5 * scale;
  const bounce = pose === 'win' ? -Math.abs(Math.sin(time * 6.6)) * 12 * scale : 0;
  const tilt =
    pose === 'attack' || pose === 'special'
      ? -0.14
      : pose === 'hurt'
        ? 0.2
        : pose === 'guard'
          ? 0.06
          : pose === 'lose'
            ? 0.26
            : 0;

  ctx.translate(0, bounce);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Back wavy bob hair
  ctx.fillStyle = '#6c3c24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -28, -148 + breathe * 0.7, 56, 46, 18);
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillStyle = '#ffd9c7';
  drawRoundedRect(ctx, -17, -44, 12, 34, 5);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 5, -44, 12, 34, 5);
  ctx.fill();
  ctx.stroke();

  // Chic brown ankle boots
  ctx.fillStyle = '#5c3a28';
  drawRoundedRect(ctx, -20, -18, 19, 18, 5);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 2, -18, 19, 18, 5);
  ctx.fill();
  ctx.stroke();

  // Pleated dark navy skirt
  ctx.fillStyle = '#24293d';
  ctx.beginPath();
  ctx.moveTo(-21, -66);
  ctx.lineTo(21, -66);
  ctx.lineTo(28, -38);
  ctx.lineTo(-28, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Royal cobalt blazer torso
  ctx.fillStyle = '#2858d6';
  drawRoundedRect(ctx, -24, -108 + breathe * 0.5, 48, 46, 12);
  ctx.fill();
  ctx.stroke();

  // Striped top inside
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, -8, -106 + breathe * 0.5, 16, 42, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1f1826';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-7, -96 + i * 8 + breathe * 0.5, 14, 2.5);
  }

  // Cream silk scarf fluttering
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(-6, -108 + breathe * 0.5);
  ctx.lineTo(10, -106 + breathe * 0.5);
  ctx.quadraticCurveTo(28 + Math.sin(time * 5) * 6, -90, 22 + Math.sin(time * 5) * 8, -76);
  ctx.lineTo(6, -90 + breathe * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front arm (pointing left toward Maya & Leo)
  ctx.save();
  ctx.translate(-16, -95 + breathe * 0.5);
  let armAngle = -0.25;
  if (pose === 'attack') armAngle = 0.9;
  else if (pose === 'charm') armAngle = 0.55;
  else if (pose === 'guard') armAngle = 1.3;
  else if (pose === 'special') armAngle = 1.15;
  else if (pose === 'win') armAngle = 2.15;
  else if (pose === 'hurt') armAngle = -0.75;
  ctx.rotate(armAngle);
  ctx.fillStyle = '#2858d6';
  drawRoundedRect(ctx, -28, -4, 34, 13, 6);
  ctx.fill();
  ctx.stroke();
  // Hand
  ctx.fillStyle = '#ffd9c7';
  ctx.beginPath();
  ctx.arc(-30, 3, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Designer handbag on quick/special OR rose on charm
  if (pose === 'attack' || pose === 'special') {
    ctx.save();
    ctx.translate(-38, 12);
    ctx.fillStyle = '#f2be42';
    drawRoundedRect(ctx, -14, -6, 28, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -6, 7, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  } else if (pose === 'charm') {
    ctx.save();
    ctx.translate(-34, -4);
    ctx.strokeStyle = '#2f8a4c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(-4, -10);
    ctx.stroke();
    drawHeart(ctx, -4, -18, 9, '#e14942', INK);
    ctx.restore();
  }
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(-2, -130 + breathe * 0.7);
  ctx.fillStyle = '#ffe0cf';
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bob front sweep
  ctx.fillStyle = '#6c3c24';
  ctx.beginPath();
  ctx.arc(0, -6, 26, Math.PI * 0.9, Math.PI * 2.08);
  ctx.lineTo(20, 4);
  ctx.quadraticCurveTo(10, -14, -4, -10);
  ctx.quadraticCurveTo(-18, -12, -24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold hairclip
  ctx.save();
  ctx.translate(15, -14);
  ctx.rotate(0.45);
  ctx.fillStyle = '#f5c242';
  drawRoundedRect(ctx, -6, -3, 12, 6, 3);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Blush
  ctx.fillStyle = 'rgba(225, 73, 100, 0.24)';
  ctx.beginPath();
  ctx.ellipse(-13, 7, 5, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(9, 7, 5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & sassy smirk
  ctx.fillStyle = INK;
  if (pose === 'hurt' || pose === 'lose') {
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-9, 4);
    ctx.moveTo(-9, -2);
    ctx.lineTo(-16, 4);
    ctx.moveTo(-1, -2);
    ctx.lineTo(6, 4);
    ctx.moveTo(6, -2);
    ctx.lineTo(-1, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-5, 13, 4, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1f44a8';
    ctx.beginPath();
    ctx.ellipse(-11, 1, 3.3, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(3, 1, 3.3, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-10, -0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(4, -0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-16, -5);
    ctx.lineTo(-7, -7);
    ctx.moveTo(7, -5);
    ctx.lineTo(-1, -7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-4, 9, 5.5, 0.3, Math.PI - 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // Guard shield
  if (guarded || pose === 'guard') {
    ctx.strokeStyle = '#2858d6';
    ctx.fillStyle = 'rgba(40, 88, 214, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-2, -82, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Dazed stars
  if (dazed) {
    for (let i = 0; i < 3; i++) {
      const ang = time * 4 + (i * Math.PI * 2) / 3;
      drawStarBurst(ctx, Math.cos(ang) * 26, -166 + Math.sin(ang) * 7, 3, 7, 4, '#ffd24d', INK);
    }
  }

  ctx.restore();
}

function drawLeoSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  mood: MatchState['leoMood'],
  sway: number,
) {
  ctx.save();
  ctx.translate(x, y);

  // Soft shadow
  ctx.fillStyle = 'rgba(31,24,38,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 32 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const shiver = mood === 'nervous' || mood === 'stunned' ? Math.sin(time * 24) * 1.4 : 0;
  const lean = (sway / 100) * 0.12;
  const breathe = Math.sin(time * 3.5 + 0.6) * 2 * scale;

  ctx.translate(shiver, 0);
  ctx.rotate(lean);
  ctx.scale(scale * 0.94, scale * 0.94);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  // Jeans
  ctx.fillStyle = '#3f4c63';
  drawRoundedRect(ctx, -18, -50, 15, 42, 6);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 3, -50, 15, 42, 6);
  ctx.fill();
  ctx.stroke();

  // Shoes
  ctx.fillStyle = '#5c4132';
  drawRoundedRect(ctx, -20, -12, 19, 11, 5);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 1, -12, 19, 11, 5);
  ctx.fill();
  ctx.stroke();

  // Cozy beige knit sweater
  ctx.fillStyle = '#e5c89e';
  drawRoundedRect(ctx, -25, -104 + breathe * 0.4, 50, 58, 14);
  ctx.fill();
  ctx.stroke();

  // White collar peeking
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-10, -104 + breathe * 0.4);
  ctx.lineTo(0, -94 + breathe * 0.4);
  ctx.lineTo(10, -104 + breathe * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arms holding iced coffee in front of chest
  ctx.fillStyle = '#e5c89e';
  drawRoundedRect(ctx, -28, -94 + breathe * 0.4, 16, 28, 7);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 12, -94 + breathe * 0.4, 16, 28, 7);
  ctx.fill();
  ctx.stroke();

  // Iced coffee cup
  ctx.save();
  ctx.translate(0, -76 + breathe * 0.4);
  ctx.fillStyle = '#fff8f1';
  drawRoundedRect(ctx, -9, -12, 18, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#99603a';
  ctx.fillRect(-7, -3, 14, 11);
  ctx.fillStyle = '#27a39b';
  ctx.fillRect(1, -21, 3, 11);
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(0, -127 + breathe * 0.6);
  ctx.fillStyle = '#ffdcc7';
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Messy brown hair
  ctx.fillStyle = '#4e3123';
  ctx.beginPath();
  ctx.arc(0, -6, 26, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(24, -10);
  ctx.lineTo(14, -4);
  ctx.lineTo(4, -13);
  ctx.lineTo(-4, -3);
  ctx.lineTo(-14, -12);
  ctx.lineTo(-24, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Blush stripes
  ctx.fillStyle = 'rgba(225, 73, 66, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-11, 7, 6.5, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(11, 7, 6.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mood expressions
  if (mood === 'stunned' || mood === 'maya' || mood === 'chloe') {
    const heartColor = mood === 'maya' ? '#e14942' : mood === 'chloe' ? '#2858d6' : '#e85d75';
    drawHeart(ctx, -9, -3, 5.5, heartColor, INK);
    drawHeart(ctx, 9, -3, 5.5, heartColor, INK);
    ctx.beginPath();
    ctx.arc(0, 12, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9898';
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-8, 1, 3.5, 0, Math.PI * 2);
    ctx.arc(8, 1, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    // Worried mouth
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.quadraticCurveTo(0, 8, 6, 12);
    ctx.stroke();
    // Comic sweat drop
    ctx.fillStyle = '#73c8ff';
    ctx.beginPath();
    ctx.moveTo(20, -14);
    ctx.quadraticCurveTo(25, -4, 20, -2);
    ctx.quadraticCurveTo(15, -4, 20, -14);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

export function BattleCanvas({
  match,
  stageId,
  activeAnim,
  reducedMotion,
}: BattleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageImgRef = useRef<HTMLImageElement | null>(null);
  const stageLoadedRef = useRef(false);
  const petalsRef = useRef<Petal[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const leoXRef = useRef(0.5);
  const lastSpawnedAnimRef = useRef<number | null>(null);

  const matchRef = useRef(match);
  const animRef = useRef(activeAnim);
  const stageIdRef = useRef(stageId);

  matchRef.current = match;
  animRef.current = activeAnim;
  stageIdRef.current = stageId;

  // Load stage artwork once
  useEffect(() => {
    const img = new Image();
    img.src = ASSETS.stageCafe;
    img.onload = () => {
      stageImgRef.current = img;
      stageLoadedRef.current = true;
    };
  }, []);

  // Seed drifting petals once
  useEffect(() => {
    const list: Petal[] = [];
    for (let i = 0; i < 18; i++) {
      list.push({
        x: Math.random(),
        y: Math.random(),
        size: 4 + Math.random() * 5,
        speedX: -0.02 - Math.random() * 0.025,
        speedY: 0.03 + Math.random() * 0.035,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.5,
        alpha: 0.45 + Math.random() * 0.4,
      });
    }
    petalsRef.current = list;
  }, []);

  // Spawn celebration/impact particles on new animations
  useEffect(() => {
    if (!activeAnim || activeAnim.id === lastSpawnedAnimRef.current) return;
    lastSpawnedAnimRef.current = activeAnim.id;
    const isMaya = activeAnim.actor === 'maya';
    const targetX = activeAnim.target === 'maya' ? 0.23 : 0.77;
    const burstCount = activeAnim.category === 'special' ? 28 : 14;
    const colors = isMaya
      ? ['#e14942', '#ff8c66', '#ffd24d']
      : ['#2858d6', '#74a2ff', '#ffd24d'];

    for (let i = 0; i < burstCount; i++) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * (activeAnim.category === 'special' ? 220 : 120);
      particlesRef.current.push({
        x: activeAnim.category === 'guard' ? (isMaya ? 0.23 : 0.77) : targetX,
        y: 0.54,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 6 + Math.random() * 7,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        kind: activeAnim.category === 'charm' ? 'heart' : i % 2 === 0 ? 'star' : 'dot',
      });
    }
  }, [activeAnim]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w < 10 || h < 10) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const t = now / 1000;
      const m = matchRef.current;
      const anim = animRef.current;
      const stage = STAGES.find((s) => s.id === stageIdRef.current) ?? STAGES[0];

      // Compute animation progress
      let p = 0;
      let animActive = false;
      if (anim) {
        p = (now - anim.startedAt) / anim.duration;
        if (p >= 0 && p <= 1) {
          animActive = true;
        }
      }

      // Camera shake on impact
      let shakeX = 0;
      let shakeY = 0;
      if (animActive && !reducedMotion && p > 0.25 && p < 0.65 && anim && anim.damage > 0) {
        const mag = anim.category === 'special' ? 9 : anim.blocked ? 3 : 5;
        shakeX = (Math.random() - 0.5) * mag * 2;
        shakeY = (Math.random() - 0.5) * mag * 1.4;
      }

      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.translate(shakeX, shakeY);

      // Draw stage background
      if (stageLoadedRef.current && stageImgRef.current) {
        const img = stageImgRef.current;
        const imgRatio = img.width / img.height;
        const canvasRatio = w / h;
        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;
        if (canvasRatio > imgRatio) {
          dw = w;
          dh = w / imgRatio;
          dy = (h - dh) * 0.68;
        } else {
          dh = h;
          dw = h * imgRatio;
          dx = (w - dw) * 0.5;
        }
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        drawFallbackStage(ctx, w, h);
      }

      // Stage mood tint
      ctx.fillStyle = stage.tint;
      ctx.fillRect(0, 0, w, h);

      // Special dramatic backdrop flash
      if (animActive && anim?.category === 'special') {
        const flashAlpha = Math.sin(p * Math.PI) * 0.52;
        ctx.fillStyle =
          anim.actor === 'maya'
            ? `rgba(225, 73, 66, ${flashAlpha})`
            : `rgba(40, 88, 214, ${flashAlpha})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Drifting ambient petals
      for (const petal of petalsRef.current) {
        if (!reducedMotion) {
          petal.x += petal.speedX * dt;
          petal.y += petal.speedY * dt;
          petal.rot += petal.rotSpeed * dt;
          if (petal.y > 1.05) {
            petal.y = -0.05;
            petal.x = 0.2 + Math.random() * 0.95;
          }
          if (petal.x < -0.05) petal.x = 1.05;
        }
        ctx.save();
        ctx.translate(petal.x * w, petal.y * h);
        ctx.rotate(petal.rot);
        ctx.globalAlpha = petal.alpha;
        ctx.fillStyle = stage.petalColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floor Y & responsive character scale
      const floorY = h * 0.88;
      const scale = Math.max(0.62, Math.min(1.18, h / 320, w / 520));

      // Compute Leo position easing smoothly with sway
      const desiredLeoX = 0.5 + (m.sway / 100) * 0.14;
      leoXRef.current += (desiredLeoX - leoXRef.current) * Math.min(1, dt * 6);

      // Compute fighter X positions and poses
      let mayaX = w * 0.21;
      let chloeX = w * 0.79;
      let mayaPose: Parameters<typeof drawMayaSprite>[5] = 'idle';
      let chloePose: Parameters<typeof drawChloeSprite>[5] = 'idle';

      if (m.winner) {
        if (m.winner === 'maya') {
          mayaPose = 'win';
          chloePose = 'lose';
          mayaX = w * 0.36;
        } else {
          chloePose = 'win';
          mayaPose = 'lose';
          chloeX = w * 0.64;
        }
      } else if (animActive && anim) {
        const lunge = Math.sin(p * Math.PI);
        if (anim.actor === 'maya') {
          if (anim.category === 'quick' || anim.category === 'special') {
            mayaX += lunge * w * (anim.category === 'special' ? 0.32 : 0.24);
            mayaPose = anim.category === 'special' ? 'special' : 'attack';
            if (p > 0.32 && p < 0.78) chloePose = 'hurt';
          } else if (anim.category === 'charm') {
            mayaPose = 'charm';
            if (p > 0.45 && p < 0.8) chloePose = 'hurt';
          } else if (anim.category === 'guard') {
            mayaPose = 'guard';
          }
        } else {
          if (anim.category === 'quick' || anim.category === 'special') {
            chloeX -= lunge * w * (anim.category === 'special' ? 0.32 : 0.24);
            chloePose = anim.category === 'special' ? 'special' : 'attack';
            if (p > 0.32 && p < 0.78) mayaPose = 'hurt';
          } else if (anim.category === 'charm') {
            chloePose = 'charm';
            if (p > 0.45 && p < 0.8) mayaPose = 'hurt';
          } else if (anim.category === 'guard') {
            chloePose = 'guard';
          }
        }
      }

      // Subtle floor center line / sway track
      const trackY = floorY + 6;
      const trackW = Math.min(w * 0.56, 360);
      const trackLeft = (w - trackW) / 2;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 248, 241, 0.82)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, trackLeft, trackY - 3, trackW, 6, 3);
      ctx.fill();
      ctx.stroke();
      const knobX = trackLeft + ((m.sway + 100) / 200) * trackW;
      drawHeart(ctx, knobX, trackY - 7, 6.5, m.sway < 0 ? '#e14942' : m.sway > 0 ? '#2858d6' : '#d98c1c', INK);
      ctx.restore();

      // Draw Leo in center
      drawLeoSprite(
        ctx,
        w * leoXRef.current,
        floorY - 6,
        scale,
        t,
        m.leoMood,
        m.sway,
      );

      // Draw Leo comic reaction line above his head (keep crisp and unobstructed)
      const bubbleX = Math.max(104, Math.min(w - 104, w * leoXRef.current));
      const bubbleY = floorY - 178 * scale;
      if (bubbleY > 28 && m.leoLine) {
        ctx.save();
        ctx.font = `600 ${Math.max(11, Math.min(13, w * 0.022))}px "Plus Jakarta Sans", sans-serif`;
        const text = m.leoLine;
        const padX = 12;
        const textW = Math.min(w * 0.56, ctx.measureText(text).width);
        const bw = textW + padX * 2;
        const bh = 28;
        const bx = Math.max(8, Math.min(w - bw - 8, bubbleX - bw / 2));
        const by = Math.max(10, bubbleY - bh);

        ctx.fillStyle = '#fffdf9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, bx, by, bw, bh, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5, bw - 16);
        ctx.restore();
      }

      // Draw Maya and Chloe
      drawMayaSprite(
        ctx,
        mayaX,
        floorY,
        scale,
        t,
        mayaPose,
        !m.winner && m.activeFighter === 'maya',
        Boolean(m.fighters.maya.statuses.guarding),
        Boolean(m.fighters.maya.statuses.rattled),
      );

      drawChloeSprite(
        ctx,
        chloeX,
        floorY,
        scale,
        t,
        chloePose,
        !m.winner && m.activeFighter === 'chloe',
        Boolean(m.fighters.chloe.statuses.guarding),
        Boolean(m.fighters.chloe.statuses.dazed),
      );

      // Projectile arc for Charm moves
      if (animActive && anim?.category === 'charm') {
        const fromX = anim.actor === 'maya' ? w * 0.25 : w * 0.75;
        const toX = w * leoXRef.current;
        const px = fromX + (toX - fromX) * Math.min(1, p * 1.4);
        const py = floorY - 108 * scale - Math.sin(Math.min(1, p * 1.4) * Math.PI) * 52;
        drawHeart(
          ctx,
          px,
          py,
          12 * scale,
          anim.actor === 'maya' ? '#e14942' : '#2858d6',
          INK,
        );
      }

      // Update & draw particles
      particlesRef.current = particlesRef.current.filter((pt) => {
        pt.life += dt;
        if (pt.life >= pt.maxLife) return false;
        pt.x += (pt.vx * dt) / w;
        pt.y += (pt.vy * dt) / h;
        pt.vy += 260 * dt;
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        if (pt.kind === 'heart') {
          drawHeart(ctx, pt.x * w, pt.y * h, pt.size * 0.9, pt.color, INK);
        } else if (pt.kind === 'star') {
          drawStarBurst(ctx, pt.x * w, pt.y * h, pt.size * 0.45, pt.size, 4, pt.color, INK);
        } else {
          ctx.fillStyle = pt.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(pt.x * w, pt.y * h, pt.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        return true;
      });

      // Comic impact word & floating damage number
      if (animActive && anim && p > 0.18) {
        const pop = Math.min(1, (p - 0.18) * 5);
        const fade = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
        const impactX =
          anim.category === 'guard'
            ? anim.actor === 'maya'
              ? w * 0.23
              : w * 0.77
            : anim.target === 'maya'
              ? w * 0.28
              : w * 0.72;
        const impactY = floorY - 120 * scale - p * 22;

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(impactX, impactY);
        ctx.scale(0.65 + pop * 0.35, 0.65 + pop * 0.35);

        const burstFill =
          anim.blocked
            ? '#ffe082'
            : anim.category === 'special'
              ? '#ffd24d'
              : anim.actor === 'maya'
                ? '#ff6f61'
                : '#5c8cff';

        drawStarBurst(ctx, 0, 0, 26 * scale, 48 * scale, 9, burstFill, INK);
        ctx.font = `800 ${Math.round(18 * scale)}px "Bricolage Grotesque", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText(anim.comicWord, 0, 1);
        ctx.fillText(anim.comicWord, 0, 1);

        if (anim.damage > 0) {
          ctx.font = `800 ${Math.round(16 * scale)}px "Bricolage Grotesque", sans-serif`;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.5;
          ctx.fillStyle = '#fff8f1';
          const dmgText = `-${anim.damage}`;
          ctx.strokeText(dmgText, 0, 34 * scale);
          ctx.fillText(dmgText, 0, 34 * scale);
        }
        ctx.restore();
      }

      // Floating heal number over actor
      if (animActive && anim && anim.heal > 0 && p > 0.2) {
        const actorX = anim.actor === 'maya' ? w * 0.21 : w * 0.79;
        const healY = floorY - 155 * scale - p * 26;
        const alpha = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.3) : 1;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `800 ${Math.round(16 * scale)}px "Bricolage Grotesque", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.fillStyle = '#4ad68d';
        const txt = `+${anim.heal}`;
        ctx.strokeText(txt, actorX, healY);
        ctx.fillText(txt, actorX, healY);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-full w-full"
      aria-label="Heartbreak Brawl battle arena showing Niharika, Narendra, and Vennela"
    />
  );
}
