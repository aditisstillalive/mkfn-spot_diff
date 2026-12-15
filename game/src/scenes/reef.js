// Coral Hollow: a reef under clear water. Light shafts from the surface, kelp and coral heads
// on the sand, schools of striped fish, drifting jellyfish, a sunken chest and a little submarine.

import { spawn, sortProps } from '../art/catalog.js';
import { INK, ellipse, fillFlat, fillInk, line, path, poly, rect, vgrad, shade } from '../art/ink.js';

const WATERS = [['#3fb8d8', '#1f7fa8', '#0f4f78'], ['#4fc8c0', '#1f8a9a', '#0f4a60'], ['#5a9ad8', '#2a5aa8', '#15306a']];

export function composeReef(rng) {
  const water = WATERS[rng.int(0, 2)];
  const props = [];
  const subX = rng.chance(0.5) ? rng.range(120, 220) : rng.range(420, 520);
  props.push(spawn('sub', subX, rng.range(110, 150), 1, rng, { flip: subX > 320 }));
  for (let i = 0; i < 3; i += 1) props.push(spawn('jelly', rng.range(40, 600), rng.range(40, 200), rng.range(0.85, 1.1), rng));
  for (let i = 0; i < 7; i += 1) props.push(spawn('fish', rng.range(30, 610), rng.range(170, 330), rng.range(0.8, 1.15), rng, { flip: rng.chance(0.5) }));
  for (let i = 0; i < 4; i += 1) props.push(spawn('bubbles', rng.range(30, 610), rng.range(200, 330), 1, rng));

  for (let i = 0; i < 6; i += 1) props.push(spawn('kelp', 30 + i * 112 + rng.range(-20, 20), 420 + rng.range(-6, 10), rng.range(0.9, 1.25), rng, { layer: 1 }));
  const coralX = rng.shuffle([70, 180, 300, 420, 540]);
  coralX.forEach((x) => props.push(spawn('coral', x + rng.range(-16, 16), 430 + rng.range(-6, 10), rng.range(0.9, 1.2), rng)));
  const bag = rng.shuffle(['chest', 'shell', 'shell', 'starfish', 'starfish', 'crab', 'crab', 'shell', 'starfish']);
  bag.forEach((t, i) => props.push(spawn(t, 36 + i * 68 + rng.range(-10, 10), 456 + rng.range(-8, 18), 1, rng, { flip: rng.chance(0.5) })));

  const rays = [];
  for (let i = 0; i < 5; i += 1) rays.push([rng.range(0, 600), rng.range(30, 70)]);
  const ripples = [];
  for (let i = 0; i < 20; i += 1) ripples.push([rng.range(0, 640), rng.range(410, 470), rng.range(14, 30)]);

  return {
    props: sortProps(props),
    backdrop(ctx) {
      ctx.fillStyle = vgrad(ctx, 0, 420, water);
      ctx.fillRect(0, 0, 640, 480);
      ctx.save(); ctx.globalAlpha = 0.16;
      for (const [x, w] of rays) { poly(ctx, [x, 0, x + w, 0, x + w * 2.4 + 40, 420, x + 40, 420]); fillFlat(ctx, '#ffffff'); }
      ctx.restore();
      for (let x = 0; x < 640; x += 40) { path(ctx, [x, 8, x + 20, 4, x + 40, 8]); line(ctx, 'rgba(255,255,255,0.5)', 2); }
      poly(ctx, [0, 330, 90, 300, 200, 320, 330, 296, 460, 316, 560, 300, 640, 312, 640, 420, 0, 420]); fillFlat(ctx, shade(water[2], 0.1));
      ctx.beginPath(); ctx.moveTo(0, 420); ctx.quadraticCurveTo(160, 396, 320, 412); ctx.quadraticCurveTo(480, 428, 640, 404); ctx.lineTo(640, 480); ctx.lineTo(0, 480); ctx.closePath(); fillInk(ctx, '#e8d4a0', 1.6);
      for (const [x, y, w] of ripples) { ellipse(ctx, x, y, w, 2.5); fillFlat(ctx, '#d4bc88'); }
    },
  };
}
