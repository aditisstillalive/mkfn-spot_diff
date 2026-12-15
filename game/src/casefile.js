// Builds a case file: composes the case's scene from its seed, has the forger make the copy, and
// paints the original and the forgery onto two offscreen postcards (plus a thumbnail for the
// case board). Built once per case and cached.

import { SCENE } from './config.js';
import { createRng, mixSeed } from './rng.js';
import { paintScene } from './art/catalog.js';
import { finishPostcard } from './art/paper.js';
import { forge } from './forger.js';

/** Offscreen postcard resolution, as a multiple of the 640x480 scene. */
const CARD_SCALE = 1.5;
const cache = new Map();
const thumbs = new Map();

function paintCard(scene, props, scale) {
  const c = document.createElement('canvas');
  c.width = Math.round(SCENE.width * scale);
  c.height = Math.round(SCENE.height * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  paintScene(ctx, scene, props);
  finishPostcard(ctx, SCENE.width, SCENE.height);
  return c;
}

/** The scene and its forgery for case `def`: { scene, diffs, cards: [original, forgery], scale }. */
export function openCaseFile(def) {
  if (cache.has(def.id)) return cache.get(def.id);
  const scene = def.district.compose(createRng(def.seed));
  const forged = forge(scene.props, def.count, def.tier, createRng(mixSeed(def.seed, 77)));
  const file = {
    scene,
    diffs: forged.diffs,
    cards: [paintCard(scene, forged.left, CARD_SCALE), paintCard(scene, forged.right, CARD_SCALE)],
    scale: CARD_SCALE,
  };
  cache.set(def.id, file);
  return file;
}

/** A small painting of the case's original postcard for the case board. */
export function caseThumbnail(def, width) {
  const key = `${def.id}@${width}`;
  if (thumbs.has(key)) return thumbs.get(key);
  const scene = def.district.compose(createRng(def.seed));
  const card = paintCard(scene, scene.props, width / SCENE.width);
  thumbs.set(key, card);
  return card;
}
