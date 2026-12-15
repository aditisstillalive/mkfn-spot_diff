// Pinefold Peaks props: log cabins, tiered firs, snowmen, sleds, woodpiles, fences, deer,
// mailboxes and robins, all under snow.

import { INK, circle, ellipse, fillInk, fillFlat, glow, line, path, poly, rect, rounded, shade } from './ink.js';

const TIMBER = ['#8a5a34', '#a9733f', '#6b4128'];
const TRIM = ['#c8423b', '#2f5f8a', '#2d7a5a', '#e6b13c'];
const SCARF = ['#d8433b', '#3a86c8', '#47a36b', '#f0a630', '#8d5bc1'];
const SNOW = '#f6f8fb';

export const ALPINE_PROPS = {
  cabin: {
    layer: 1,
    box: [-52, -100, 104, 100],
    palette: { c: TIMBER, c2: TRIM },
    edits: [
      { k: 'colour', key: 'c2', at: [-40, -46, 24, 26] },
      { k: 'count', key: 'n', at: [6, -50, 40, 26], min: 1, max: 2 },
      { k: 'shape', key: 'v', at: [24, -100, 18, 34], n: 2 },
      { k: 'colour', key: 'c', at: [-44, -60, 88, 60] },
    ],
    generic: [],
    defaults: (r) => ({ c: r.pick(TIMBER), c2: r.pick(TRIM), n: r.int(1, 2), v: r.int(0, 1) }),
    draw(ctx, p) {
      if (p.v === 0) { rect(ctx, 26, -96, 12, 30); fillInk(ctx, '#8a7a70'); }
      else { rect(ctx, 26, -88, 12, 22); fillInk(ctx, '#8a7a70'); rect(ctx, 23, -92, 18, 5); fillInk(ctx, '#6a5a50', 1.4); }
      rect(ctx, -44, -60, 88, 60); fillInk(ctx, p.c);
      for (let y = -52; y < 0; y += 9) { path(ctx, [-44, y, 44, y]); line(ctx, shade(p.c, -0.25), 1.3); }
      poly(ctx, [-52, -58, 0, -94, 52, -58]); fillInk(ctx, '#5a4a3f');
      ctx.beginPath(); ctx.moveTo(-54, -56); ctx.lineTo(0, -97); ctx.lineTo(54, -56); ctx.quadraticCurveTo(30, -62, 20, -56); ctx.quadraticCurveTo(0, -64, -20, -56); ctx.quadraticCurveTo(-36, -62, -54, -56); ctx.closePath(); fillInk(ctx, SNOW, 1.8);
      rect(ctx, -38, -44, 20, 44); fillInk(ctx, p.c2);
      circle(ctx, -22, -22, 1.6); fillFlat(ctx, '#f6c445');
      glow(ctx, 26, -38, 30, '#ffd98a', 0.4);
      const w = p.n === 1 ? [26] : [14, 36];
      for (const x of w) { rect(ctx, x - 8, -48, 16, 20); fillInk(ctx, '#ffe7a3', 1.6); path(ctx, [x, -48, x, -28]); line(ctx, INK, 1.2); path(ctx, [x - 8, -38, x + 8, -38]); line(ctx, INK, 1.2); }
      rounded(ctx, -46, -4, 92, 8, 4); fillInk(ctx, SNOW, 1.4);
    },
  },
  fir: {
    layer: 2,
    box: [-30, -96, 60, 96],
    palette: { c: ['#2f6b4f', '#3f7a45', '#24544a'] },
    edits: [
      { k: 'count', key: 'n', at: [-30, -96, 60, 86], min: 3, max: 4 },
      { k: 'shape', key: 'v', at: [-10, -104, 20, 18], n: 2 },
    ],
    generic: ['missing', 'size', 'moved'],
    defaults: (r) => ({ c: r.pick(['#2f6b4f', '#3f7a45', '#24544a']), n: r.int(3, 4), v: 0 }),
    draw(ctx, p) {
      rect(ctx, -5, -12, 10, 12); fillInk(ctx, '#6b4128', 1.6);
      const tiers = p.n;
      for (let i = 0; i < tiers; i += 1) {
        const y = -10 - i * (80 / tiers);
        const w = 30 - i * (18 / tiers);
        const h = 34;
        poly(ctx, [-w, y, 0, y - h, w, y]); fillInk(ctx, p.c);
        ctx.beginPath(); ctx.moveTo(-w + 4, y - 3); ctx.quadraticCurveTo(-w / 2, y - 8, 0, y - h + 4); ctx.quadraticCurveTo(w / 2, y - 8, w - 4, y - 3); ctx.quadraticCurveTo(0, y - 10, -w + 4, y - 3); fillFlat(ctx, SNOW);
      }
      if (p.v === 1) { const pts = []; for (let i = 0; i < 10; i += 1) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 3.2 : 8; pts.push(Math.cos(a) * r, -96 + Math.sin(a) * r); } poly(ctx, pts); fillInk(ctx, '#f6c445', 1.3); }
    },
  },
  snowman: {
    layer: 3,
    box: [-22, -84, 44, 84],
    palette: { c: SCARF },
    edits: [
      { k: 'colour', key: 'c', at: [-16, -52, 32, 16] },
      { k: 'shape', key: 'v', at: [-14, -84, 28, 20], n: 3 },
      { k: 'count', key: 'n', at: [-6, -40, 12, 32], min: 2, max: 3 },
    ],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ c: r.pick(SCARF), v: r.int(0, 2), n: r.int(2, 3) }),
    draw(ctx, p) {
      circle(ctx, 0, -20, 20); fillInk(ctx, SNOW);
      circle(ctx, 0, -52, 14); fillInk(ctx, SNOW);
      path(ctx, [-14, -36, -28, -46]); line(ctx, '#6b4128', 2.4); path(ctx, [14, -36, 28, -48]); line(ctx, '#6b4128', 2.4);
      rounded(ctx, -14, -44, 28, 7, 3); fillInk(ctx, p.c, 1.5);
      rect(ctx, 6, -42, 6, 14); fillInk(ctx, p.c, 1.3);
      circle(ctx, -5, -55, 1.6); fillFlat(ctx, INK); circle(ctx, 5, -55, 1.6); fillFlat(ctx, INK);
      poly(ctx, [0, -51, 10, -49, 0, -47]); fillInk(ctx, '#f0862c', 1);
      for (let i = 0; i < p.n; i += 1) { circle(ctx, 0, -32 + i * 10, 2.2); fillFlat(ctx, INK); }
      if (p.v === 0) { rect(ctx, -10, -80, 20, 16); fillInk(ctx, '#2b2b33', 1.6); rect(ctx, -14, -66, 28, 4); fillInk(ctx, '#2b2b33', 1.4); }
      else if (p.v === 1) { ctx.beginPath(); ctx.arc(0, -64, 12, Math.PI, 0); ctx.closePath(); fillInk(ctx, p.c, 1.5); circle(ctx, 0, -77, 4); fillInk(ctx, SNOW, 1.2); }
      else { poly(ctx, [-12, -64, 12, -64, 0, -76]); fillInk(ctx, '#e6b13c', 1.5); }
    },
  },
  sled: {
    layer: 3,
    box: [-30, -18, 60, 18],
    palette: { c: TRIM },
    edits: [{ k: 'colour', key: 'c', at: [-26, -18, 52, 12] }],
    generic: ['missing', 'moved', 'flip'],
    defaults: (r) => ({ c: r.pick(TRIM) }),
    draw(ctx, p) {
      ctx.beginPath(); ctx.moveTo(-26, -2); ctx.lineTo(22, -2); ctx.quadraticCurveTo(32, -2, 30, -12); line(ctx, INK, 4.5); line(ctx, '#9aa3ad', 2.2);
      rect(ctx, -24, -16, 46, 8); fillInk(ctx, p.c, 1.6);
      for (const x of [-16, 12]) { path(ctx, [x, -8, x, -2]); line(ctx, INK, 2.2); }
      path(ctx, [22, -14, 34, -22]); line(ctx, '#c9965c', 1.6);
    },
  },
  woodpile: {
    layer: 3,
    box: [-26, -30, 52, 30],
    edits: [{ k: 'count', key: 'n', at: [-26, -30, 52, 30], min: 5, max: 6 }],
    generic: ['missing', 'moved'],
    defaults: (r) => ({ n: r.int(5, 6) }),
    draw(ctx, p) {
      const spots = [[-16, -8], [0, -8], [16, -8], [-8, -21], [8, -21], [0, -32]];
      for (let i = 0; i < p.n; i += 1) { const [x, y] = spots[i]; circle(ctx, x, y, 8); fillInk(ctx, '#c9965c', 1.5); circle(ctx, x, y, 3.5); line(ctx, '#8a5a34', 1.2); }
      ellipse(ctx, 0, -2, 26, 3); fillFlat(ctx, SNOW);
    },
  },
  fence: {
    layer: 2,
    box: [-44, -32, 88, 32],
    edits: [{ k: 'count', key: 'n', at: [-44, -32, 88, 32], min: 3, max: 5 }],
    generic: ['missing'],
    defaults: (r) => ({ n: r.int(3, 4) }),
    draw(ctx, p) {
      rect(ctx, -44, -24, 88, 5); fillInk(ctx, '#a9733f', 1.4);
      rect(ctx, -44, -12, 88, 5); fillInk(ctx, '#a9733f', 1.4);
      const step = 80 / (p.n - 1);
      for (let i = 0; i < p.n; i += 1) { const x = -40 + step * i; poly(ctx, [x - 4, 0, x - 4, -28, x, -32, x + 4, -28, x + 4, 0]); fillInk(ctx, '#8a5a34', 1.5); ellipse(ctx, x, -30, 4.5, 2); fillFlat(ctx, SNOW); }
    },
  },
  deer: {
    layer: 2,
    box: [-24, -50, 48, 50],
    palette: { c: ['#a9733f', '#c9965c', '#6b4128'] },
    edits: [
      { k: 'shape', key: 'v', at: [-26, -54, 22, 20], n: 2 },
      { k: 'colour', key: 'c', at: [-16, -36, 36, 20] },
    ],
    generic: ['missing', 'flip', 'moved'],
    defaults: (r) => ({ c: r.pick(['#a9733f', '#c9965c']), v: r.int(0, 1) }),
    draw(ctx, p) {
      for (const x of [-10, -4, 10, 16]) { path(ctx, [x, -20, x, 0]); line(ctx, INK, 4.5); line(ctx, p.c, 2.4); }
      ellipse(ctx, 3, -24, 16, 9); fillInk(ctx, p.c, 1.6);
      poly(ctx, [-10, -26, -16, -40, -10, -42, -4, -28]); fillInk(ctx, p.c, 1.5);
      ellipse(ctx, -16, -42, 7, 5, -0.3); fillInk(ctx, p.c, 1.5);
      circle(ctx, -20, -42, 1.6); fillFlat(ctx, INK);
      if (p.v === 0) { ctx.beginPath(); ctx.moveTo(-14, -46); ctx.lineTo(-10, -56); ctx.moveTo(-12, -51); ctx.lineTo(-6, -53); ctx.moveTo(-18, -46); ctx.lineTo(-22, -56); ctx.moveTo(-20, -51); ctx.lineTo(-26, -52); line(ctx, '#6b4128', 2); }
      else { poly(ctx, [-12, -46, -8, -52, -10, -45]); fillInk(ctx, p.c, 1.2); }
      circle(ctx, 18, -28, 3); fillFlat(ctx, SNOW);
    },
  },
  mailbox: {
    layer: 3,
    box: [-14, -52, 30, 52],
    palette: { c: TRIM },
    edits: [
      { k: 'colour', key: 'c', at: [-14, -52, 28, 20] },
      { k: 'shape', key: 'v', at: [8, -58, 10, 18], n: 2 },
    ],
    generic: ['missing', 'flip'],
    defaults: (r) => ({ c: r.pick(TRIM), v: r.int(0, 1) }),
    draw(ctx, p) {
      rect(ctx, -3, -34, 6, 34); fillInk(ctx, '#8a5a34', 1.4);
      ctx.beginPath(); ctx.moveTo(-14, -32); ctx.lineTo(-14, -44); ctx.arc(0, -44, 14, Math.PI, 0); ctx.lineTo(14, -32); ctx.closePath(); fillInk(ctx, p.c);
      if (p.v === 0) { rect(ctx, 10, -58, 3, 18); fillInk(ctx, '#d8433b', 1); rect(ctx, 10, -58, 8, 6); fillInk(ctx, '#d8433b', 1); }
      else { rect(ctx, 14, -40, 8, 3); fillInk(ctx, '#d8433b', 1); }
      ellipse(ctx, 0, -57, 12, 3); fillFlat(ctx, SNOW);
    },
  },
  robin: {
    layer: 4,
    box: [-11, -16, 22, 16],
    edits: [],
    generic: ['missing', 'flip', 'moved'],
    draw(ctx) {
      ellipse(ctx, 0, -8, 9, 7); fillInk(ctx, '#7a5a40', 1.3);
      ellipse(ctx, -3, -6, 5, 4); fillFlat(ctx, '#e0583a');
      circle(ctx, -6, -12, 4.5); fillInk(ctx, '#7a5a40', 1.2);
      poly(ctx, [-10, -12, -14, -11, -10, -10]); fillFlat(ctx, '#f0a630');
      circle(ctx, -7, -13, 1); fillFlat(ctx, INK);
      poly(ctx, [7, -10, 13, -14, 12, -7]); fillInk(ctx, '#5a4030', 1);
    },
  },
};
