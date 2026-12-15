// Lantern Row props: striped night-market stalls, paper lanterns, kites, the moon, fruit
// baskets, jar shelves, teapots, hanging signs and potted palms.

import { INK, circle, ellipse, fillInk, fillFlat, glow, line, path, poly, rect, rounded, shade } from './ink.js';

const CLOTH = ['#d8433b', '#2f6f9a', '#3c8a5a', '#e6a23c', '#7a4fa0'];
const PAPER = ['#ff6a4d', '#ffc94d', '#6fd0c0', '#ff8fb8', '#b4e06a'];
const FRUIT = ['#e8402f', '#f59a26', '#ffd84a', '#8fcf3c', '#9b4fb8'];
const GLAZE = ['#3f7fbf', '#d8433b', '#f2ede2', '#3c8a5a', '#e6a23c'];
const BOARD = ['#7d5130', '#2f4f6a', '#6b2f3a'];

export const MARKET_PROPS = {
  stall: {
    layer: 1,
    box: [-84, -146, 168, 146],
    palette: { c: CLOTH, c2: ['#f7f1e3', '#ffd84a', '#1f2a3a'] },
    edits: [
      { k: 'colour', key: 'c', at: [-84, -146, 168, 44] },
      { k: 'count', key: 'n', at: [-84, -146, 168, 44], min: 4, max: 7 },
      { k: 'shape', key: 'v', at: [-84, -112, 168, 16], n: 3 },
      { k: 'colour', key: 'c3', at: [-74, -50, 148, 50] },
    ],
    generic: [],
    defaults: (r) => ({ c: r.pick(CLOTH), c2: '#f7f1e3', c3: r.pick(['#a9733f', '#7d5130', '#c9965c']), n: r.int(5, 6), v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -74, -104, 6, 104); fillInk(ctx, '#5b3a29', 1.6);
      rect(ctx, 68, -104, 6, 104); fillInk(ctx, '#5b3a29', 1.6);
      rect(ctx, -68, -100, 136, 52); fillFlat(ctx, '#2a1f2e');
      glow(ctx, 0, -70, 80, '#ffb85c', 0.45);
      rect(ctx, -76, -50, 152, 50); fillInk(ctx, p.c3);
      for (let x = -66; x < 70; x += 22) { path(ctx, [x, -46, x, -4]); line(ctx, shade(p.c3, -0.25), 1.2); }
      rect(ctx, -80, -54, 160, 8); fillInk(ctx, shade(p.c3, 0.15), 1.6);
      poly(ctx, [-84, -112, -72, -146, 72, -146, 84, -112]); fillInk(ctx, p.c);
      ctx.save(); poly(ctx, [-84, -112, -72, -146, 72, -146, 84, -112]); ctx.clip();
      const w = 168 / (p.n * 2);
      for (let i = 0; i < p.n; i += 1) { const x = -84 + w * (i * 2 + 1); poly(ctx, [x, -112, x + 3, -146, x + w + 3, -146, x + w, -112]); fillFlat(ctx, p.c2); }
      ctx.restore();
      poly(ctx, [-84, -112, -72, -146, 72, -146, 84, -112]); line(ctx, INK, 2);
      ctx.beginPath(); ctx.moveTo(-84, -112);
      const steps = 8;
      for (let i = 0; i < steps; i += 1) {
        const x0 = -84 + (168 / steps) * i; const x1 = x0 + 168 / steps;
        if (p.v === 0) ctx.quadraticCurveTo((x0 + x1) / 2, -96, x1, -112);
        else if (p.v === 1) { ctx.lineTo((x0 + x1) / 2, -100); ctx.lineTo(x1, -112); }
        else { ctx.lineTo(x0, -104); ctx.lineTo(x1, -104); ctx.lineTo(x1, -112); }
      }
      ctx.closePath(); fillInk(ctx, shade(p.c, -0.12), 1.8);
    },
  },
  lantern: {
    layer: 4,
    box: [-15, 0, 30, 46],
    palette: { c: PAPER },
    edits: [
      { k: 'colour', key: 'c', at: [-15, 6, 30, 36] },
      { k: 'shape', key: 'v', at: [-15, 6, 30, 36], n: 3 },
    ],
    generic: ['missing', 'size'],
    defaults: (r) => ({ c: r.pick(PAPER), v: r.int(0, 2) }),
    draw(ctx, p) {
      path(ctx, [0, 0, 0, 6]); line(ctx, INK, 1.4);
      glow(ctx, 0, 24, 34, p.c, 0.5);
      if (p.v === 0) ellipse(ctx, 0, 24, 14, 16);
      else if (p.v === 1) rounded(ctx, -9, 8, 18, 32, 6);
      else poly(ctx, [0, 7, 14, 24, 0, 41, -14, 24]);
      fillInk(ctx, p.c, 1.6);
      if (p.v === 0) { ellipse(ctx, 0, 24, 6, 16); line(ctx, shade(p.c, -0.25), 1.2); }
      else if (p.v === 1) { path(ctx, [-9, 18, 9, 18]); line(ctx, shade(p.c, -0.25), 1.2); path(ctx, [-9, 30, 9, 30]); line(ctx, shade(p.c, -0.25), 1.2); }
      ellipse(ctx, -4, 18, 3, 6); fillFlat(ctx, shade(p.c, 0.45));
      rect(ctx, -5, 5, 10, 4); fillInk(ctx, INK, 1);
      rect(ctx, -4, 40, 8, 3); fillInk(ctx, INK, 1);
      path(ctx, [0, 43, 0, 48]); line(ctx, '#d8433b', 2);
    },
  },
  moon: {
    layer: 0,
    box: [-30, -30, 60, 60],
    edits: [{ k: 'shape', key: 'v', at: [-30, -30, 60, 60], n: 2 }],
    generic: ['moved', 'size'],
    defaults: (r) => ({ v: r.int(0, 1) }),
    draw(ctx, p) {
      glow(ctx, 0, 0, 70, '#fff3c4', 0.35);
      if (p.v === 0) {
        circle(ctx, 0, 0, 24); fillInk(ctx, '#fbf3d5', 1.6);
        circle(ctx, -8, -6, 5); fillFlat(ctx, '#e8dfbf');
        circle(ctx, 7, 8, 7); fillFlat(ctx, '#e8dfbf');
      } else {
        ctx.beginPath(); ctx.arc(0, 0, 24, 0.9, Math.PI * 2 - 0.9, false); ctx.arc(12, 0, 19, Math.PI * 2 - 1.4, 1.4, true); ctx.closePath();
        fillInk(ctx, '#fbf3d5', 1.6);
      }
    },
  },
  kite: {
    layer: 4,
    box: [-20, -26, 40, 80],
    palette: { c: PAPER },
    edits: [
      { k: 'colour', key: 'c', at: [-20, -26, 40, 46] },
      { k: 'count', key: 'n', at: [-10, 18, 20, 36], min: 2, max: 4 },
    ],
    generic: ['moved', 'missing', 'flip'],
    defaults: (r) => ({ c: r.pick(PAPER), n: r.int(2, 3) }),
    draw(ctx, p) {
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(10, 28, -10, 38, 4, 52); line(ctx, '#f7f1e3', 1.3);
      poly(ctx, [0, -26, 18, -4, 0, 18, -18, -4]); fillInk(ctx, p.c, 1.8);
      poly(ctx, [0, -26, 18, -4, 0, -4]); fillFlat(ctx, shade(p.c, -0.18));
      path(ctx, [0, -26, 0, 18]); line(ctx, INK, 1.2); path(ctx, [-18, -4, 18, -4]); line(ctx, INK, 1.2);
      for (let i = 0; i < p.n; i += 1) {
        const t = (i + 1) / (p.n + 1); const y = 18 + t * 34; const x = Math.sin(t * 6) * 5;
        poly(ctx, [x - 5, y - 3, x + 5, y + 3, x + 5, y - 3, x - 5, y + 3]); fillInk(ctx, '#ffd84a', 1);
      }
    },
  },
  fruitbasket: {
    layer: 3,
    box: [-24, -26, 48, 26],
    palette: { c: FRUIT },
    edits: [
      { k: 'colour', key: 'c', at: [-20, -26, 40, 14] },
      { k: 'count', key: 'n', at: [-20, -26, 40, 14], min: 3, max: 5 },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(FRUIT), n: r.int(3, 4) }),
    draw(ctx, p) {
      const step = 32 / (p.n - 1);
      for (let i = 0; i < p.n; i += 1) { circle(ctx, -16 + step * i, -15 - (i % 2) * 4, 7); fillInk(ctx, p.c, 1.4); circle(ctx, -18 + step * i, -18 - (i % 2) * 4, 2); fillFlat(ctx, shade(p.c, 0.45)); }
      poly(ctx, [-24, -12, 24, -12, 18, 0, -18, 0]); fillInk(ctx, '#c9965c');
      path(ctx, [-21, -6, 21, -6]); line(ctx, '#8a5a34', 1.4);
    },
  },
  jars: {
    layer: 3,
    box: [-24, -28, 48, 28],
    palette: { c: ['#d8433b', '#3f7fbf', '#e6a23c', '#3c8a5a'] },
    edits: [
      { k: 'count', key: 'n', at: [-24, -28, 48, 28], min: 2, max: 4 },
      { k: 'colour', key: 'c', at: [-24, -28, 48, 10] },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(['#d8433b', '#3f7fbf', '#e6a23c']), n: r.int(2, 3) }),
    draw(ctx, p) {
      const w = 48 / p.n;
      for (let i = 0; i < p.n; i += 1) {
        const x = -24 + w * i + w / 2;
        rounded(ctx, x - 7, -20, 14, 20, 3); fillInk(ctx, '#f2c26b', 1.4);
        rect(ctx, x - 7, -14, 14, 7); fillFlat(ctx, '#f7f1e3');
        rect(ctx, x - 6, -26, 12, 6); fillInk(ctx, p.c, 1.3);
      }
    },
  },
  teapot: {
    layer: 3,
    box: [-20, -26, 40, 26],
    palette: { c: GLAZE },
    edits: [
      { k: 'colour', key: 'c', at: [-20, -26, 40, 26] },
      { k: 'shape', key: 'v', at: [-6, -28, 12, 8], n: 2 },
    ],
    generic: ['missing', 'flip', 'moved'],
    defaults: (r) => ({ c: r.pick(GLAZE), v: r.int(0, 1) }),
    draw(ctx, p) {
      ctx.beginPath(); ctx.moveTo(10, -14); ctx.quadraticCurveTo(20, -12, 20, -24); line(ctx, INK, 4.5); line(ctx, p.c, 2.2);
      ctx.beginPath(); ctx.arc(-12, -11, 6, Math.PI / 2, Math.PI * 1.5); line(ctx, INK, 4.5); line(ctx, p.c, 2.2);
      ellipse(ctx, 0, -10, 13, 10); fillInk(ctx, p.c);
      path(ctx, [-9, -10, 9, -10]); line(ctx, shade(p.c, 0.4), 1.8);
      if (p.v === 0) { circle(ctx, 0, -22, 3); fillInk(ctx, shade(p.c, -0.2), 1.2); }
      else { rect(ctx, -2, -26, 4, 6); fillInk(ctx, shade(p.c, -0.2), 1.2); }
    },
  },
  sign: {
    layer: 2,
    box: [-24, -34, 48, 34],
    palette: { c: BOARD },
    edits: [
      { k: 'shape', key: 'v', at: [-18, -26, 36, 22], n: 4 },
      { k: 'colour', key: 'c', at: [-24, -28, 48, 28] },
    ],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(BOARD), v: r.int(0, 3) }),
    draw(ctx, p) {
      path(ctx, [-14, -34, -14, -26]); line(ctx, INK, 1.4); path(ctx, [14, -34, 14, -26]); line(ctx, INK, 1.4);
      rounded(ctx, -22, -27, 44, 26, 4); fillInk(ctx, p.c);
      const g = '#ffd84a';
      if (p.v === 0) { ellipse(ctx, -2, -14, 9, 5); fillInk(ctx, g, 1.2); poly(ctx, [6, -14, 12, -19, 12, -9]); fillInk(ctx, g, 1.2); }
      else if (p.v === 1) { rounded(ctx, -8, -20, 13, 12, 3); fillInk(ctx, g, 1.2); ctx.beginPath(); ctx.arc(6, -14, 3.5, -1.4, 1.4); line(ctx, g, 2); }
      else if (p.v === 2) { const pts = []; for (let i = 0; i < 10; i += 1) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 3.5 : 8; pts.push(Math.cos(a) * r, -14 + Math.sin(a) * r); } poly(ctx, pts); fillInk(ctx, g, 1.2); }
      else { ctx.beginPath(); ctx.arc(0, -14, 8, 0.9, Math.PI * 2 - 0.9); ctx.arc(5, -14, 6, -1.2, 1.2, true); ctx.closePath(); fillInk(ctx, g, 1.2); }
    },
  },
  palm: {
    layer: 3,
    box: [-24, -62, 48, 62],
    palette: { c: ['#c0603a', '#3f7fbf', '#e6c25a', '#f2ede2'] },
    edits: [{ k: 'colour', key: 'c', at: [-12, -20, 24, 20] }],
    generic: ['missing', 'moved', 'flip'],
    defaults: (r) => ({ c: r.pick(['#c0603a', '#3f7fbf', '#e6c25a']) }),
    draw(ctx, p) {
      const leaves = [[-22, -46], [-14, -60], [4, -62], [20, -50], [24, -32], [-24, -30]];
      for (const [x, y] of leaves) { ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(x * 0.4, y - 6, x, y); ctx.quadraticCurveTo(x * 0.6, y * 0.6, 0, -20); fillInk(ctx, '#3c8a5a', 1.4); }
      poly(ctx, [-11, -20, 11, -20, 8, 0, -8, 0]); fillInk(ctx, p.c);
      rect(ctx, -12, -22, 24, 5); fillInk(ctx, shade(p.c, -0.12), 1.4);
    },
  },
};
