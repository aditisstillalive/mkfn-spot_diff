// The forger: takes a composed scene and makes the copy with N fair differences. It lists every
// possible edit (a part's colour, a count of windows or fruit, a shape variant, or a whole prop
// gone, moved, resized or mirrored), drops edits that are too small for the case's tier or covered
// by props painted on top, then picks a varied, non-overlapping set and applies them.

import { RULES } from './config.js';
import { TYPES, overlapArea, propBox, toScene, unionBox } from './art/catalog.js';

/** What a tier of case allows: the kinds of edit and the smallest part (scene px) worth hiding. */
export const TIER_RULES = [
  { kinds: ['colour', 'missing', 'shape', 'moved'], minSide: 24, subtle: false },
  { kinds: ['colour', 'missing', 'shape', 'moved', 'size', 'count'], minSide: 18, subtle: false },
  { kinds: ['colour', 'missing', 'shape', 'moved', 'size', 'count', 'flip'], minSide: 14, subtle: true },
  { kinds: ['colour', 'missing', 'shape', 'moved', 'size', 'count', 'flip'], minSide: 11, subtle: true },
];

function colourDistance(a, b) {
  const x = Number.parseInt(a.slice(1), 16);
  const y = Number.parseInt(b.slice(1), 16);
  const d = (s) => ((x >> s) & 255) - ((y >> s) & 255);
  return Math.hypot(d(16), d(8), d(0));
}

/** Applies one edit to a copy of prop `p`; returns the copy, or null when the edit cannot apply. */
function applyEdit(p, cand, rng, tier) {
  const T = TYPES[p.t];
  const q = { ...p };
  const e = cand.edit;
  switch (cand.kind) {
    case 'colour': {
      const options = (T.palette?.[e.key] ?? []).filter((c) => colourDistance(c, p[e.key]) > 60);
      if (options.length === 0) return null;
      if (tier.subtle) q[e.key] = rng.pick(options);
      else q[e.key] = options.reduce((best, c) => (colourDistance(c, p[e.key]) > colourDistance(best, p[e.key]) ? c : best));
      return q;
    }
    case 'count': {
      const up = p[e.key] < e.max;
      const down = p[e.key] > e.min;
      if (!up && !down) return null;
      q[e.key] = p[e.key] + (up && (!down || rng.chance(0.5)) ? 1 : -1);
      return q;
    }
    case 'shape':
      q[e.key] = (p[e.key] + 1 + rng.int(0, e.n - 2)) % e.n;
      return q;
    case 'missing':
      q.hidden = true;
      return q;
    case 'moved':
      q.x = p.x + rng.pick([-1, 1]) * rng.range(22, 34);
      q.y = p.y + rng.range(-4, 4);
      return q;
    case 'size':
      q.s = p.s * rng.pick([1.32, 0.7]);
      return q;
    case 'flip':
      q.flip = !p.flip;
      return q;
    default:
      return null;
  }
}

/** Every edit the scene allows, each with the scene box a player must click. */
function listCandidates(props, tier) {
  const out = [];
  props.forEach((p, i) => {
    const T = TYPES[p.t];
    const edits = [...(T.edits ?? []).map((e) => ({ kind: e.k, edit: e })), ...(T.generic ?? []).map((k) => ({ kind: k, edit: null }))];
    for (const c of edits) {
      if (!tier.kinds.includes(c.kind)) continue;
      const box = c.edit ? toScene(p, c.edit.at) : propBox(p);
      out.push({ i, kind: c.kind, edit: c.edit, box });
    }
  });
  return out;
}

/** True when props painted after prop i cover too much of `box`. */
function covered(props, i, box) {
  const area = box[2] * box[3];
  let hidden = 0;
  for (let j = i + 1; j < props.length; j += 1) {
    if (props[j].hidden) continue;
    hidden += overlapArea(box, propBox(props[j]));
  }
  return hidden / area > 0.22;
}

function grow(box, pad) {
  return [box[0] - pad, box[1] - pad, box[2] + pad * 2, box[3] + pad * 2];
}

/**
 * Forges `count` differences into a copy of `props`. Returns { left, right, diffs } where each diff
 * is { id, kind, box: [x, y, w, h], cx, cy, side } in scene coordinates.
 */
export function forge(props, count, tierIndex, rng) {
  const tier = TIER_RULES[Math.min(tierIndex, TIER_RULES.length - 1)];
  const left = props.map((p) => ({ ...p }));
  const right = props.map((p) => ({ ...p }));
  const pool = listCandidates(props, tier).filter((c) => {
    const [x, y, w, h] = c.box;
    if (Math.min(w, h) < tier.minSide) return false;
    if (x + w / 2 < 14 || x + w / 2 > 626 || y + h / 2 < 14 || y + h / 2 > 466) return false;
    return !covered(props, c.i, c.box);
  });
  const byKind = new Map();
  for (const c of rng.shuffle(pool)) {
    if (!byKind.has(c.kind)) byKind.set(c.kind, []);
    byKind.get(c.kind).push(c);
  }
  if (tier.subtle) for (const list of byKind.values()) list.sort((a, b) => a.box[2] * a.box[3] * rng.range(0.6, 1.4) - b.box[2] * b.box[3] * rng.range(0.6, 1.4));

  const diffs = [];
  const usedProps = new Set();
  let kinds = rng.shuffle([...byKind.keys()]);
  let guard = 0;
  while (diffs.length < count && kinds.length > 0 && guard < 400) {
    guard += 1;
    const kind = kinds[guard % kinds.length];
    const list = byKind.get(kind);
    const cand = list.shift();
    if (list.length === 0) kinds = kinds.filter((k) => k !== kind);
    if (!cand || usedProps.has(cand.i)) continue;
    const side = cand.kind === 'missing' && rng.chance(0.4) ? 'left' : 'right';
    const edited = applyEdit(props[cand.i], cand, rng, tier);
    if (!edited) continue;
    let box = cand.box;
    if (cand.kind === 'moved' || cand.kind === 'size') box = unionBox(box, propBox(edited));
    if (box[0] < 4 || box[1] < 4 || box[0] + box[2] > 636 || box[1] + box[3] > 476) continue;
    const padded = grow(box, 10);
    if (diffs.some((d) => overlapArea(padded, grow(d.box, 10)) > 0)) continue;
    usedProps.add(cand.i);
    (side === 'left' ? left : right)[cand.i] = edited;
    diffs.push({ id: diffs.length, kind: cand.kind, box, cx: box[0] + box[2] / 2, cy: box[1] + box[3] / 2, side, prop: props[cand.i].t });
  }
  return { left, right, diffs };
}

/** True when scene point (x, y) lands on difference `d`: inside its padded box, or near its centre. */
export function hitsDifference(d, x, y) {
  const pad = 8;
  const [bx, by, bw, bh] = d.box;
  if (x >= bx - pad && x <= bx + bw + pad && y >= by - pad && y <= by + bh + pad) return true;
  return Math.hypot(x - d.cx, y - d.cy) <= RULES.minRadius;
}
