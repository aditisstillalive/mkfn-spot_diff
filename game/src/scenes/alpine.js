// Pinefold Peaks: a snowed-in mountain hamlet. Peaks and falling snow behind, log cabins and
// firs on the slope, and a trodden yard of snowmen, sleds, woodpiles, fences and visiting deer.

import { spawn, sortProps } from '../art/catalog.js';
import { INK, circle, fillFlat, line, path, poly, rect, vgrad, shade } from '../art/ink.js';

const SKIES = [['#9cc8e8', '#d8ecf6', '#f4f8fb'], ['#3a4a7a', '#8a7aa8', '#e8b8a8'], ['#c8d8e8', '#e8eef4', '#f8f8f8']];

export function composeAlpine(rng) {
  const sky = SKIES[rng.int(0, 2)];
  const props = [];
  props.push(spawn('sun', rng.range(80, 560), rng.range(50, 90), 0.9, rng, { c: '#fff1c0' }));
  for (let i = 0; i < 2; i += 1) props.push(spawn('cloud', 140 + i * 330 + rng.range(-50, 50), rng.range(50, 110), rng.range(0.7, 0.9), rng));

  // Cabins on the slope, firs between them.
  const slots = rng.shuffle([70, 200, 330, 460, 580]);
  for (let i = 0; i < 3; i += 1) props.push(spawn('cabin', slots[i], 300 + rng.range(-10, 6), rng.range(0.85, 1), rng));
  for (let i = 3; i < 5; i += 1) props.push(spawn('fir', slots[i], 300, rng.range(1, 1.2), rng, { layer: 1 }));
  for (let i = 0; i < 5; i += 1) props.push(spawn('fir', rng.range(20, 620), rng.range(240, 262), rng.range(0.55, 0.7), rng, { layer: 0.5 }));

  // The yard in front.
  const bag = rng.shuffle(['snowman', 'snowman', 'sled', 'woodpile', 'fence', 'deer', 'mailbox', 'fir', 'lamppost', 'cat']);
  bag.forEach((t, i) => {
    const s = t === 'fir' ? 0.9 : 1;
    props.push(spawn(t, 34 + i * 64 + rng.range(-8, 8), 410 + rng.range(-12, 40), s, rng, { flip: rng.chance(0.5) }));
  });
  for (let i = 0; i < 4; i += 1) props.push(spawn(rng.pick(['snowman', 'woodpile', 'sled', 'mailbox']), 60 + i * 160 + rng.range(-30, 30), 352 + rng.range(-8, 8), 0.8, rng, { layer: 2.5, flip: rng.chance(0.5) }));
  for (let i = 0; i < 3; i += 1) props.push(spawn('robin', rng.range(40, 600), rng.range(150, 230), 1.1, rng, { flip: rng.chance(0.5) }));

  const flakes = [];
  for (let i = 0; i < 90; i += 1) flakes.push([rng.range(0, 640), rng.range(0, 480), rng.range(1, 2.6)]);
  const peaks = [];
  let px = -40;
  while (px < 680) { const w = rng.range(110, 170); peaks.push([px, w, rng.range(110, 170)]); px += w * 0.7; }

  return {
    props: sortProps(props),
    backdrop(ctx) {
      ctx.fillStyle = vgrad(ctx, 0, 300, sky);
      ctx.fillRect(0, 0, 640, 320);
      for (const [x, w, top] of peaks) {
        poly(ctx, [x, 280, x + w / 2, top, x + w, 280]); fillFlat(ctx, shade(sky[0], -0.28));
        poly(ctx, [x + w / 2 - w * 0.12, top + 26, x + w / 2, top, x + w / 2 + w * 0.12, top + 26, x + w / 2 + 6, top + 20, x + w / 2 - 4, top + 30]); fillFlat(ctx, '#f6f8fb');
      }
      ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(160, 250, 320, 280); ctx.quadraticCurveTo(480, 300, 640, 260); ctx.lineTo(640, 480); ctx.lineTo(0, 480); ctx.closePath();
      ctx.fillStyle = vgrad(ctx, 250, 480, ['#eef4fa', '#dbe6f0']); ctx.fill(); line(ctx, INK, 1.6);
      for (let i = 0; i < 6; i += 1) { path(ctx, [i * 120 - 20, 470, i * 120 + 50, 430]); line(ctx, '#c8d6e4', 3); }
    },
    overlay(ctx) {
      for (const [x, y, r] of flakes) { circle(ctx, x, y, r); fillFlat(ctx, 'rgba(255,255,255,0.85)'); }
    },
  };
}
