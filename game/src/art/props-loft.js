// Clockmaker's Loft props: wall clocks, rows of books, a globe, desk lamps, teacups, framed
// pictures, wall gears, candles, a hourglass and a wind-up toy robot.

import { INK, circle, ellipse, fillInk, fillFlat, glow, line, path, poly, rect, rounded, shade } from './ink.js';

const SPINES = ['#c8423b', '#2f5f8a', '#2d7a5a', '#e6b13c', '#7a4fa0', '#d8826a'];
const BRASS = ['#d9a441', '#b8743a', '#9aa3ad'];
const GLAZE = ['#3f7fbf', '#d8433b', '#f2ede2', '#3c8a5a'];

export const LOFT_PROPS = {
  clock: {
    layer: 1,
    box: [-30, -30, 60, 60],
    palette: { c: ['#7d5130', '#2f4f6a', '#6b2f3a', '#3c6a4a'] },
    edits: [
      { k: 'shape', key: 'v', at: [-18, -18, 36, 36], n: 4 },
      { k: 'colour', key: 'c', at: [-30, -30, 60, 60] },
      { k: 'count', key: 'n', at: [-30, -30, 60, 60], min: 4, max: 12 },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#7d5130', '#2f4f6a', '#6b2f3a']), v: r.int(0, 3), n: r.pick([4, 12]) }),
    draw(ctx, p) {
      circle(ctx, 0, 0, 28); fillInk(ctx, p.c);
      circle(ctx, 0, 0, 22); fillInk(ctx, '#f7f1e3', 1.6);
      for (let i = 0; i < p.n; i += 1) { const a = (i / p.n) * Math.PI * 2; path(ctx, [Math.cos(a) * 17, Math.sin(a) * 17, Math.cos(a) * 20, Math.sin(a) * 20]); line(ctx, INK, i % 3 ? 1.4 : 2.4); }
      const hour = [-2.1, -0.5, 1.2, 2.6][p.v];
      const minute = [-1.57, 0.3, -2.8, 1.6][p.v];
      path(ctx, [0, 0, Math.cos(hour) * 10, Math.sin(hour) * 10]); line(ctx, INK, 3);
      path(ctx, [0, 0, Math.cos(minute) * 16, Math.sin(minute) * 16]); line(ctx, INK, 2);
      circle(ctx, 0, 0, 2.4); fillFlat(ctx, '#d9a441');
    },
  },
  books: {
    layer: 2,
    box: [-36, -40, 72, 40],
    palette: { c: SPINES },
    edits: [
      { k: 'count', key: 'n', at: [-36, -40, 72, 40], min: 4, max: 6 },
      { k: 'colour', key: 'c', at: [-36, -40, 16, 40] },
    ],
    generic: ['missing', 'flip'],
    defaults: (r) => ({ c: r.pick(SPINES), n: r.int(4, 5), seed: r.int(0, 5) }),
    draw(ctx, p) {
      let x = -34;
      for (let i = 0; i < p.n; i += 1) {
        const w = 10 + ((i + p.seed) % 3) * 2;
        const h = 30 + ((i * 7 + p.seed) % 4) * 3;
        const c = i === 0 ? p.c : SPINES[(i + p.seed) % SPINES.length];
        if (i === p.n - 1 && p.n < 6) { ctx.save(); ctx.translate(x + 4, 0); ctx.rotate(0.28); rect(ctx, 0, -h, w, h); fillInk(ctx, c, 1.5); ctx.restore(); }
        else { rect(ctx, x, -h, w, h); fillInk(ctx, c, 1.5); path(ctx, [x + 2, -h + 6, x + w - 2, -h + 6]); line(ctx, shade(c, 0.4), 1.4); }
        x += w + 1;
      }
    },
  },
  globe: {
    layer: 3,
    box: [-22, -56, 44, 56],
    palette: { c: ['#3f8fbf', '#5fb0a8', '#2f5f8a'], c2: BRASS },
    edits: [{ k: 'colour', key: 'c', at: [-18, -54, 36, 36] }, { k: 'colour', key: 'c2', at: [-20, -12, 40, 12] }],
    generic: ['missing', 'moved', 'flip'],
    defaults: (r) => ({ c: r.pick(['#3f8fbf', '#5fb0a8']), c2: r.pick(BRASS) }),
    draw(ctx, p) {
      poly(ctx, [-14, 0, 14, 0, 6, -8, -6, -8]); fillInk(ctx, p.c2, 1.5);
      rect(ctx, -2, -18, 4, 10); fillInk(ctx, p.c2, 1.2);
      circle(ctx, 0, -36, 17); fillInk(ctx, p.c);
      ctx.beginPath(); ctx.moveTo(-8, -46); ctx.quadraticCurveTo(-2, -50, 2, -42); ctx.quadraticCurveTo(-4, -36, -10, -38); ctx.closePath(); fillInk(ctx, '#7fbf5a', 1.2);
      ctx.beginPath(); ctx.moveTo(4, -32); ctx.quadraticCurveTo(12, -34, 10, -24); ctx.quadraticCurveTo(4, -24, 4, -32); fillInk(ctx, '#7fbf5a', 1.2);
      ctx.beginPath(); ctx.arc(0, -36, 21, -2.4, 0.8); line(ctx, INK, 4); line(ctx, p.c2, 2);
    },
  },
  desklamp: {
    layer: 3,
    box: [-26, -66, 52, 66],
    palette: { c: ['#2d7a5a', '#c8423b', '#2f5f8a', '#e6b13c'] },
    edits: [{ k: 'colour', key: 'c', at: [-2, -66, 28, 24] }],
    generic: ['missing', 'flip'],
    defaults: (r) => ({ c: r.pick(['#2d7a5a', '#c8423b', '#2f5f8a']) }),
    draw(ctx, p) {
      glow(ctx, 16, -40, 46, '#ffe3a0', 0.5);
      ellipse(ctx, -10, -3, 16, 4); fillInk(ctx, '#3a3a44', 1.5);
      path(ctx, [-10, -4, -4, -38, 10, -52]); line(ctx, INK, 5); line(ctx, '#9aa3ad', 2.6);
      poly(ctx, [2, -60, 22, -64, 26, -42, 10, -40]); fillInk(ctx, p.c, 1.6);
      ellipse(ctx, 18, -41, 8, 3, -0.2); fillFlat(ctx, '#fff1b0');
    },
  },
  teacup: {
    layer: 4,
    box: [-14, -16, 30, 16],
    palette: { c: GLAZE },
    edits: [{ k: 'colour', key: 'c', at: [-14, -16, 30, 16] }],
    generic: ['missing', 'moved', 'flip'],
    defaults: (r) => ({ c: r.pick(GLAZE) }),
    draw(ctx, p) {
      ellipse(ctx, 0, -1, 14, 3); fillInk(ctx, '#f2ede2', 1.3);
      ctx.beginPath(); ctx.arc(10, -9, 4, -1.4, 1.4); line(ctx, INK, 4); line(ctx, p.c, 2);
      ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(10, -14); ctx.quadraticCurveTo(9, -2, 0, -2); ctx.quadraticCurveTo(-9, -2, -10, -14); ctx.closePath(); fillInk(ctx, p.c, 1.5);
      path(ctx, [-3, -18, -1, -24, -3, -28]); line(ctx, 'rgba(255,255,255,0.6)', 1.4);
    },
  },
  frame: {
    layer: 1,
    box: [-30, -24, 60, 48],
    palette: { c: BRASS },
    edits: [{ k: 'shape', key: 'v', at: [-24, -18, 48, 36], n: 4 }, { k: 'colour', key: 'c', at: [-30, -24, 60, 48] }],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(BRASS), v: r.int(0, 3) }),
    draw(ctx, p) {
      rect(ctx, -30, -24, 60, 48); fillInk(ctx, p.c);
      rect(ctx, -23, -17, 46, 34); fillInk(ctx, '#cfe3e8', 1.4);
      if (p.v === 0) { poly(ctx, [-23, 17, -8, -6, 4, 6, 12, -2, 23, 17]); fillInk(ctx, '#5f9a4c', 1.2); circle(ctx, 12, -9, 4); fillInk(ctx, '#f6c445', 1); }
      else if (p.v === 1) { rect(ctx, -23, 4, 46, 13); fillFlat(ctx, '#3f8fbf'); poly(ctx, [-6, 4, 0, -10, 4, 4]); fillInk(ctx, '#f7f1e3', 1); }
      else if (p.v === 2) { circle(ctx, 0, 2, 9); fillInk(ctx, '#e6c25a', 1.2); rect(ctx, -10, 9, 20, 8); fillInk(ctx, '#c8423b', 1.2); }
      else { for (let i = 0; i < 3; i += 1) { rect(ctx, -18 + i * 13, -10, 10, 22); fillInk(ctx, SPINES[i * 2], 1); } }
    },
  },
  gear: {
    layer: 1,
    box: [-24, -24, 48, 48],
    palette: { c: BRASS },
    edits: [{ k: 'count', key: 'n', at: [-24, -24, 48, 48], min: 6, max: 10 }, { k: 'colour', key: 'c', at: [-24, -24, 48, 48] }],
    generic: ['missing', 'size'],
    defaults: (r) => ({ c: r.pick(BRASS), n: r.pick([6, 8]) }),
    draw(ctx, p) {
      const pts = [];
      const teeth = p.n;
      for (let i = 0; i < teeth * 4; i += 1) { const a = (i / (teeth * 4)) * Math.PI * 2; const r = i % 4 < 2 ? 22 : 16; pts.push(Math.cos(a) * r, Math.sin(a) * r); }
      poly(ctx, pts); fillInk(ctx, p.c);
      circle(ctx, 0, 0, 6); fillInk(ctx, '#3a2f2a', 1.4);
    },
  },
  candle: {
    layer: 4,
    box: [-10, -44, 20, 44],
    palette: { c: ['#f2ede2', '#e8505b', '#7fb0c8'] },
    edits: [{ k: 'shape', key: 'v', at: [-8, -44, 16, 16], n: 2 }, { k: 'colour', key: 'c', at: [-6, -28, 12, 24] }],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#f2ede2', '#e8505b']), v: 0 }),
    draw(ctx, p) {
      ellipse(ctx, 0, -2, 10, 3); fillInk(ctx, '#d9a441', 1.3);
      rect(ctx, -5, -28, 10, 26); fillInk(ctx, p.c, 1.5);
      path(ctx, [0, -28, 0, -32]); line(ctx, INK, 1.4);
      if (p.v === 0) { glow(ctx, 0, -38, 26, '#ffd36b', 0.6); ctx.beginPath(); ctx.moveTo(0, -44); ctx.quadraticCurveTo(5, -36, 0, -32); ctx.quadraticCurveTo(-5, -36, 0, -44); fillInk(ctx, '#ffb83a', 1); }
      else { ctx.beginPath(); ctx.moveTo(0, -32); ctx.bezierCurveTo(4, -36, -4, -40, 2, -46); line(ctx, '#9aa3ad', 1.4); }
    },
  },
  hourglass: {
    layer: 4,
    box: [-12, -38, 24, 38],
    palette: { c: ['#f6c445', '#7fe0e8', '#ff9fc2'] },
    edits: [{ k: 'colour', key: 'c', at: [-10, -34, 20, 30] }, { k: 'shape', key: 'v', at: [-10, -34, 20, 30], n: 2 }],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#f6c445', '#7fe0e8']), v: r.int(0, 1) }),
    draw(ctx, p) {
      rect(ctx, -12, -38, 24, 4); fillInk(ctx, '#7d5130', 1.3);
      rect(ctx, -12, -4, 24, 4); fillInk(ctx, '#7d5130', 1.3);
      poly(ctx, [-9, -34, 9, -34, 1.5, -19, 9, -4, -9, -4, -1.5, -19]); fillInk(ctx, 'rgba(220,240,255,0.5)', 1.4);
      if (p.v === 0) { poly(ctx, [-6, -30, 6, -30, 1, -21, -1, -21]); fillFlat(ctx, p.c); poly(ctx, [-6, -4, 6, -4, 0, -12]); fillFlat(ctx, p.c); }
      else { poly(ctx, [-8, -4, 8, -4, 4, -12, -4, -12]); fillFlat(ctx, p.c); }
    },
  },
  robot: {
    layer: 4,
    box: [-16, -46, 32, 46],
    palette: { c: ['#c8423b', '#3f7fbf', '#e6b13c', '#3c8a5a'] },
    edits: [{ k: 'colour', key: 'c', at: [-12, -26, 24, 22] }, { k: 'shape', key: 'v', at: [-10, -46, 20, 22], n: 2 }],
    generic: ['missing', 'flip', 'moved'],
    defaults: (r) => ({ c: r.pick(['#c8423b', '#3f7fbf', '#e6b13c']), v: r.int(0, 1) }),
    draw(ctx, p) {
      rect(ctx, -9, -6, 6, 6); fillInk(ctx, '#9aa3ad', 1.2); rect(ctx, 3, -6, 6, 6); fillInk(ctx, '#9aa3ad', 1.2);
      rounded(ctx, -12, -26, 24, 21, 3); fillInk(ctx, p.c);
      circle(ctx, 0, -16, 3); fillInk(ctx, '#f6c445', 1);
      path(ctx, [12, -18, 18, -22]); line(ctx, INK, 2.4);
      rounded(ctx, -9, -42, 18, 15, 3); fillInk(ctx, '#9aa3ad', 1.5);
      circle(ctx, -4, -35, 2.4); fillFlat(ctx, '#7fe0e8'); circle(ctx, 4, -35, 2.4); fillFlat(ctx, '#7fe0e8');
      if (p.v === 0) { path(ctx, [0, -42, 0, -48]); line(ctx, INK, 1.6); circle(ctx, 0, -49, 2.4); fillInk(ctx, '#e8505b', 1); }
      else { rect(ctx, -8, -46, 16, 4); fillInk(ctx, '#3a3a44', 1.2); }
    },
  },
};
