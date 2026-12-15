// Progress kept in localStorage: stars and best score per case, total differences found, and the
// sound setting. Storage may be off (private windows); the game then remembers this visit only.

import { SAVE_KEY } from './config.js';
import { CASES } from './campaign.js';

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) return { stars: {}, best: {}, found: 0, muted: false, ...JSON.parse(raw) };
  } catch {
    // fall through to a fresh save
  }
  return { stars: {}, best: {}, found: 0, muted: false };
}

export function writeSave(save) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // storage off: keep the in-memory save
  }
}

/** Records a finished case; returns true when it beat the best score. */
export function recordCase(save, caseId, stars, score, found) {
  save.found += found;
  save.stars[caseId] = Math.max(save.stars[caseId] ?? 0, stars);
  const better = score > (save.best[caseId] ?? 0);
  if (better) save.best[caseId] = score;
  writeSave(save);
  return better;
}

/** A case is open once the case before it has at least one star. */
export function isUnlocked(save, index) {
  return index === 0 || (save.stars[CASES[index - 1].id] ?? 0) > 0;
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}
