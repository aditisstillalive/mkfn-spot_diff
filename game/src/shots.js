// Screenshot staging behind ?shot=<name>: each one opens a real case and plays it forward with
// the game's own rules (marking real differences, missing, lighting the loupe) to a chosen moment,
// so the frame is the game's own render of that moment, the same on every run.

import { CASES } from './campaign.js';
import { stepHunt } from './hunt.js';
import { stepFx } from './fx.js';

/** Lets `dt` seconds pass the way the frame loop would: the clock, the streak window, the popups. */
function pass(screen, dt) {
  const h = screen.hunt;
  if (h.timeLeft - dt < 1) h.timeLeft = dt + 1;
  stepHunt(h, dt);
  stepFx(screen.fx, dt);
}

function play(screen, plan) {
  screen.intro = 0;
  for (const step of plan) {
    pass(screen, step.wait ?? 0);
    if (step.find !== undefined) {
      const h = screen.hunt;
      const d = h.diffs.filter((x) => !x.found)[step.find];
      screen.mark(d.cx, d.cy, step.panel ?? 1);
    }
    if (step.miss) screen.mark(step.miss[0], step.miss[1], 0);
    if (step.hint) screen.askHint();
  }
}

/** Sets `app` up on the named scene. */
export function stageShot(name, app, SCREENS) {
  app.audio.setMuted(true);
  const byId = (id) => CASES.find((c) => c.id === id);
  if (name === 'board') {
    // Cases 1-19 solved (14 and 19 are the ones shots 4 and 3 show), 20 open, the loft still sealed.
    const got = [3, 3, 2, 3, 2, 3, 1, 3, 2, 2, 1, 3, 2, 3, 2, 1, 3, 2, 2];
    CASES.slice(0, got.length).forEach((c, i) => { app.save.stars[c.id] = got[i]; });
    app.save.found = 186;
    app.screen = SCREENS.board(app);
    return;
  }
  if (name === 'title') { app.screen = SCREENS.title(app); return; }
  if (name === 'case') {
    // Any case by id, three differences in: for checking every district's scenes.
    const s = SCREENS.hunt(app, byId(new URLSearchParams(window.location.search).get('id')) ?? CASES[0]);
    play(s, [{ wait: 5, find: 0 }, { wait: 5, find: 0 }, { wait: 5, find: 0 }]);
    s.fx.items = [];
    app.screen = s;
    return;
  }
  if (name === 'results') {
    const s = SCREENS.hunt(app, byId('alpine-2'));
    play(s, s.hunt.diffs.map((_, i) => ({ wait: i === 3 ? 9 : 3.2, find: 0 })));
    app.screen = SCREENS.results(app, { def: s.def, hunt: s.hunt, file: s.file });
    app.screen.clock = 2;
    return;
  }
  if (name === 'late') {
    const s = SCREENS.hunt(app, byId('reef-3'));
    play(s, [{ wait: 20, find: 2 }, { wait: 9, find: 4 }, { wait: 6, find: 0 }, { wait: 30, miss: [40, 40] }, { wait: 14, find: 1 }]);
    s.hunt.timeLeft = 11.4;
    s.hunt.hintReadyAt = 0;
    play(s, [{ wait: 0.8, hint: true }]);
    // Aim the loupe at an open difference well clear of the inked rings, leaning to the middle.
    const found = s.hunt.diffs.filter((d) => d.found);
    const clearance = (d) => Math.min(...found.map((f) => Math.hypot(f.cx - d.cx, f.cy - d.cy)));
    const score = (d) => Math.min(clearance(d), 170) - 0.25 * Math.hypot(d.cx - 320, d.cy - 240);
    const open = s.hunt.diffs.filter((d) => !d.found).sort((a, b) => score(b) - score(a))[0];
    s.hunt.hint = { ...s.hunt.hint, diff: open.id, x: open.cx + 14, y: open.cy - 10 };
    pass(s, 1.2);
    s.hunt.timeLeft = 11.4;
    s.fx.items = [];
    app.keyboardFocus = true;
    s.cursor = { x: 470, y: 380 };
    app.screen = s;
    return;
  }
  // The cover: Lantern Row mid-hunt, four clean finds in a row (streak x4), the last ring still
  // drawing and its sparks still flying.
  const s = SCREENS.hunt(app, byId('market-3'));
  play(s, [{ wait: 14, find: 3 }, { wait: 4, find: 2 }, { wait: 3.5, find: 4, panel: 0 }, { wait: 2.5, find: 1 }]);
  pass(s, 0.3);
  // The HUD already shows the score and the x4 streak; popups over the card art would hide it.
  s.fx.items = s.fx.items.filter((it) => it.kind !== 'text');
  s.hunt.timeLeft = s.hunt.timeTotal * 0.42;
  // The twin crosshair, hovering near an unfound difference on both cards.
  const next = s.hunt.diffs.find((d) => !d.found);
  app.keyboardFocus = true;
  s.cursor = { x: next.cx - 40, y: next.cy + 30 };
  app.screen = s;
}
