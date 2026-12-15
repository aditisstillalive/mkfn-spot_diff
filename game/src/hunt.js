// The rules of one hunt: the countdown, marking a spot, misses and their time penalty, the
// streak multiplier, hint charges and the loupe, the misfire lock, and the verdict with stars.
// Pure state and rules: no drawing, no sound.

import { RULES } from './config.js';

export function createHunt(def, diffs) {
  return {
    def,
    diffs: diffs.map((d) => ({ ...d, found: false, foundAt: 0, hinted: false, order: 0 })),
    t: 0,
    timeTotal: def.time,
    timeLeft: def.time,
    status: 'play',
    score: 0,
    misses: 0,
    clicks: 0,
    combo: 0,
    bestCombo: 0,
    lastFind: -99,
    hints: RULES.hintCharges,
    hintsUsed: 0,
    hintReadyAt: 0,
    hint: null,
    misfires: [],
    lockedUntil: 0,
    stars: 0,
    bonus: 0,
  };
}

/** True when scene point (x, y) lands on difference `d`: inside its padded box, or near its centre. */
export function hitsDifference(d, x, y) {
  const pad = 8;
  const [bx, by, bw, bh] = d.box;
  if (x >= bx - pad && x <= bx + bw + pad && y >= by - pad && y <= by + bh + pad) return true;
  return Math.hypot(x - d.cx, y - d.cy) <= RULES.minRadius;
}

export const remaining = (h) => h.diffs.filter((d) => !d.found).length;
export const foundCount = (h) => h.diffs.length - remaining(h);

/** Advances the clock; returns 'lost' the moment time runs out. */
export function stepHunt(h, dt) {
  if (h.status !== 'play') return null;
  h.t += dt;
  h.timeLeft = Math.max(0, h.timeLeft - dt);
  if (h.hint && h.t - h.hint.t0 > RULES.hintLife) h.hint = null;
  if (h.combo > 0 && h.t - h.lastFind > RULES.comboWindow) h.combo = 0;
  if (h.timeLeft <= 0) {
    h.status = 'lost';
    h.hint = null;
    return 'lost';
  }
  return null;
}

/**
 * Marks scene point (x, y). Returns { result: 'find' | 'repeat' | 'miss' | 'locked', diff, points,
 * bonusHint, won }.
 */
export function markSpot(h, x, y) {
  if (h.status !== 'play') return { result: 'locked' };
  if (h.t < h.lockedUntil) return { result: 'locked' };
  h.clicks += 1;
  // Where hit areas overlap, an unfound difference wins over one already marked.
  const hits = h.diffs.filter((d) => hitsDifference(d, x, y));
  const diff = hits.find((d) => !d.found) ?? hits[0];
  if (diff && diff.found) return { result: 'repeat', diff };
  if (diff) {
    diff.found = true;
    diff.foundAt = h.t;
    diff.order = foundCount(h);
    h.combo = h.t - h.lastFind <= RULES.comboWindow ? Math.min(RULES.comboMax, h.combo + 1) : 1;
    h.bestCombo = Math.max(h.bestCombo, h.combo);
    h.lastFind = h.t;
    const points = Math.round((RULES.findPoints * h.combo) / (diff.hinted ? 2 : 1));
    h.score += points;
    h.timeLeft = Math.min(h.timeTotal, h.timeLeft + RULES.findBonus);
    let bonusHint = false;
    if (h.combo === 4 && h.hints < 5) {
      h.hints += 1;
      bonusHint = true;
    }
    if (h.hint && h.hint.diff === diff.id) h.hint = null;
    const won = remaining(h) === 0;
    if (won) finishHunt(h);
    return { result: 'find', diff, points, bonusHint, won };
  }
  h.misses += 1;
  h.combo = 0;
  h.timeLeft = Math.max(0, h.timeLeft - RULES.missPenalty);
  h.misfires = h.misfires.filter((t) => h.t - t < RULES.misfireWindow);
  h.misfires.push(h.t);
  let locked = false;
  if (h.misfires.length >= RULES.misfireLimit) {
    h.lockedUntil = h.t + RULES.misfireLock;
    h.misfires = [];
    locked = true;
  }
  return { result: 'miss', locked };
}

/** Lights the loupe over an unfound difference. Returns 'ok', 'empty', 'cooldown' or 'showing'. */
export function useHint(h, rng) {
  if (h.status !== 'play') return 'empty';
  if (h.hint) return 'showing';
  if (h.hints <= 0) return 'empty';
  if (h.t < h.hintReadyAt) return 'cooldown';
  const open = h.diffs.filter((d) => !d.found);
  if (open.length === 0) return 'empty';
  const d = open[Math.floor(rng.next() * open.length)];
  const a = rng.next() * Math.PI * 2;
  const off = 10 + rng.next() * 22;
  h.hint = { diff: d.id, x: d.cx + Math.cos(a) * off, y: d.cy + Math.sin(a) * off, t0: h.t };
  d.hinted = true;
  h.hints -= 1;
  h.hintsUsed += 1;
  h.hintReadyAt = h.t + RULES.hintCooldown;
  return 'ok';
}

/** The loupe's radius in scene px: it starts wide and closes in on the spot. */
export function hintRadius(h) {
  if (!h.hint) return 0;
  const k = Math.min(1, (h.t - h.hint.t0) / 2.2);
  return 130 - (130 - 48) * (1 - (1 - k) ** 3);
}

function finishHunt(h) {
  h.status = 'won';
  h.hint = null;
  const share = h.timeLeft / h.timeTotal;
  h.bonus = Math.round(h.timeLeft * 10) + (h.misses === 0 ? 500 : 0);
  h.score += h.bonus;
  h.stars = 1 + (share >= 0.35 ? 1 : 0) + (h.misses <= 2 && h.hintsUsed <= 1 ? 1 : 0);
}

/** Share of clicks that found something, as a whole percent. */
export function accuracy(h) {
  const finds = foundCount(h);
  return h.clicks === 0 ? 100 : Math.round((finds / Math.max(1, finds + h.misses)) * 100);
}
