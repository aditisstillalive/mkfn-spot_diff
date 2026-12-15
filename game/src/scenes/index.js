// The scene library: every district's composer by scene id, and every prop set registered with
// the catalog. Imported once at boot, after the game's rules and screens.

import { composeHarbour } from './harbour.js';
import { composeMarket } from './market.js';
import { composeGarden } from './garden.js';
import { composeAlpine } from './alpine.js';
import { composeReef } from './reef.js';
import { composeLoft } from './loft.js';
import { registerProps } from '../art/catalog.js';
import { COMMON_PROPS } from '../art/props-common.js';
import { HARBOUR_PROPS } from '../art/props-harbour.js';
import { MARKET_PROPS } from '../art/props-market.js';
import { GARDEN_PROPS } from '../art/props-garden.js';
import { ALPINE_PROPS } from '../art/props-alpine.js';
import { REEF_PROPS } from '../art/props-reef.js';
import { LOFT_PROPS } from '../art/props-loft.js';

registerProps(COMMON_PROPS, HARBOUR_PROPS, MARKET_PROPS, GARDEN_PROPS, ALPINE_PROPS, REEF_PROPS, LOFT_PROPS);

/** Scene composers by district scene id: each takes a seeded rng and returns { props, backdrop, overlay? }. */
export const SCENE_COMPOSERS = {
  harbour: composeHarbour,
  market: composeMarket,
  garden: composeGarden,
  alpine: composeAlpine,
  reef: composeReef,
  loft: composeLoft,
};
