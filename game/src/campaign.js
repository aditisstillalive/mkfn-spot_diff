// The campaign: districts of the city, each a theme with its own scene composer, and the cases
// inside them. Difficulty rises across the whole run: more differences, smaller parts, subtler
// colours, then new kinds of edit (counts, sizes, mirror flips).

import { mixSeed } from './rng.js';
import { composeHarbour } from './scenes/harbour.js';
import { composeMarket } from './scenes/market.js';
import { composeGarden } from './scenes/garden.js';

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
];

/** Every case in play order, with its difficulty already worked out. */
export const CASES = DISTRICTS.flatMap((district, d) => district.cases.map((title, k) => {
  const g = d * 4 + k;
  const count = Math.min(10, 6 + Math.floor(g / 2));
  const tier = Math.min(3, Math.floor(g / 3));
  return {
    id: `${district.id}-${k + 1}`,
    number: g + 1,
    district,
    districtIndex: d,
    title,
    seed: mixSeed(g + 11, 0x5eed),
    count,
    tier,
    time: Math.round(count * (15 - tier * 1.5) + 25),
  };
}));

/** The total number of differences hidden across the whole campaign. */
export const TOTAL_DIFFERENCES = CASES.reduce((sum, c) => sum + c.count, 0);
