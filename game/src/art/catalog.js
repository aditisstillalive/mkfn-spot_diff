// The prop catalog: every paintable object type, how to place one, how to paint it and where
// each of its forgeable parts sits. A prop instance is plain data ({ t, x, y, s, flip, c, c2, n, v,
// hidden }), so the forger can copy a scene and change one field to make a difference.
//
// Type spec: { box: [x, y, w, h] in local units around the prop's base point, palette: { key:
// colours }, edits: [{ k: 'colour' | 'count' | 'shape', key, at: [x, y, w, h], min, max, n }],
// generic: kinds of whole-prop edits it allows (missing, moved, size, flip), defaults(rng),
// draw(ctx, p) in local units }.

import { COMMON_PROPS } from './props-common.js';
import { HARBOUR_PROPS } from './props-harbour.js';
import { MARKET_PROPS } from './props-market.js';
import { GARDEN_PROPS } from './props-garden.js';
import { ALPINE_PROPS } from './props-alpine.js';
import { REEF_PROPS } from './props-reef.js';
import { LOFT_PROPS } from './props-loft.js';

export const TYPES = { ...COMMON_PROPS, ...HARBOUR_PROPS, ...MARKET_PROPS, ...GARDEN_PROPS, ...ALPINE_PROPS, ...REEF_PROPS, ...LOFT_PROPS };

/** Places a prop of type `t` at (x, y), scale s, with fields drawn from the type's defaults then `over`. */
export function spawn(t, x, y, s, rng, over = {}) {
  const T = TYPES[t];
  if (!T) throw new Error(`unknown prop ${t}`);
  const base = { t, x, y, s, flip: false, hidden: false, layer: T.layer ?? 1 };
  return Object.assign(base, T.defaults ? T.defaults(rng) : {}, over);
}

/** Paints one prop (nothing when hidden). */
export function drawProp(ctx, p) {
  if (p.hidden) return;
  const T = TYPES[p.t];
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.flip ? -p.s : p.s, p.s);
  ctx.inkScale = p.s;
  T.draw(ctx, p);
  ctx.restore();
}

/** A local [x, y, w, h] box of prop `p` in scene coordinates. */
export function toScene(p, at) {
  const [lx, ly, lw, lh] = at;
  const x = p.flip ? p.x - (lx + lw) * p.s : p.x + lx * p.s;
  return [x, p.y + ly * p.s, lw * p.s, lh * p.s];
}

/** The whole prop's box in scene coordinates. */
export function propBox(p) {
  return toScene(p, TYPES[p.t].box);
}

/** Overlap area of two [x, y, w, h] boxes. */
export function overlapArea(a, b) {
  const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  return w > 0 && h > 0 ? w * h : 0;
}

/** The smallest box holding both. */
export function unionBox(a, b) {
  const x = Math.min(a[0], b[0]);
  const y = Math.min(a[1], b[1]);
  return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y];
}

/** Paints a whole scene: its backdrop, then every prop in layer then depth order. */
export function paintScene(ctx, scene, props) {
  ctx.save();
  ctx.inkScale = 1;
  scene.backdrop(ctx);
  for (const p of props) drawProp(ctx, p);
  ctx.inkScale = 1;
  if (scene.overlay) scene.overlay(ctx);
  ctx.restore();
}

/** Orders props for painting: by layer, then by base line so nearer things cover farther ones. */
export function sortProps(props) {
  return props.sort((a, b) => a.layer - b.layer || a.y - b.y);
}
