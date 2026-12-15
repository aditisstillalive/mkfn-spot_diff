// Gullwick Harbour props: quay houses, the lighthouse, sailboats, rowboats, buoys, crates,
// barrels, life rings and anchors.

import { INK, circle, ellipse, fillInk, fillFlat, glow, line, path, poly, rect, rounded, shade } from './ink.js';

const WALLS = ['#e9d8b4', '#d8826a', '#7fb0c8', '#e6c25a', '#a7c48a', '#f2ede2'];
const ROOFS = ['#b6483a', '#3e5c76', '#5a4a3f', '#2f7a6a', '#e08a3c'];
const HULLS = ['#c8423b', '#2f5f8a', '#f2ede2', '#2d7a5a', '#e6b13c'];
const SAILS = ['#f7f1e3', '#e8a33c', '#d6574b', '#7fb0c8'];
const WOOD = ['#a9733f', '#7d5130', '#c9965c'];
const SIGNAL = ['#d8433b', '#f0a630', '#2f8a5a', '#f2ede2'];

export const HARBOUR_PROPS = {
  house: {
    layer: 1,
    box: [-38, -96, 76, 96],
    palette: { c: WALLS, c2: ROOFS },
    edits: [
      { k: 'colour', key: 'c2', at: [-38, -96, 76, 40] },
      { k: 'count', key: 'n', at: [-28, -50, 56, 18], min: 1, max: 3 },
      { k: 'shape', key: 'v', at: [-12, -30, 24, 30], n: 3 },
      { k: 'colour', key: 'c', at: [-32, -58, 64, 58] },
    ],
    generic: [],
    defaults: (r) => ({ c: r.pick(WALLS), c2: r.pick(ROOFS), n: r.int(1, 3), v: r.int(0, 2), chimney: r.chance(0.6) }),
    draw(ctx, p) {
      if (p.chimney) { rect(ctx, 14, -92, 9, 22); fillInk(ctx, '#8a5a44'); }
      rect(ctx, -32, -58, 64, 58); fillInk(ctx, p.c);
      rect(ctx, -32, -58, 6, 58); fillFlat(ctx, shade(p.c, -0.1));
      poly(ctx, [-38, -56, 0, -96, 38, -56]); fillInk(ctx, p.c2);
      path(ctx, [-26, -62, 0, -88]); line(ctx, shade(p.c2, 0.3), 2);
      const w = 56 / p.n;
      for (let i = 0; i < p.n; i += 1) {
        const x = -28 + w * i + w / 2;
        rect(ctx, x - 6, -50, 12, 14); fillInk(ctx, '#f6dc8c', 1.6);
        path(ctx, [x, -50, x, -36]); line(ctx, INK, 1.2);
      }
      if (p.v === 0) { ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-8, -18); ctx.arc(0, -18, 8, Math.PI, 0); ctx.lineTo(8, 0); ctx.closePath(); fillInk(ctx, '#5b3a29', 1.6); }
      else if (p.v === 1) { rect(ctx, -8, -26, 16, 26); fillInk(ctx, '#2f4f6a', 1.6); }
      else { rect(ctx, -8, -26, 16, 26); fillInk(ctx, '#5b3a29', 1.6); circle(ctx, 0, -18, 4); fillInk(ctx, '#f6dc8c', 1.2); }
      circle(ctx, 5, -11, 1.4); fillFlat(ctx, '#f6c445');
    },
  },
  lighthouse: {
    layer: 1,
    box: [-24, -160, 48, 160],
    palette: { c: ['#c8423b', '#2f5f8a', '#2d7a5a', '#3a3a44'], c2: ['#c8423b', '#2f5f8a', '#2d7a5a', '#e6b13c'] },
    edits: [
      { k: 'colour', key: 'c2', at: [-20, -116, 40, 112] },
      { k: 'count', key: 'n', at: [-20, -116, 40, 112], min: 2, max: 4 },
      { k: 'shape', key: 'v', at: [-18, -160, 36, 22], n: 2 },
      { k: 'colour', key: 'c', at: [-18, -160, 36, 22] },
    ],
    generic: [],
    defaults: (r) => ({ c: r.pick(['#c8423b', '#2f5f8a', '#3a3a44']), c2: r.pick(['#c8423b', '#2f5f8a', '#2d7a5a']), n: r.int(2, 3), v: r.int(0, 1) }),
    draw(ctx, p) {
      glow(ctx, 0, -128, 60, '#fff1b0', 0.45);
      poly(ctx, [-20, 0, 20, 0, 12, -116, -12, -116]); fillInk(ctx, '#f7f1e3');
      ctx.save();
      poly(ctx, [-20, 0, 20, 0, 12, -116, -12, -116]); ctx.clip();
      const band = 116 / (p.n * 2);
      for (let i = 0; i < p.n; i += 1) { rect(ctx, -24, -band * (i * 2 + 1.5), 48, band); fillFlat(ctx, p.c2); }
      ctx.restore();
      poly(ctx, [-20, 0, 20, 0, 12, -116, -12, -116]); line(ctx, INK, 2);
      rect(ctx, -16, -120, 32, 5); fillInk(ctx, '#3a3a44', 1.5);
      rect(ctx, -9, -138, 18, 18); fillInk(ctx, '#ffe7a3', 1.6);
      path(ctx, [0, -138, 0, -120]); line(ctx, INK, 1.2);
      if (p.v === 0) { poly(ctx, [-13, -138, 13, -138, 0, -158]); fillInk(ctx, p.c); }
      else { ctx.beginPath(); ctx.arc(0, -138, 12, Math.PI, 0); ctx.closePath(); fillInk(ctx, p.c); }
      rect(ctx, -5, -60, 10, 14); fillInk(ctx, '#2f4f6a', 1.4);
      rect(ctx, -6, -16, 12, 16); fillInk(ctx, '#5b3a29', 1.4);
    },
  },
  sailboat: {
    layer: 2,
    box: [-50, -92, 100, 96],
    palette: { c: HULLS, c2: SAILS, c3: SIGNAL },
    edits: [
      { k: 'colour', key: 'c', at: [-46, -18, 92, 22] },
      { k: 'colour', key: 'c2', at: [-30, -88, 64, 68] },
      { k: 'shape', key: 'v', at: [-30, -88, 64, 68], n: 3 },
      { k: 'colour', key: 'c3', at: [0, -96, 22, 12] },
    ],
    generic: ['flip', 'moved', 'missing'],
    defaults: (r) => ({ c: r.pick(HULLS), c2: r.pick(SAILS), c3: r.pick(SIGNAL), v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -1.5, -92, 3, 76); fillInk(ctx, '#7d5130', 1.2);
      poly(ctx, [1.5, -92, 18, -88, 1.5, -84]); fillInk(ctx, p.c3, 1.2);
      if (p.v === 0) { poly(ctx, [3, -82, 34, -22, 3, -22]); fillInk(ctx, p.c2); poly(ctx, [-3, -76, -3, -22, -28, -22]); fillInk(ctx, shade(p.c2, -0.08)); }
      else if (p.v === 1) { poly(ctx, [3, -84, 32, -24, 3, -24]); fillInk(ctx, p.c2); path(ctx, [8, -60, 20, -36]); line(ctx, shade(p.c2, -0.2), 1.5); }
      else { rounded(ctx, -24, -80, 48, 24, 3); fillInk(ctx, p.c2); rounded(ctx, -28, -52, 56, 28, 3); fillInk(ctx, p.c2); }
      poly(ctx, [-46, -18, 46, -18, 34, 2, -36, 2]); fillInk(ctx, p.c);
      path(ctx, [-42, -12, 42, -12]); line(ctx, shade(p.c, 0.35), 2);
      for (let i = -24; i <= 24; i += 16) { circle(ctx, i, -7, 2.6); fillInk(ctx, '#f6dc8c', 1); }
    },
  },
  rowboat: {
    layer: 2,
    box: [-32, -16, 64, 18],
    palette: { c: HULLS },
    edits: [{ k: 'colour', key: 'c', at: [-32, -16, 64, 18] }],
    generic: ['flip', 'moved', 'missing'],
    defaults: (r) => ({ c: r.pick(HULLS) }),
    draw(ctx, p) {
      path(ctx, [-6, -12, -24, 2]); line(ctx, '#7d5130', 3);
      poly(ctx, [-30, -12, 30, -12, 22, 2, -24, 2]); fillInk(ctx, p.c);
      path(ctx, [-26, -8, 26, -8]); line(ctx, shade(p.c, 0.3), 1.6);
    },
  },
  buoy: {
    layer: 2,
    box: [-10, -28, 20, 30],
    palette: { c: SIGNAL },
    edits: [
      { k: 'colour', key: 'c', at: [-10, -24, 20, 24] },
      { k: 'shape', key: 'v', at: [-8, -28, 16, 12], n: 2 },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(SIGNAL.slice(0, 3)), v: r.int(0, 1) }),
    draw(ctx, p) {
      rect(ctx, -1, -26, 2, 8); fillInk(ctx, INK, 1);
      if (p.v === 0) circle(ctx, 0, -27, 4); else poly(ctx, [-5, -23, 5, -23, 0, -31]);
      fillInk(ctx, '#f6c445', 1.2);
      poly(ctx, [-6, -18, 6, -18, 10, 0, -10, 0]); fillInk(ctx, p.c);
      rect(ctx, -8, -10, 16, 4); fillFlat(ctx, '#f7f1e3');
    },
  },
  crate: {
    layer: 3,
    box: [-15, -28, 30, 28],
    palette: { c: WOOD },
    edits: [
      { k: 'shape', key: 'v', at: [-11, -24, 22, 20], n: 3 },
      { k: 'colour', key: 'c', at: [-15, -28, 30, 28] },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(WOOD), v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -14, -27, 28, 27); fillInk(ctx, p.c);
      rect(ctx, -14, -27, 28, 27); line(ctx, INK, 2);
      path(ctx, [-14, -18, 14, -18]); line(ctx, shade(p.c, -0.3), 1.2);
      path(ctx, [-14, -9, 14, -9]); line(ctx, shade(p.c, -0.3), 1.2);
      if (p.v === 0) { path(ctx, [-12, -25, 12, -2]); line(ctx, INK, 2); path(ctx, [12, -25, -12, -2]); line(ctx, INK, 2); }
      else if (p.v === 1) { ellipse(ctx, -1, -14, 8, 4); fillInk(ctx, '#7fb0c8', 1.2); poly(ctx, [6, -14, 11, -18, 11, -10]); fillInk(ctx, '#7fb0c8', 1.2); }
      else { circle(ctx, 0, -14, 6); fillInk(ctx, '#d8433b', 1.2); }
    },
  },
  barrel: {
    layer: 3,
    box: [-13, -30, 26, 30],
    palette: { c: WOOD },
    edits: [
      { k: 'count', key: 'n', at: [-13, -30, 26, 30], min: 2, max: 3 },
      { k: 'colour', key: 'c', at: [-13, -30, 26, 30] },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(WOOD), n: r.int(2, 3) }),
    draw(ctx, p) {
      ctx.beginPath();
      ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-15, -15, -10, -30); ctx.lineTo(10, -30); ctx.quadraticCurveTo(15, -15, 10, 0); ctx.closePath();
      fillInk(ctx, p.c);
      const ys = p.n === 2 ? [-7, -23] : [-5, -15, -25];
      for (const y of ys) { path(ctx, [-12.5, y, 12.5, y]); line(ctx, '#3a3a44', 2.6); }
      ellipse(ctx, 0, -30, 10, 3); fillInk(ctx, shade(p.c, 0.2), 1.3);
    },
  },
  lifering: {
    layer: 3,
    box: [-14, -44, 28, 44],
    palette: { c: ['#d8433b', '#f0a630', '#3a86c8'] },
    edits: [{ k: 'colour', key: 'c', at: [-14, -44, 28, 28] }],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(['#d8433b', '#f0a630']) }),
    draw(ctx, p) {
      rect(ctx, -3, -40, 6, 40); fillInk(ctx, '#7d5130', 1.5);
      circle(ctx, 0, -30, 12); fillInk(ctx, p.c);
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath(); ctx.arc(0, -30, 9.5, i * Math.PI / 2 + 0.35, i * Math.PI / 2 + 1.2); line(ctx, '#f7f1e3', 5);
      }
      circle(ctx, 0, -30, 6); fillInk(ctx, '#7d5130', 1.5);
    },
  },
  anchor: {
    layer: 3,
    box: [-16, -34, 32, 34],
    palette: { c: ['#3a3a44', '#8a5a44', '#2f5f8a'] },
    edits: [{ k: 'colour', key: 'c', at: [-16, -34, 32, 34] }],
    generic: ['missing', 'size'],
    defaults: () => ({ c: '#3a3a44' }),
    draw(ctx, p) {
      circle(ctx, 0, -29, 4); line(ctx, INK, 5); line(ctx, p.c, 2.5);
      path(ctx, [0, -25, 0, -3]); line(ctx, INK, 6); line(ctx, p.c, 3.5);
      path(ctx, [-8, -20, 8, -20]); line(ctx, INK, 5.5); line(ctx, p.c, 3);
      ctx.beginPath(); ctx.arc(0, -14, 13, 0.25, Math.PI - 0.25); line(ctx, INK, 6); line(ctx, p.c, 3.5);
    },
  },
  bollard: {
    layer: 3,
    box: [-9, -18, 18, 18],
    edits: [],
    generic: ['missing'],
    draw(ctx) {
      rounded(ctx, -6, -14, 12, 14, 3); fillInk(ctx, '#3a3a44');
      ellipse(ctx, 0, -15, 8, 3); fillInk(ctx, '#4d4d58', 1.4);
    },
  },
  sun: {
    layer: 0,
    box: [-30, -30, 60, 60],
    palette: { c: ['#ffd36b', '#ff9b6b', '#fff1c0'] },
    edits: [{ k: 'shape', key: 'v', at: [-30, -30, 60, 60], n: 2 }],
    generic: ['moved', 'size'],
    defaults: (r) => ({ c: r.pick(['#ffd36b', '#ff9b6b']), v: r.int(0, 1) }),
    draw(ctx, p) {
      glow(ctx, 0, 0, 70, p.c, 0.55);
      if (p.v === 1) for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        path(ctx, [Math.cos(a) * 22, Math.sin(a) * 22, Math.cos(a) * 29, Math.sin(a) * 29]); line(ctx, shade(p.c, -0.15), 3);
      }
      circle(ctx, 0, 0, 18); fillInk(ctx, p.c, 1.6);
    },
  },
};
