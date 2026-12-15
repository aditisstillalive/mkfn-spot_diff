// The postcard finish: a fixed paper-grain texture and a soft vignette laid over both painted
// panels identically, so the grain itself never hides or creates a difference.

import { createRng } from '../rng.js';

let grain = null;

function grainTile() {
  if (grain) return grain;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  const rng = createRng(1234);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rng.next() - 0.5) * 90;
    img.data[i] = v;
    img.data[i + 1] = v * 0.96;
    img.data[i + 2] = v * 0.88;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  grain = c;
  return grain;
}

/** Lays grain and vignette over a painted scene of size w x h. */
export function finishPostcard(ctx, w, h) {
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = ctx.createPattern(grainTile(), 'repeat');
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.72);
  v.addColorStop(0, 'rgba(40,20,10,0)');
  v.addColorStop(1, 'rgba(40,20,10,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}
