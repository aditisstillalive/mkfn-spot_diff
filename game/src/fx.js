// Short-lived feedback in view space: ink splashes and sparks on a find, the red cross and shake
// on a miss, floating score and time text, and a panel flash.

import { INK } from './art/ink.js';

export function createFx() {
  return { items: [], shake: 0, flash: 0, flashColour: '#ffffff' };
}

export function burst(fx, x, y, colour, count = 18) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const v = 120 + Math.random() * 160;
    fx.items.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6 + Math.random() * 0.3, age: 0, colour, r: 2 + Math.random() * 3 });
  }
}

export function floatText(fx, x, y, text, colour, size = 24) {
  fx.items.push({ kind: 'text', x: Math.max(80, Math.min(1200, x)), y, text, colour, size, life: 1.2, age: 0 });
}

export function cross(fx, x, y) {
  fx.items.push({ kind: 'cross', x, y, life: 0.7, age: 0 });
  fx.shake = 0.3;
}

export function flash(fx, colour) {
  fx.flash = 1;
  fx.flashColour = colour;
}

export function stepFx(fx, dt) {
  for (const it of fx.items) {
    it.age += dt;
    if (it.kind === 'spark') { it.x += it.vx * dt; it.y += it.vy * dt; it.vy += 260 * dt; it.vx *= 0.96; }
    if (it.kind === 'text') it.y -= 40 * dt;
  }
  fx.items = fx.items.filter((it) => it.age < it.life);
  fx.shake = Math.max(0, fx.shake - dt);
  fx.flash = Math.max(0, fx.flash - dt * 3);
}

export function drawFx(ctx, fx) {
  for (const it of fx.items) {
    const k = it.age / it.life;
    ctx.save();
    ctx.globalAlpha = 1 - k;
    if (it.kind === 'spark') {
      ctx.fillStyle = it.colour;
      ctx.beginPath(); ctx.arc(it.x, it.y, it.r * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill();
    } else if (it.kind === 'text') {
      ctx.font = `bold ${it.size}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.strokeText(it.text, it.x, it.y);
      ctx.fillStyle = it.colour;
      ctx.fillText(it.text, it.x, it.y);
    } else if (it.kind === 'cross') {
      const s = 14 + 6 * Math.sin(Math.min(1, k * 4) * Math.PI);
      ctx.translate(it.x, it.y);
      ctx.lineCap = 'round';
      for (const [w, c] of [[9, INK], [5, '#e0413a']]) {
        ctx.strokeStyle = c; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.stroke();
      }
    }
    ctx.restore();
  }
}
