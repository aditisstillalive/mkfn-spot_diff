// Lantern Row: a night market under strung paper lanterns. Three striped stalls with goods on
// their counters, kites over the rooftops, the moon, and a cobbled street of cats and palms.

import { spawn, sortProps } from '../art/catalog.js';
import { INK, circle, ellipse, fillFlat, fillInk, glow, line, rect, vgrad, shade } from '../art/ink.js';

const NIGHTS = [
  ['#0f1838', '#2b2a5e', '#6a3a6e'],
  ['#0b1f2e', '#1f4a5e', '#5a4a6e'],
  ['#1a1030', '#3e2050', '#8a4a50'],
];

export function composeMarket(rng) {
  const night = NIGHTS[rng.int(0, 2)];
  const props = [];
  props.push(spawn('moon', rng.range(60, 580), rng.range(46, 80), 1, rng));
  for (let i = 0; i < 5; i += 1) props.push(spawn('star', rng.range(20, 620), rng.range(20, 150), rng.range(0.6, 1), rng));
  for (let i = 0; i < 2; i += 1) props.push(spawn('kite', 140 + i * 320 + rng.range(-60, 60), rng.range(70, 120), rng.range(0.85, 1), rng, { flip: rng.chance(0.5) }));

  // Two wires of lanterns, sagging between the rooftops.
  const wires = [[0, 150, 640, 150, 55], [0, 196, 640, 190, 35]];
  wires.forEach(([x0, y0, x1, y1, sag], w) => {
    const count = w === 0 ? 7 : 6;
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5 + (w === 1 ? 0.25 : 0)) / count;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
      props.push(spawn('lantern', x, y, rng.range(0.8, 1), rng));
    }
  });

  // The stalls and what is on their counters.
  const stallX = [112, 320, 528];
  stallX.forEach((sx, i) => {
    props.push(spawn('stall', sx, 352, 1, rng));
    const goods = rng.shuffle(['fruitbasket', 'jars', 'teapot', 'fruitbasket', 'jars']);
    props.push(spawn(goods[0], sx - 46, 298, 1, rng));
    props.push(spawn(goods[1], sx + 46, 298, 1, rng));
    props.push(spawn('sign', sx, 286, 0.9, rng, { layer: 2.5 }));
    if (i !== 1) props.push(spawn('lamppost', sx + (i === 0 ? 96 : -96), 372, 1, rng, { lit: true }));
  });

  // The street in front.
  const bag = rng.shuffle(['palm', 'palm', 'cat', 'cat', 'crate', 'crate', 'barrel', 'fruitbasket', 'teapot']);
  bag.forEach((t, i) => {
    props.push(spawn(t, 36 + i * 70 + rng.range(-10, 10), 440 + rng.range(-10, 26), 1.05, rng, { flip: rng.chance(0.5) }));
  });

  const skyStars = [];
  for (let i = 0; i < 70; i += 1) skyStars.push([rng.range(0, 640), rng.range(0, 210), rng.range(0.6, 1.6)]);
  const roofs = [];
  let rx = -10;
  while (rx < 650) { const w = rng.range(50, 90); roofs.push([rx, w, rng.range(150, 215), rng.chance(0.5)]); rx += w; }
  const cobbles = [];
  for (let r = 0; r < 7; r += 1) for (let c = 0; c < 22; c += 1) cobbles.push([c * 30 + (r % 2) * 15 + rng.range(-3, 3), 366 + r * 17 + r * r * 0.6, 12 + r]);

  return {
    props: sortProps(props),
    backdrop(ctx) {
      ctx.fillStyle = vgrad(ctx, 0, 300, night);
      ctx.fillRect(0, 0, 640, 360);
      for (const [x, y, r] of skyStars) { circle(ctx, x, y, r); fillFlat(ctx, '#fff3c4'); }
      for (const [x, w, top, peak] of roofs) {
        ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x, top);
        if (peak) ctx.lineTo(x + w / 2, top - 24);
        ctx.lineTo(x + w, top); ctx.lineTo(x + w, 360); ctx.closePath();
        fillFlat(ctx, shade(night[0], 0.08));
        for (let wy = top + 14; wy < 330; wy += 28) for (let wx = x + 10; wx < x + w - 14; wx += 22) if (((wx * 7 + wy * 3) | 0) % 5 < 2) { rect(ctx, wx, wy, 9, 12); fillFlat(ctx, '#f7c76a'); }
      }
      glow(ctx, 320, 330, 340, '#ff9a4a', 0.25);
      for (const [x0, y0, x1, y1, sag] of [[0, 150, 640, 150, 55], [0, 196, 640, 190, 35]]) {
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(320, (y0 + y1) / 2 + sag * 2, x1, y1); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      }
      rect(ctx, 0, 352, 640, 128); fillFlat(ctx, '#3a2f3a');
      for (const [x, y, w] of cobbles) { ellipse(ctx, x, y, w * 0.55, w * 0.3); fillInk(ctx, '#584656', 1); }
      rect(ctx, 0, 350, 640, 5); fillInk(ctx, '#6a5a5a', 1.4);
      ctx.fillStyle = 'rgba(255,170,90,0.08)';
      ctx.fillRect(0, 0, 640, 480);
      line(ctx, INK, 1);
    },
  };
}
