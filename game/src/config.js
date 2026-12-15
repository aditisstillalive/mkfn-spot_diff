// Layout and tuning constants for Second Glance. The game draws in a fixed 1280x800 logical
// space that the canvas scales to fit; every scene is painted in its own 640x480 space and
// shown twice, once as the original postcard and once as the forger's copy.

export const VIEW = { width: 1280, height: 800 };
export const SCENE = { width: 640, height: 480 };

/** Where the two postcards sit on the play screen, in view pixels. */
export const PANEL_SCALE = 0.9375;
export const PANELS = [
  { x: 30, y: 104, w: SCENE.width * PANEL_SCALE, h: SCENE.height * PANEL_SCALE, label: 'ORIGINAL' },
  { x: 650, y: 104, w: SCENE.width * PANEL_SCALE, h: SCENE.height * PANEL_SCALE, label: 'SUSPECTED FORGERY' },
];

/** Hunt rules. Seconds unless named otherwise. */
export const RULES = {
  missPenalty: 5,
  findBonus: 3,
  comboWindow: 7,
  comboMax: 5,
  findPoints: 100,
  hintCharges: 3,
  hintCooldown: 6,
  hintLife: 7,
  lowTime: 15,
  misfireLimit: 3,
  misfireWindow: 2.5,
  misfireLock: 2,
  minRadius: 20,
};

/** The difference kinds the forger can make, with the tag the ledger shows. */
export const KIND_LABEL = {
  colour: 'COLOUR',
  missing: 'MISSING',
  shape: 'SHAPE',
  moved: 'MOVED',
  size: 'SIZE',
  flip: 'FLIPPED',
  count: 'COUNT',
};

export const SAVE_KEY = 'second-glance-save-v1';
export const STEP = 1 / 60;
