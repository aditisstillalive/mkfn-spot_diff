// Gullwick Harbour: a fishing quay at dawn, noon or dusk. Terraced houses and a lighthouse on
// the far shore, sailboats and buoys on the water, a stone quay crowded with crates and barrels.

import { spawn, sortProps } from '../art/catalog.js';
import { INK, fillFlat, fillInk, line, path, poly, rect, vgrad, shade } from '../art/ink.js';

const SKIES = [
  ['#f7c9a0', '#f4e3c3', '#bfe0e4'],
  ['#8cc4e8', '#c8e6f2', '#eef6f4'],
  ['#5b4b8a', '#d0708a', '#f2b27a'],
];
const SEAS = [['#4f9ab0', '#2c6f8a'], ['#3f93c2', '#245f8f'], ['#4a5f8f', '#2b3a66']];

export function composeHarbour(rng) {
  const mood = rng.int(0, 2);
  const sky = SKIES[mood];
  const sea = SEAS[mood];
  const lightRight = rng.chance(0.5);
  const props = [];

  props.push(spawn('sun', rng.range(lightRight ? 90 : 340, lightRight ? 300 : 560), rng.range(60, 110), 1, rng, { c: mood === 2 ? '#ff9b6b' : '#ffd36b' }));
  for (let i = 0; i < 3; i += 1) props.push(spawn('cloud', 90 + i * 200 + rng.range(-40, 40), rng.range(50, 130), rng.range(0.7, 1), rng));
  for (let i = 0; i < 4; i += 1) props.push(spawn('gull', rng.range(40, 600), rng.range(60, 200), rng.range(0.9, 1.2), rng, { flip: rng.chance(0.5) }));

  // The far shore: a terrace of houses and the lighthouse on its rock.
  const lx = lightRight ? rng.range(540, 580) : rng.range(60, 100);
  props.push(spawn('lighthouse', lx, 282, 1, rng));
  let x = lightRight ? 40 : 170;
  const end = lightRight ? 470 : 610;
  while (x < end) {
    const s = rng.range(0.72, 0.92);
    if (rng.chance(0.22)) props.push(spawn('tree', x, 266, s, rng, { layer: 0.5 }));
    else props.push(spawn('house', x, 268 + rng.range(-2, 2), s, rng));
    x += 76 * s + rng.range(2, 8);
  }

  // The water: sailboats spread across it, a rowboat or two and the buoys.
  const lanes = rng.shuffle([90, 230, 380, 520]);
  for (let i = 0; i < 3; i += 1) props.push(spawn('sailboat', lanes[i] + rng.range(-20, 20), rng.range(330, 368), rng.range(0.78, 0.95), rng, { flip: rng.chance(0.5) }));
  props.push(spawn('rowboat', lanes[3] + rng.range(-20, 20), rng.range(380, 392), 1, rng, { flip: rng.chance(0.5) }));
  for (let i = 0; i < 3; i += 1) props.push(spawn('buoy', rng.range(40, 600), rng.range(300, 330), 1, rng));

  // The quay: a row of slots, each holding one piece of harbour clutter.
  const bag = rng.shuffle(['crate', 'crate', 'crate', 'barrel', 'barrel', 'lifering', 'anchor', 'bollard', 'lamppost', 'lamppost', 'cat', 'pennant']);
  bag.forEach((t, i) => {
    const sx = 30 + i * 50 + rng.range(-6, 6);
    const y = 452 + rng.range(-8, 12);
    props.push(spawn(t, sx, y, t === 'crate' || t === 'barrel' ? rng.range(0.95, 1.15) : 1, rng, { flip: rng.chance(0.5) }));
  });

  const waves = [];
  for (let i = 0; i < 26; i += 1) waves.push([rng.range(0, 640), rng.range(290, 400), rng.range(10, 26)]);
  const stones = [];
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 12; c += 1) stones.push([c * 56 + (r % 2) * 28 - 20, 414 + r * 22]);

  return {
    props: sortProps(props),
    backdrop(ctx) {
      ctx.fillStyle = vgrad(ctx, 0, 270, sky);
      ctx.fillRect(0, 0, 640, 290);
      poly(ctx, [0, 262, 80, 226, 170, 244, 260, 214, 380, 238, 470, 220, 560, 236, 640, 222, 640, 270, 0, 270]);
      fillFlat(ctx, shade(sky[0], -0.25));
      rect(ctx, 0, 262, 640, 12); fillFlat(ctx, '#c9b48a');
      ctx.fillStyle = vgrad(ctx, 272, 410, sea);
      ctx.fillRect(0, 272, 640, 140);
      for (const [wx, wy, ww] of waves) { path(ctx, [wx, wy, wx + ww / 2, wy - 3, wx + ww, wy]); line(ctx, shade(sea[0], 0.35), 1.6); }
      rect(ctx, 0, 404, 640, 76); fillFlat(ctx, '#a89c8a');
      for (const [sx, sy] of stones) { rect(ctx, sx + 2, sy, 52, 19); fillInk(ctx, '#b9ad98', 1); }
      rect(ctx, 0, 400, 640, 8); fillInk(ctx, '#8a7f70', 1.5);
      path(ctx, [0, 272, 640, 272]); line(ctx, INK, 1.5);
    },
  };
}
