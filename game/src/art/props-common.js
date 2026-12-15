// Props shared by every district: clouds, gulls, trees, flowers, butterflies, pennants, lamp
// posts, cats and stars. Each is painted in local units around its base point.

import { INK, circle, ellipse, fillInk, fillFlat, glow, line, path, poly, rect, rounded, shade } from './ink.js';

const FOLIAGE = ['#4f8a3c', '#8fb83a', '#2f6b4f', '#c9772e', '#b8443a'];
const PETALS = ['#e8505b', '#f6c445', '#f2f0e6', '#9b6fd6', '#f28fb0', '#3f8fe0'];
const BRIGHT = ['#d8433b', '#f0a630', '#3a86c8', '#47a36b', '#8d5bc1', '#f2efe4'];
const FUR = ['#e08a3c', '#8b8f99', '#33302f', '#efe6d4'];

export const COMMON_PROPS = {
  cloud: {
    layer: 0,
    box: [-56, -36, 112, 42],
    edits: [{ k: 'shape', key: 'v', at: [-56, -36, 112, 42], n: 3 }],
    generic: ['missing', 'moved', 'size'],
    defaults: (r) => ({ v: r.int(0, 2) }),
    draw(ctx, p) {
      const puffs = [
        [[-30, -8, 18], [-6, -18, 22], [20, -10, 18], [38, -4, 12], [-44, -2, 10]],
        [[-26, -10, 20], [6, -20, 20], [30, -8, 16]],
        [[-36, -6, 14], [-14, -16, 18], [10, -22, 16], [32, -12, 16], [48, -4, 9]],
      ][p.v];
      for (const [x, y, r] of puffs) { circle(ctx, x, y, r); line(ctx, INK, 4.5); }
      rounded(ctx, -50, -10, 100, 10, 5); line(ctx, INK, 4.5);
      for (const [x, y, r] of puffs) { circle(ctx, x, y, r); fillFlat(ctx, '#fbf7ee'); }
      rounded(ctx, -50, -10, 100, 10, 5); fillFlat(ctx, '#fbf7ee');
      ellipse(ctx, 0, -2, 44, 4); fillFlat(ctx, '#e4ddd0');
    },
  },
  gull: {
    layer: 4,
    box: [-17, -12, 34, 18],
    edits: [{ k: 'shape', key: 'v', at: [-17, -12, 34, 18], n: 2 }],
    generic: ['missing', 'moved', 'flip'],
    defaults: (r) => ({ v: r.int(0, 1) }),
    draw(ctx, p) {
      const up = p.v === 0 ? -10 : 2;
      ctx.beginPath();
      ctx.moveTo(-16, up);
      ctx.quadraticCurveTo(-8, up - 4, 0, 0);
      ctx.quadraticCurveTo(8, up - 4, 16, up);
      line(ctx, INK, 3);
      ellipse(ctx, 0, 1, 5, 3); fillInk(ctx, '#ffffff', 1.2);
      poly(ctx, [5, 0, 10, 1, 5, 2]); fillFlat(ctx, '#f0a630');
    },
  },
  tree: {
    layer: 1,
    box: [-28, -78, 56, 78],
    palette: { c: FOLIAGE },
    edits: [
      { k: 'colour', key: 'c', at: [-28, -78, 56, 56] },
      { k: 'shape', key: 'v', at: [-28, -78, 56, 78], n: 3 },
    ],
    generic: ['missing', 'size'],
    defaults: (r) => ({ c: r.pick(FOLIAGE.slice(0, 3)), v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -4, -24, 8, 24); fillInk(ctx, '#7a4e2d');
      if (p.v === 0) {
        circle(ctx, 0, -46, 26); fillInk(ctx, p.c);
        circle(ctx, -8, -54, 9); fillFlat(ctx, shade(p.c, 0.18));
      } else if (p.v === 1) {
        poly(ctx, [0, -78, 22, -38, 10, -40, 26, -18, -26, -18, -10, -40, -22, -38]); fillInk(ctx, p.c);
        path(ctx, [-6, -60, 0, -66]); line(ctx, shade(p.c, 0.25), 2);
      } else {
        ellipse(ctx, 0, -48, 15, 32); fillInk(ctx, p.c);
        path(ctx, [-4, -66, -6, -36]); line(ctx, shade(p.c, 0.22), 2);
      }
    },
  },
  flower: {
    layer: 3,
    box: [-9, -28, 18, 28],
    palette: { c: PETALS },
    edits: [{ k: 'colour', key: 'c', at: [-9, -28, 18, 18] }],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(PETALS) }),
    draw(ctx, p) {
      path(ctx, [0, 0, 0, -18]); line(ctx, '#3f7a35', 2.5);
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        circle(ctx, Math.cos(a) * 5, -19 + Math.sin(a) * 5, 4.2); fillInk(ctx, p.c, 1.2);
      }
      circle(ctx, 0, -19, 3); fillInk(ctx, '#f6c445', 1);
    },
  },
  butterfly: {
    layer: 4,
    box: [-13, -11, 26, 20],
    palette: { c: ['#f0a630', '#3a86c8', '#e8505b', '#f2efe4', '#8d5bc1'] },
    edits: [{ k: 'colour', key: 'c', at: [-13, -11, 26, 20] }],
    generic: ['missing', 'moved', 'flip'],
    defaults: (r) => ({ c: r.pick(['#f0a630', '#3a86c8', '#e8505b', '#8d5bc1']) }),
    draw(ctx, p) {
      ellipse(ctx, -6, -4, 7, 6, -0.4); fillInk(ctx, p.c, 1.3);
      ellipse(ctx, 6, -4, 7, 6, 0.4); fillInk(ctx, p.c, 1.3);
      ellipse(ctx, -5, 4, 5, 4, 0.4); fillInk(ctx, shade(p.c, -0.15), 1.3);
      ellipse(ctx, 5, 4, 5, 4, -0.4); fillInk(ctx, shade(p.c, -0.15), 1.3);
      ellipse(ctx, 0, 0, 1.6, 7); fillFlat(ctx, INK);
      path(ctx, [0, -7, -3, -11]); line(ctx, INK, 1);
    },
  },
  pennant: {
    layer: 2,
    box: [-3, -58, 34, 58],
    palette: { c: BRIGHT },
    edits: [
      { k: 'colour', key: 'c', at: [0, -58, 31, 22] },
      { k: 'shape', key: 'v', at: [0, -58, 31, 22], n: 3 },
    ],
    generic: ['missing', 'flip'],
    defaults: (r) => ({ c: r.pick(BRIGHT), v: r.int(0, 2) }),
    draw(ctx, p) {
      rect(ctx, -1.5, -58, 3, 58); fillInk(ctx, '#8a6a4a', 1.2);
      if (p.v === 0) poly(ctx, [1.5, -56, 30, -48, 1.5, -40]);
      else if (p.v === 1) poly(ctx, [1.5, -56, 30, -56, 22, -47, 30, -38, 1.5, -38]);
      else poly(ctx, [1.5, -56, 28, -56, 28, -40, 1.5, -40]);
      fillInk(ctx, p.c, 1.5);
      circle(ctx, 0, -59, 2.5); fillInk(ctx, '#f6c445', 1);
    },
  },
  lamppost: {
    layer: 2,
    box: [-12, -96, 24, 96],
    palette: { c: ['#2f3e46', '#6b3b2e', '#2c5d4f'] },
    edits: [
      { k: 'shape', key: 'v', at: [-12, -96, 24, 28], n: 3 },
      { k: 'colour', key: 'c', at: [-6, -70, 12, 70] },
    ],
    generic: ['missing'],
    defaults: (r) => ({ c: r.pick(['#2f3e46', '#6b3b2e', '#2c5d4f']), v: r.int(0, 2), lit: false }),
    draw(ctx, p) {
      rect(ctx, -2.5, -72, 5, 70); fillInk(ctx, p.c, 1.5);
      rect(ctx, -6, -6, 12, 6); fillInk(ctx, p.c, 1.5);
      if (p.lit) glow(ctx, 0, -82, 30, '#ffd98a', 0.6);
      const glass = p.lit ? '#ffe7a3' : '#cfe3e8';
      if (p.v === 0) { poly(ctx, [-9, -72, 9, -72, 6, -90, -6, -90]); fillInk(ctx, glass, 1.5); poly(ctx, [-8, -90, 8, -90, 0, -96]); fillInk(ctx, p.c, 1.5); }
      else if (p.v === 1) { circle(ctx, 0, -82, 9); fillInk(ctx, glass, 1.5); rect(ctx, -3, -94, 6, 4); fillInk(ctx, p.c, 1.2); }
      else { rect(ctx, -11, -86, 8, 12); fillInk(ctx, glass, 1.3); rect(ctx, 3, -86, 8, 12); fillInk(ctx, glass, 1.3); path(ctx, [-7, -86, -7, -90, 7, -90, 7, -86]); line(ctx, p.c, 3); }
    },
  },
  cat: {
    layer: 3,
    box: [-17, -28, 36, 28],
    palette: { c: FUR },
    edits: [
      { k: 'colour', key: 'c', at: [-17, -28, 36, 28] },
      { k: 'shape', key: 'v', at: [6, -28, 13, 26], n: 2 },
    ],
    generic: ['missing', 'flip', 'moved'],
    defaults: (r) => ({ c: r.pick(FUR), v: r.int(0, 1) }),
    draw(ctx, p) {
      ctx.beginPath();
      if (p.v === 0) { ctx.moveTo(10, -6); ctx.quadraticCurveTo(22, -14, 14, -26); }
      else { ctx.moveTo(10, -3); ctx.quadraticCurveTo(26, -2, 18, -12); }
      line(ctx, INK, 6); line(ctx, p.c, 3.5);
      ellipse(ctx, 2, -9, 12, 9); fillInk(ctx, p.c, 1.6);
      circle(ctx, -9, -18, 7.5); fillInk(ctx, p.c, 1.6);
      poly(ctx, [-15, -22, -14, -30, -10, -24]); fillInk(ctx, p.c, 1.3);
      poly(ctx, [-8, -25, -4, -30, -3, -22]); fillInk(ctx, p.c, 1.3);
      circle(ctx, -12, -18, 1.3); fillFlat(ctx, INK);
      circle(ctx, -7, -18, 1.3); fillFlat(ctx, INK);
    },
  },
  star: {
    layer: 0,
    box: [-9, -9, 18, 18],
    palette: { c: ['#fff3c4', '#ffd36b', '#bfe3ff'] },
    edits: [],
    generic: ['missing', 'size', 'moved'],
    defaults: () => ({ c: '#fff3c4' }),
    draw(ctx, p) {
      glow(ctx, 0, 0, 14, p.c, 0.35);
      const pts = [];
      for (let i = 0; i < 10; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 3.4 : 8.5;
        pts.push(Math.cos(a) * r, Math.sin(a) * r);
      }
      poly(ctx, pts); fillInk(ctx, p.c, 1.2);
    },
  },
};
