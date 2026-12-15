// The campaign: six districts of the city, each a theme with its own scene composer, and the
// cases inside them. Difficulty rises across the whole run: more differences, smaller parts,
// subtler colours, new kinds of edit (counts, sizes, mirror flips), and late cases where the
// forgery is printed back to front. A daily forgery draws a fresh case from the date.

import { mixSeed } from './rng.js';
import { composeHarbour } from './scenes/harbour.js';
import { composeMarket } from './scenes/market.js';
import { composeGarden } from './scenes/garden.js';
import { composeAlpine } from './scenes/alpine.js';
import { composeReef } from './scenes/reef.js';
import { composeLoft } from './scenes/loft.js';

export const DISTRICTS = [
  {
    id: 'harbour', name: 'Gullwick Harbour', accent: '#5fb0c8', compose: composeHarbour,
    blurb: 'Fishing postcards from the quay. The forger is new at this.',
    cases: ['The Dawn Catch', 'Lighthouse Keeper', 'Gulls Over Pier Nine', 'The Regatta Swindle'],
  },
  {
    id: 'market', name: 'Lantern Row', accent: '#ff9a4a', compose: composeMarket,
    blurb: 'Night-market cards, all lantern glow. Colours lie after dark.',
    cases: ['Moon-Kite Stall', 'Teapot Alley', 'The Paper Lantern Job', 'Midnight Ledger'],
  },
  {
    id: 'garden', name: 'Glasshouse Gardens', accent: '#8fcf5c', compose: composeGarden,
    blurb: 'Botanical prints. Petals counted, pots swapped, snails mirrored.',
    cases: ['Potting Bench', 'The Sunflower Census', 'Snail Mail', 'Greenhouse Heist'],
  },
  {
    id: 'alpine', name: 'Pinefold Peaks', accent: '#a8d0f0', compose: composeAlpine,
    blurb: 'Snowbound hamlet cards. Falling snow hides the small stuff.',
    cases: ['First Snowfall', 'The Woodpile Count', 'Deer at the Gate', 'Whiteout Proofs'],
  },
  {
    id: 'reef', name: 'Coral Hollow', accent: '#5fe0d0', compose: composeReef,
    blurb: 'Underwater prints. Fish turn, stripes multiply, the copy is mirrored.',
    cases: ['Shallow Water', 'The Striped School', 'Sunken Chest', 'The Mirror Tide'],
  },
  {
    id: 'loft', name: "Clockmaker's Loft", accent: '#e2ad4a', compose: composeLoft,
    blurb: 'The forger’s own workshop. Every hand on every clock is a suspect.',
    cases: ['Ticking Shelves', 'The Wrong Hour', 'Candle and Gear', 'The Master Forgery'],
  },
];

/** Case modifiers: rules a district's late cases add on top of the hunt. */
export const MODIFIERS = {
  mirror: { label: 'MIRROR PRINT', note: 'The forgery is printed back to front.' },
};

function makeCase(district, d, k, g, seed, title) {
  const count = Math.min(12, 6 + Math.floor(g * 0.5));
  const tier = Math.min(3, Math.floor(g / 5));
  return {
    id: `${district.id}-${k + 1}`,
    number: g + 1,
    label: `CASE ${g + 1} / 24`,
    district,
    districtIndex: d,
    title,
    seed,
    count,
    tier,
    modifier: d >= 3 && k >= 2 ? 'mirror' : null,
    time: Math.round(count * (15 - tier * 1.5) + 25),
  };
}

/** Every case in play order, with its difficulty already worked out. */
export const CASES = DISTRICTS.flatMap((district, d) => district.cases.map((title, k) => makeCase(district, d, k, d * 4 + k, mixSeed(d * 4 + k + 11, 0x5eed), title)));

/** Today's forgery: a fresh case from the date, in any district, at a hard tier. */
export function dailyCase(date = new Date()) {
  const day = date.getUTCFullYear() * 10000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
  const seed = mixSeed(day, 0xda11);
  const d = seed % DISTRICTS.length;
  const c = makeCase(DISTRICTS[d], d, 3, 14, seed, `Daily Forgery ${date.toISOString().slice(5, 10)}`);
  return { ...c, id: `daily-${day}`, number: 0, label: 'DAILY FORGERY', modifier: seed % 3 === 0 ? 'mirror' : null };
}
