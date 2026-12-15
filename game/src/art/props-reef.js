// Coral Hollow props: striped fish, branching coral, shells, starfish, jellyfish, a treasure
// chest, a little submarine, kelp, bubbles and crabs.

import { INK, circle, ellipse, fillInk, fillFlat, glow, line, path, poly, rect, rounded, shade } from './ink.js';

const FISH = ['#f0862c', '#f6c445', '#3fb8d8', '#e8505b', '#9b6fd6', '#7fd36a'];
const CORAL = ['#ff7a6b', '#ff9fc2', '#f6c445', '#9b6fd6', '#ffb36b'];

export const REEF_PROPS = {
  fish: {
    layer: 3,
    box: [-24, -14, 48, 28],
    palette: { c: FISH, c2: ['#f7f1e3', '#2b2b33', '#3a86c8'] },
    edits: [
      { k: 'colour', key: 'c', at: [-24, -14, 48, 28] },
      { k: 'count', key: 'n', at: [-10, -12, 20, 24], min: 1, max: 3 },
      { k: 'shape', key: 'v', at: [12, -14, 14, 28], n: 2 },
    ],
    generic: ['missing', 'moved', 'flip'],
    defaults: (r) => ({ c: r.pick(FISH), c2: '#f7f1e3', n: r.int(1, 2), v: r.int(0, 1) }),
    draw(ctx, p) {
      if (p.v === 0) poly(ctx, [12, 0, 24, -12, 22, 0, 24, 12]); else poly(ctx, [12, 0, 24, -10, 24, 10]);
      fillInk(ctx, shade(p.c, -0.1), 1.5);
      poly(ctx, [-4, -10, 4, -15, 8, -8]); fillInk(ctx, shade(p.c, -0.1), 1.3);
      ellipse(ctx, -2, 0, 16, 10); fillInk(ctx, p.c);
      ctx.save(); ellipse(ctx, -2, 0, 16, 10); ctx.clip();
      for (let i = 0; i < p.n; i += 1) { rect(ctx, -6 + i * 7, -12, 3.5, 24); fillFlat(ctx, p.c2); }
      ctx.restore();
      ellipse(ctx, -2, 0, 16, 10); line(ctx, INK, 1.8);
      circle(ctx, -11, -2, 3); fillInk(ctx, '#ffffff', 1); circle(ctx, -11.5, -2, 1.4); fillFlat(ctx, INK);
    },
  },
  coral: {
    layer: 2,
    box: [-30, -70, 60, 70],
    palette: { c: CORAL },
    edits: [
      { k: 'colour', key: 'c', at: [-30, -70, 60, 70] },
      { k: 'shape', key: 'v', at: [-30, -70, 60, 70], n: 3 },
    ],
    generic: ['missing', 'size'],
    defaults: (r) => ({ c: r.pick(CORAL), v: r.int(0, 2) }),
    draw(ctx, p) {
      if (p.v === 0) {
        const branches = [[0, 0, 0, -40], [0, -20, -18, -50], [0, -26, 20, -58], [-18, -50, -24, -66], [20, -58, 14, -70], [0, -40, 6, -62]];
        for (const b of branches) { path(ctx, b); line(ctx, INK, 9); }
        for (const b of branches) { path(ctx, b); line(ctx, p.c, 6); }
      } else if (p.v === 1) {
        for (const [x, h] of [[-18, 34], [-6, 56], [6, 46], [18, 30]]) { rounded(ctx, x - 5, -h, 10, h, 5); fillInk(ctx, p.c, 1.6); ellipse(ctx, x, -h + 4, 3, 2); fillFlat(ctx, shade(p.c, -0.3)); }
      } else {
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-30, -40, -12, -50); ctx.quadraticCurveTo(0, -66, 14, -52); ctx.quadraticCurveTo(30, -40, 26, 0); ctx.closePath(); fillInk(ctx, p.c);
        for (let i = -18; i <= 18; i += 9) { path(ctx, [i, -4, i * 1.2, -44 + Math.abs(i)]); line(ctx, shade(p.c, -0.25), 1.6); }
      }
    },
  },
  shell: {
    layer: 3,
    box: [-14, -18, 28, 18],
    palette: { c: ['#f7d8c0', '#ffb36b', '#f2f0e6', '#ff9fc2'] },
    edits: [{ k: 'shape', key: 'v', at: [-14, -18, 28, 18], n: 2 }, { k: 'colour', key: 'c', at: [-14, -18, 28, 18] }],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#f7d8c0', '#ffb36b', '#f2f0e6']), v: r.int(0, 1) }),
    draw(ctx, p) {
      if (p.v === 0) {
        ctx.beginPath(); ctx.moveTo(-13, 0); ctx.arc(0, 0, 13, Math.PI, 0); ctx.closePath(); fillInk(ctx, p.c);
        for (let a = 0.3; a < Math.PI; a += 0.45) { path(ctx, [0, 0, -Math.cos(a) * 12, -Math.sin(a) * 12]); line(ctx, shade(p.c, -0.3), 1.2); }
      } else {
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-10, -16, 8, -16); ctx.quadraticCurveTo(14, -8, 12, 0); ctx.closePath(); fillInk(ctx, p.c);
        ctx.beginPath(); for (let t = 0; t < 8; t += 0.4) { const r = 7 - t * 0.8; ctx.lineTo(2 + Math.cos(t) * r, -8 + Math.sin(t) * r); } line(ctx, shade(p.c, -0.35), 1.3);
      }
    },
  },
  starfish: {
    layer: 3,
    box: [-15, -26, 30, 28],
    palette: { c: ['#ff7a3b', '#e8505b', '#f6c445', '#9b6fd6'] },
    edits: [{ k: 'colour', key: 'c', at: [-15, -26, 30, 28] }, { k: 'count', key: 'n', at: [-15, -26, 30, 28], min: 5, max: 6 }],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#ff7a3b', '#e8505b', '#f6c445']), n: 5 }),
    draw(ctx, p) {
      const pts = [];
      for (let i = 0; i < p.n * 2; i += 1) { const a = -Math.PI / 2 + (i * Math.PI) / p.n; const r = i % 2 ? 5 : 13; pts.push(Math.cos(a) * r, -12 + Math.sin(a) * r); }
      poly(ctx, pts); fillInk(ctx, p.c, 1.6);
      for (let i = 0; i < p.n; i += 1) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / p.n; circle(ctx, Math.cos(a) * 7, -12 + Math.sin(a) * 7, 1.2); fillFlat(ctx, shade(p.c, 0.5)); }
    },
  },
  jelly: {
    layer: 4,
    box: [-18, -20, 36, 56],
    palette: { c: ['#ff9fc2', '#b49bff', '#7fe0e8', '#ffd36b'] },
    edits: [{ k: 'colour', key: 'c', at: [-18, -20, 36, 22] }, { k: 'count', key: 'n', at: [-16, 0, 32, 36], min: 3, max: 5 }],
    generic: ['missing', 'moved', 'size'],
    defaults: (r) => ({ c: r.pick(['#ff9fc2', '#b49bff', '#7fe0e8']), n: r.int(3, 4) }),
    draw(ctx, p) {
      glow(ctx, 0, -6, 30, p.c, 0.35);
      const step = 24 / (p.n - 1);
      for (let i = 0; i < p.n; i += 1) { const x = -12 + step * i; ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x + 6, 10, x - 6, 22, x + 2, 34); line(ctx, INK, 3.4); line(ctx, p.c, 1.8); }
      ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-18, -20, 0, -20); ctx.quadraticCurveTo(18, -20, 17, 0); ctx.closePath(); fillInk(ctx, p.c);
      ellipse(ctx, -6, -11, 4, 3); fillFlat(ctx, shade(p.c, 0.5));
    },
  },
  chest: {
    layer: 3,
    box: [-28, -40, 56, 40],
    palette: { c: ['#8a5a34', '#6b4128', '#a9733f'] },
    edits: [{ k: 'shape', key: 'v', at: [-28, -40, 56, 24], n: 2 }, { k: 'colour', key: 'c', at: [-24, -22, 48, 22] }],
    generic: ['missing', 'flip'],
    canFlip: (p) => p.v === 1,
    defaults: (r) => ({ c: r.pick(['#8a5a34', '#6b4128']), v: r.int(0, 1) }),
    draw(ctx, p) {
      if (p.v === 1) { glow(ctx, 0, -24, 34, '#ffd36b', 0.6); poly(ctx, [-24, -22, -30, -40, 20, -46, 24, -22]); fillInk(ctx, shade(p.c, 0.1)); for (let x = -16; x <= 16; x += 8) { circle(ctx, x, -24, 4); fillInk(ctx, '#f6c445', 1); } }
      rect(ctx, -24, -22, 48, 22); fillInk(ctx, p.c);
      if (p.v === 0) { ctx.beginPath(); ctx.moveTo(-24, -22); ctx.quadraticCurveTo(0, -40, 24, -22); ctx.closePath(); fillInk(ctx, shade(p.c, 0.1)); }
      for (const x of [-18, 18]) { rect(ctx, x - 2.5, -22, 5, 22); fillInk(ctx, '#e6b13c', 1.2); }
      rect(ctx, -4, -16, 8, 8); fillInk(ctx, '#e6b13c', 1.2);
    },
  },
  sub: {
    layer: 3,
    box: [-44, -40, 88, 40],
    palette: { c: ['#f6c445', '#e8505b', '#3fb8d8', '#7fd36a'] },
    edits: [
      { k: 'colour', key: 'c', at: [-44, -30, 88, 30] },
      { k: 'count', key: 'n', at: [-24, -24, 48, 16], min: 2, max: 3 },
      { k: 'shape', key: 'v', at: [-12, -42, 24, 16], n: 2 },
    ],
    generic: ['flip', 'moved'],
    defaults: (r) => ({ c: r.pick(['#f6c445', '#e8505b']), n: r.int(2, 3), v: r.int(0, 1) }),
    draw(ctx, p) {
      poly(ctx, [36, -14, 46, -22, 46, -6]); fillInk(ctx, shade(p.c, -0.15), 1.5);
      if (p.v === 0) { rect(ctx, -8, -38, 16, 12); fillInk(ctx, p.c, 1.6); path(ctx, [4, -38, 4, -46, 10, -46]); line(ctx, INK, 2.2); }
      else { ctx.beginPath(); ctx.arc(0, -28, 10, Math.PI, 0); ctx.closePath(); fillInk(ctx, p.c, 1.6); }
      ellipse(ctx, 0, -14, 40, 15); fillInk(ctx, p.c);
      const step = 40 / p.n;
      for (let i = 0; i < p.n; i += 1) { circle(ctx, -20 + step * (i + 0.5), -15, 5); fillInk(ctx, '#bfe8ff', 1.5); }
      glow(ctx, -42, -12, 30, '#fff3b0', 0.5);
    },
  },
  kelp: {
    layer: 1,
    box: [-14, -120, 28, 120],
    palette: { c: ['#3f8a45', '#5fa84c', '#2f6b4f', '#8aa83a'] },
    edits: [{ k: 'colour', key: 'c', at: [-14, -120, 28, 120] }],
    generic: ['missing', 'size'],
    defaults: (r) => ({ c: r.pick(['#3f8a45', '#5fa84c', '#2f6b4f']) }),
    draw(ctx, p) {
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let y = 0; y >= -116; y -= 8) ctx.lineTo(Math.sin(y / 14) * 6, y);
      line(ctx, INK, 9); line(ctx, p.c, 6);
      for (let y = -20; y > -110; y -= 22) { ellipse(ctx, Math.sin(y / 14) * 6 + 7, y, 8, 3.5, -0.5); fillInk(ctx, p.c, 1.2); }
    },
  },
  bubbles: {
    layer: 4,
    box: [-10, -40, 20, 40],
    edits: [{ k: 'count', key: 'n', at: [-10, -40, 20, 40], min: 2, max: 4 }],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ n: r.int(3, 4) }),
    draw(ctx, p) {
      for (let i = 0; i < p.n; i += 1) { circle(ctx, Math.sin(i * 2) * 4, -6 - i * 10, 3 + i * 1.2); ctx.fillStyle = 'rgba(220,245,255,0.35)'; ctx.fill(); line(ctx, '#e8fbff', 1.6); }
    },
  },
  crab: {
    layer: 3,
    box: [-20, -22, 40, 22],
    palette: { c: ['#e8505b', '#f0862c', '#9b6fd6'] },
    edits: [{ k: 'colour', key: 'c', at: [-20, -22, 40, 22] }],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#e8505b', '#f0862c']) }),
    draw(ctx, p) {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i += 1) { path(ctx, [s * 6, -6, s * (14 + i * 2), -2 + i * 2 - 4, s * (16 + i * 2), 0]); line(ctx, INK, 2); }
      for (const s of [-1, 1]) { path(ctx, [s * 8, -10, s * 15, -16]); line(ctx, INK, 3); circle(ctx, s * 16, -18, 5); fillInk(ctx, p.c, 1.4); }
      ellipse(ctx, 0, -8, 12, 7); fillInk(ctx, p.c);
      for (const s of [-1, 1]) { path(ctx, [s * 3, -14, s * 4, -19]); line(ctx, INK, 1.4); circle(ctx, s * 4, -20, 2); fillInk(ctx, '#ffffff', 1); }
    },
  },
};
