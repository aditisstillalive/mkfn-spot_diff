// Glasshouse Gardens props: potted plants, sunflowers, watering cans, snails, bird boxes,
// hanging baskets, seed packets, bees, tomato canes and leaning tools.

import { INK, circle, ellipse, fillInk, fillFlat, line, path, poly, rect, rounded, shade } from './ink.js';

const POTS = ['#c0603a', '#3f7fbf', '#e6c25a', '#f2ede2', '#3c8a5a'];
const BLOOM = ['#e8505b', '#f6c445', '#9b6fd6', '#f28fb0', '#f2f0e6'];
const TIN = ['#3c8a5a', '#3f7fbf', '#d8433b', '#e6a23c'];

export const GARDEN_PROPS = {
  potplant: {
    layer: 2,
    box: [-20, -64, 40, 64],
    palette: { c: POTS, c2: BLOOM },
    edits: [
      { k: 'colour', key: 'c', at: [-14, -24, 28, 24] },
      { k: 'shape', key: 'v', at: [-20, -64, 40, 42], n: 4 },
      { k: 'colour', key: 'c2', at: [-20, -64, 40, 30] },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(POTS), c2: r.pick(BLOOM), v: r.int(0, 3) }),
    draw(ctx, p) {
      if (p.v === 0) {
        for (const a of [-1.1, -0.6, -0.1, 0.4, 0.9]) { ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(Math.sin(a) * 30, -36 - Math.cos(a) * 10, Math.sin(a) * 22, -58 + Math.abs(a) * 22); line(ctx, INK, 5); line(ctx, '#4f8a3c', 3); }
      } else if (p.v === 1) {
        rounded(ctx, -7, -58, 14, 38, 7); fillInk(ctx, '#5f9a4c');
        rounded(ctx, -18, -44, 9, 18, 4.5); fillInk(ctx, '#5f9a4c', 1.6);
        rounded(ctx, 9, -50, 9, 16, 4.5); fillInk(ctx, '#5f9a4c', 1.6);
        circle(ctx, 0, -60, 4.5); fillInk(ctx, p.c2, 1.3);
      } else if (p.v === 2) {
        for (const [x, y] of [[-10, -46], [0, -56], [10, -44]]) { path(ctx, [0, -22, x, y]); line(ctx, '#3f7a35', 2.4); circle(ctx, x, y, 7); fillInk(ctx, p.c2, 1.4); circle(ctx, x, y, 2.4); fillFlat(ctx, '#f6c445'); }
      } else {
        for (const x of [-9, 0, 9]) { path(ctx, [x * 0.3, -22, x, -48]); line(ctx, '#3f7a35', 2.4); poly(ctx, [x - 6, -48, x - 6, -60, x - 2, -55, x, -62, x + 2, -55, x + 6, -60, x + 6, -48]); fillInk(ctx, p.c2, 1.3); }
      }
      poly(ctx, [-13, -22, 13, -22, 10, 0, -10, 0]); fillInk(ctx, p.c);
      rect(ctx, -15, -25, 30, 6); fillInk(ctx, shade(p.c, -0.12), 1.5);
    },
  },
  sunflower: {
    layer: 1,
    box: [-20, -136, 40, 136],
    palette: { c: ['#f6c445', '#f08a2c', '#f2f0e6'] },
    edits: [
      { k: 'colour', key: 'c', at: [-20, -136, 40, 40] },
      { k: 'count', key: 'n', at: [-16, -96, 32, 90], min: 1, max: 3 },
    ],
    generic: ['missing', 'size'],
    defaults: (r) => ({ c: '#f6c445', n: r.int(1, 2) }),
    draw(ctx, p) {
      path(ctx, [0, 0, 0, -116]); line(ctx, INK, 6); line(ctx, '#4f8a3c', 3.5);
      for (let i = 0; i < p.n; i += 1) {
        const y = -28 - i * 28; const s = i % 2 ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(s * 14, y - 16, s * 18, y - 4); ctx.quadraticCurveTo(s * 10, y + 2, 0, y); fillInk(ctx, '#5f9a4c', 1.4);
      }
      for (let i = 0; i < 14; i += 1) { const a = (i / 14) * Math.PI * 2; ellipse(ctx, Math.cos(a) * 13, -116 + Math.sin(a) * 13, 7, 3.4, a); fillInk(ctx, p.c, 1.1); }
      circle(ctx, 0, -116, 10); fillInk(ctx, '#6b3f22', 1.5);
      for (let i = 0; i < 6; i += 1) { circle(ctx, Math.cos(i) * 5, -116 + Math.sin(i * 2) * 5, 1.2); fillFlat(ctx, '#2b1d1a'); }
    },
  },
  wateringcan: {
    layer: 3,
    box: [-30, -30, 60, 30],
    palette: { c: TIN },
    edits: [{ k: 'colour', key: 'c', at: [-30, -30, 60, 30] }],
    generic: ['missing', 'flip', 'moved'],
    defaults: (r) => ({ c: r.pick(TIN) }),
    draw(ctx, p) {
      poly(ctx, [10, -12, 28, -28, 30, -24, 14, -6]); fillInk(ctx, p.c, 1.6);
      ellipse(ctx, 29, -27, 4, 2.5, -0.7); fillInk(ctx, shade(p.c, -0.2), 1.2);
      ctx.beginPath(); ctx.arc(-4, -22, 10, Math.PI, 0); line(ctx, INK, 5); line(ctx, p.c, 2.5);
      rounded(ctx, -18, -24, 30, 24, 4); fillInk(ctx, p.c);
      path(ctx, [-14, -10, 8, -10]); line(ctx, shade(p.c, 0.35), 2);
    },
  },
  snail: {
    layer: 3,
    box: [-16, -16, 32, 16],
    palette: { c: ['#d08a4a', '#e6c25a', '#9b6fd6', '#7fb0c8'] },
    edits: [{ k: 'colour', key: 'c', at: [-10, -16, 20, 16] }],
    generic: ['missing', 'flip', 'moved'],
    defaults: (r) => ({ c: r.pick(['#d08a4a', '#e6c25a']) }),
    draw(ctx, p) {
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.quadraticCurveTo(16, -8, 11, -8); ctx.lineTo(-12, -3); ctx.closePath(); fillInk(ctx, '#b8c48a', 1.4);
      path(ctx, [11, -7, 13, -14]); line(ctx, INK, 1.2); path(ctx, [9, -7, 9, -13]); line(ctx, INK, 1.2);
      circle(ctx, -1, -8, 8); fillInk(ctx, p.c, 1.5);
      ctx.beginPath(); for (let t = 0; t < 9; t += 0.3) { const r = 6.5 - t * 0.65; ctx.lineTo(-1 + Math.cos(t) * r, -8 + Math.sin(t) * r); } line(ctx, shade(p.c, -0.35), 1.3);
    },
  },
  birdbox: {
    layer: 2,
    box: [-20, -100, 40, 100],
    palette: { c: ['#e6c25a', '#7fb0c8', '#d8826a', '#a7c48a'], c2: ['#b6483a', '#3e5c76', '#5a4a3f'] },
    edits: [
      { k: 'shape', key: 'v', at: [-10, -82, 20, 16], n: 3 },
      { k: 'colour', key: 'c2', at: [-20, -100, 40, 18] },
      { k: 'colour', key: 'c', at: [-15, -84, 30, 30] },
    ],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(['#e6c25a', '#7fb0c8', '#d8826a']), c2: r.pick(['#b6483a', '#3e5c76']), v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -3, -56, 6, 56); fillInk(ctx, '#7d5130', 1.5);
      rect(ctx, -15, -84, 30, 30); fillInk(ctx, p.c);
      poly(ctx, [-20, -82, 0, -100, 20, -82]); fillInk(ctx, p.c2);
      if (p.v === 0) circle(ctx, 0, -72, 5);
      else if (p.v === 1) rect(ctx, -5, -77, 10, 10);
      else { ctx.beginPath(); ctx.moveTo(0, -66); ctx.bezierCurveTo(-9, -72, -4, -80, 0, -75); ctx.bezierCurveTo(4, -80, 9, -72, 0, -66); }
      fillInk(ctx, '#2b1d1a', 1.2);
      path(ctx, [0, -62, 0, -58]); line(ctx, INK, 2.5);
    },
  },
  basket: {
    layer: 4,
    box: [-26, 0, 52, 58],
    palette: { c: BLOOM },
    edits: [
      { k: 'colour', key: 'c', at: [-26, 22, 52, 18] },
      { k: 'count', key: 'n', at: [-26, 22, 52, 18], min: 3, max: 5 },
    ],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(BLOOM), n: r.int(3, 4) }),
    draw(ctx, p) {
      path(ctx, [0, 0, -18, 34]); line(ctx, INK, 1.2); path(ctx, [0, 0, 18, 34]); line(ctx, INK, 1.2);
      for (const x of [-20, -6, 8, 20]) { ctx.beginPath(); ctx.moveTo(x * 0.8, 38); ctx.quadraticCurveTo(x, 50, x * 1.1, 58); line(ctx, '#4f8a3c', 2.4); }
      const step = 40 / (p.n - 1);
      for (let i = 0; i < p.n; i += 1) { circle(ctx, -20 + step * i, 31 - (i % 2) * 3, 5.5); fillInk(ctx, p.c, 1.2); circle(ctx, -20 + step * i, 31 - (i % 2) * 3, 1.8); fillFlat(ctx, '#f6c445'); }
      ctx.beginPath(); ctx.moveTo(-22, 34); ctx.lineTo(22, 34); ctx.quadraticCurveTo(18, 48, 0, 48); ctx.quadraticCurveTo(-18, 48, -22, 34); fillInk(ctx, '#a9733f');
      path(ctx, [-18, 40, 18, 40]); line(ctx, '#7d5130', 1.3);
    },
  },
  seeds: {
    layer: 3,
    box: [-11, -28, 22, 28],
    palette: { c: ['#e8505b', '#f6c445', '#3f7fbf', '#9b6fd6'] },
    edits: [
      { k: 'colour', key: 'c', at: [-11, -28, 22, 28] },
      { k: 'shape', key: 'v', at: [-7, -22, 14, 12], n: 3 },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#e8505b', '#f6c445', '#3f7fbf']), v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -10, -27, 20, 27); fillInk(ctx, '#f7f1e3', 1.6);
      rect(ctx, -10, -8, 20, 8); fillFlat(ctx, p.c);
      rect(ctx, -10, -27, 20, 27); line(ctx, INK, 1.6);
      if (p.v === 0) { circle(ctx, 0, -17, 4.5); fillInk(ctx, p.c, 1.1); }
      else if (p.v === 1) { poly(ctx, [0, -23, 5, -12, -5, -12]); fillInk(ctx, p.c, 1.1); }
      else { ellipse(ctx, 0, -17, 6, 3.5, 0.6); fillInk(ctx, '#5f9a4c', 1.1); }
    },
  },
  bee: {
    layer: 4,
    box: [-9, -9, 18, 15],
    edits: [],
    generic: ['missing', 'moved', 'flip'],
    draw(ctx) {
      ellipse(ctx, -2, -5, 4, 5, -0.5); fillInk(ctx, '#e8f4ff', 1);
      ellipse(ctx, 3, -5, 4, 5, 0.5); fillInk(ctx, '#e8f4ff', 1);
      ellipse(ctx, 0, 0, 8, 5); fillInk(ctx, '#f6c445', 1.3);
      path(ctx, [-2, -4.5, -2, 4.5]); line(ctx, INK, 2);
      path(ctx, [3, -4, 3, 4]); line(ctx, INK, 2);
      circle(ctx, 7, -1, 1); fillFlat(ctx, INK);
    },
  },
  tomatoes: {
    layer: 2,
    box: [-18, -96, 36, 96],
    palette: { c: ['#e8402f', '#f59a26', '#ffd84a'] },
    edits: [
      { k: 'count', key: 'n', at: [-18, -80, 36, 60], min: 3, max: 5 },
      { k: 'colour', key: 'c', at: [-18, -80, 36, 60] },
    ],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(['#e8402f', '#f59a26']), n: r.int(3, 4) }),
    draw(ctx, p) {
      rect(ctx, -2, -96, 4, 96); fillInk(ctx, '#c9965c', 1.3);
      ctx.beginPath(); ctx.moveTo(0, 0); for (let y = 0; y > -90; y -= 10) ctx.lineTo(Math.sin(y / 9) * 8, y); line(ctx, '#3f7a35', 2.6);
      for (const [x, y] of [[-12, -30], [10, -48], [-10, -66], [12, -82]]) { ellipse(ctx, x, y, 8, 4, x > 0 ? -0.5 : 0.5); fillInk(ctx, '#5f9a4c', 1.2); }
      const spots = [[-8, -24], [9, -38], [-9, -52], [8, -64], [-6, -76]];
      for (let i = 0; i < p.n; i += 1) { const [x, y] = spots[i]; circle(ctx, x, y, 6); fillInk(ctx, p.c, 1.3); circle(ctx, x - 2, y - 2, 1.6); fillFlat(ctx, shade(p.c, 0.5)); }
    },
  },
  tool: {
    layer: 2,
    box: [-10, -88, 20, 88],
    edits: [{ k: 'shape', key: 'v', at: [-10, -32, 20, 32], n: 3 }],
    generic: ['missing', 'flip'],
    defaults: (r) => ({ v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -2, -86, 4, 60); fillInk(ctx, '#a9733f', 1.4);
      rounded(ctx, -6, -90, 12, 6, 3); fillInk(ctx, '#7d5130', 1.3);
      if (p.v === 0) { poly(ctx, [-8, -28, 8, -28, 7, -6, 0, 0, -7, -6]); fillInk(ctx, '#9aa3ad'); }
      else if (p.v === 1) { rect(ctx, -9, -28, 18, 4); fillInk(ctx, '#9aa3ad', 1.3); for (const x of [-7, -2, 3, 8]) { path(ctx, [x, -24, x, -12]); line(ctx, INK, 3); line(ctx, '#9aa3ad', 1.4); } }
      else { rect(ctx, -7, -28, 14, 4); fillInk(ctx, '#9aa3ad', 1.3); for (const x of [-6, 0, 6]) { path(ctx, [x, -24, x, -4]); line(ctx, INK, 3.4); line(ctx, '#9aa3ad', 1.6); } }
    },
  },
};
