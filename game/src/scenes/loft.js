// Clockmaker's Loft: a cluttered attic workshop by night. A round window on the moon, clocks,
// gears and frames on the papered wall, shelves of books, and a workbench of lamps, teacups,
// candles, a globe, an hourglass and a wind-up robot.

import { spawn, sortProps } from '../art/catalog.js';
import { INK, circle, fillFlat, fillInk, glow, line, path, poly, rect, vgrad, shade } from '../art/ink.js';

const PAPERS = [['#5a3a4a', '#6a4a52'], ['#2f4a4a', '#3a5a56'], ['#4a3a2a', '#5a4a36']];

export function composeLoft(rng) {
  const paper = PAPERS[rng.int(0, 2)];
  const winX = rng.pick([110, 320, 530]);
  const props = [];

  // The wall: clocks, gears and frames anywhere the window is not.
  const wallSpots = rng.shuffle([[90, 70], [200, 110], [320, 66], [440, 112], [550, 70], [150, 30], [480, 34], [380, 150], [250, 160]])
    .filter(([x, y]) => Math.abs(x - winX) > 90 || y > 150);
  const wallTypes = rng.shuffle(['clock', 'clock', 'clock', 'gear', 'gear', 'frame', 'frame']);
  const wallTypes2 = [...wallTypes, 'clock', 'gear'];
  wallSpots.forEach(([x, y], i) => props.push(spawn(wallTypes2[i % wallTypes2.length], x + rng.range(-10, 10), y + rng.range(-6, 6), rng.range(0.8, 1.0), rng)));

  // Two shelves of books.
  for (const [sx, sy] of [[60, 222], [470, 222]]) {
    let x = sx;
    for (let i = 0; i < 2; i += 1) { props.push(spawn('books', x + 36, sy, 1, rng)); x += 80; }
  }

  // The workbench.
  const bench = rng.shuffle(['desklamp', 'globe', 'teacup', 'candle', 'hourglass', 'robot', 'teacup', 'candle', 'potplant']);
  bench.forEach((t, i) => props.push(spawn(t, 40 + i * 70 + rng.range(-8, 8), 354, t === 'potplant' ? 0.85 : 1, rng, { flip: rng.chance(0.5) })));
  const floor = rng.shuffle(['cat', 'books', 'robot', 'clock', 'globe', 'candle', 'potplant']);
  floor.forEach((t, i) => props.push(spawn(t, 50 + i * 90 + rng.range(-14, 14), t === 'clock' ? 440 : 466 + rng.range(-4, 8), t === 'clock' ? 0.8 : 1, rng, { flip: rng.chance(0.5) })));
  for (const x of [120, 530]) props.push(spawn('teacup', x + rng.range(-30, 30), 222, 0.9, rng, { layer: 2.5 }));

  const stars = [];
  for (let i = 0; i < 14; i += 1) stars.push([rng.range(-46, 46), rng.range(-46, 46)]);

  return {
    props: sortProps(props),
    backdrop(ctx) {
      ctx.fillStyle = vgrad(ctx, 0, 380, paper);
      ctx.fillRect(0, 0, 640, 380);
      for (let x = 20; x < 640; x += 40) for (let y = 20; y < 370; y += 40) { circle(ctx, x + ((y / 40) % 2) * 20, y, 3); fillFlat(ctx, shade(paper[0], 0.12)); }
      circle(ctx, winX, 70, 56); fillInk(ctx, '#5a3a2a', 2);
      ctx.save(); circle(ctx, winX, 70, 48); ctx.clip();
      ctx.fillStyle = vgrad(ctx, 20, 120, ['#101838', '#2a3a6a']); ctx.fillRect(winX - 50, 20, 100, 100);
      for (const [x, y] of stars) { circle(ctx, winX + x, 70 + y, 1.3); fillFlat(ctx, '#fff3c4'); }
      circle(ctx, winX + 18, 54, 12); fillFlat(ctx, '#fbf3d5');
      ctx.restore();
      path(ctx, [winX - 48, 70, winX + 48, 70]); line(ctx, '#5a3a2a', 5); path(ctx, [winX, 22, winX, 118]); line(ctx, '#5a3a2a', 5);
      for (const [sx, sy] of [[60, 222], [470, 222]]) { rect(ctx, sx - 4, sy, 168, 8); fillInk(ctx, '#7d5130', 1.6); poly(ctx, [sx + 6, sy + 8, sx + 16, sy + 8, sx + 6, sy + 24]); fillInk(ctx, '#6b4128', 1.2); poly(ctx, [sx + 154, sy + 8, sx + 144, sy + 8, sx + 154, sy + 24]); fillInk(ctx, '#6b4128', 1.2); }
      rect(ctx, 0, 354, 640, 26); fillInk(ctx, '#8a5a34', 2);
      path(ctx, [0, 362, 640, 362]); line(ctx, shade('#8a5a34', 0.25), 2);
      rect(ctx, 0, 380, 640, 100); fillFlat(ctx, '#3a2a22');
      for (let x = 0; x < 640; x += 64) { path(ctx, [x, 380, x - 30, 480]); line(ctx, '#2a1e18', 2); }
      glow(ctx, 320, 300, 300, '#ffc070', 0.18);
    },
  };
}
