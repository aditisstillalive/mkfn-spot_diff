// Glasshouse Gardens: inside a sunlit glasshouse. Hanging baskets under the roof, a potting
// bench crowded with pots and seed packets, tall sunflowers and tomato canes, and a tiled floor
// where watering cans, snails and garden tools wait.

import { spawn, sortProps } from '../art/catalog.js';
import { INK, fillFlat, fillInk, line, path, poly, rect, vgrad, shade } from '../art/ink.js';

const LIGHTS = [
  ['#cfe8e0', '#e9f3dc', '#f6f0d8'],
  ['#d8e4f0', '#eef2e4', '#f8ead0'],
  ['#e8d8c0', '#f4e6cc', '#f8f0dc'],
];

export function composeGarden(rng) {
  const light = LIGHTS[rng.int(0, 2)];
  const props = [];

  for (let i = 0; i < 3; i += 1) props.push(spawn('basket', 110 + i * 210 + rng.range(-30, 30), 34, rng.range(0.9, 1.05), rng));
  for (let i = 0; i < 3; i += 1) props.push(spawn('butterfly', rng.range(40, 600), rng.range(130, 230), 1, rng, { flip: rng.chance(0.5) }));
  for (let i = 0; i < 3; i += 1) props.push(spawn('bee', rng.range(40, 600), rng.range(110, 260), 1, rng, { flip: rng.chance(0.5) }));

  // Tall plants along the back wall.
  const backX = rng.shuffle([60, 170, 470, 585]);
  props.push(spawn('sunflower', backX[0], 300, rng.range(0.95, 1.1), rng, { layer: 0.5 }));
  props.push(spawn('sunflower', backX[1], 300, rng.range(0.85, 1), rng, { layer: 0.5 }));
  props.push(spawn('tomatoes', backX[2], 300, 1, rng, { layer: 0.5 }));

  // The potting bench: pots and seed packets in a row.
  let x = 150 + rng.range(-10, 10);
  while (x < 500) {
    if (rng.chance(0.25)) props.push(spawn('seeds', x, 296, 1, rng));
    else props.push(spawn('potplant', x, 296, rng.range(0.85, 1), rng));
    x += rng.range(42, 52);
  }

  // The floor: big pots, a bird box, a watering can, tools, snails and a flower bed.
  const bag = rng.shuffle(['potplant', 'potplant', 'wateringcan', 'snail', 'snail', 'tool', 'tool', 'birdbox', 'cat']);
  bag.forEach((t, i) => {
    const s = t === 'potplant' ? 1.3 : 1;
    props.push(spawn(t, 40 + i * 70 + rng.range(-8, 8), 432 + rng.range(-6, 30), s, rng, { flip: rng.chance(0.5) }));
  });
  for (let i = 0; i < 6; i += 1) props.push(spawn('flower', 24 + i * 112 + rng.range(-14, 14), 474, 1, rng, { layer: 3.5 }));

  const glints = [];
  for (let i = 0; i < 9; i += 1) glints.push([rng.range(0, 640), rng.range(20, 260)]);

  return {
    props: sortProps(props),
    backdrop(ctx) {
      ctx.fillStyle = vgrad(ctx, 0, 330, light);
      ctx.fillRect(0, 0, 640, 340);
      poly(ctx, [0, 210, 120, 180, 260, 200, 400, 176, 520, 196, 640, 184, 640, 330, 0, 330]);
      fillFlat(ctx, shade(light[0], -0.18));
      ctx.save(); ctx.globalAlpha = 0.25;
      for (let i = 0; i < 4; i += 1) { poly(ctx, [100 + i * 150, 0, 160 + i * 150, 0, 60 + i * 150, 400, 0 + i * 150, 400]); fillFlat(ctx, '#ffffff'); }
      ctx.restore();
      for (let gx = 0; gx <= 640; gx += 80) { rect(ctx, gx - 3, 0, 6, 330); fillInk(ctx, '#f4f6f2', 1.2); }
      for (const gy of [20, 120, 220]) { rect(ctx, 0, gy - 3, 640, 6); fillInk(ctx, '#f4f6f2', 1.2); }
      for (const [gx, gy] of glints) { path(ctx, [gx, gy, gx + 14, gy - 14]); line(ctx, '#ffffff', 2); }
      rect(ctx, 0, 330, 640, 150); fillFlat(ctx, '#c9a98a');
      for (let ty = 338; ty < 480; ty += 28) for (let tx = (ty % 56 ? -24 : 0); tx < 640; tx += 48) { rect(ctx, tx + 1, ty, 46, 26); fillInk(ctx, '#d8bc9c', 1); }
      rect(ctx, 100, 296, 440, 12); fillInk(ctx, '#a9733f');
      for (const bx of [116, 320, 520]) { rect(ctx, bx - 4, 308, 8, 60); fillInk(ctx, '#8a5a34'); }
      rect(ctx, 104, 340, 432, 6); fillInk(ctx, '#8a5a34', 1.4);
      path(ctx, [0, 6, 640, 6]); line(ctx, INK, 2);
    },
  };
}
