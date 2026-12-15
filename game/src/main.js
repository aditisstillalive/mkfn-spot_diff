// Boot and the loop: fits the 1280x800 view to the window, routes between the title, case
// board, hunt and results screens, hands clicks and keys to the screen (buttons get mouse hover
// and keyboard focus), and steps everything once per frame.
//
// ?shot=<name> stages a fixed scene for a screenshot instead (see shots.js).

import { VIEW } from './config.js';
import { installScenes } from './casefile.js';
import { createHuntScreen } from './screens/hunt-screen.js';
import { createResultsScreen } from './screens/results-screen.js';
import { createBoardScreen } from './screens/board-screen.js';
import { createTitleScreen } from './screens/title-screen.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { loadSave, writeSave } from './save.js';
import { stageShot } from './shots.js';
import { SCENE_COMPOSERS } from './scenes/index.js';

installScenes(SCENE_COMPOSERS);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let fit = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  fit = { scale, dpr, ox: (window.innerWidth - VIEW.width * scale) / 2, oy: (window.innerHeight - VIEW.height * scale) / 2 };
}
window.addEventListener('resize', resize);
resize();

const toView = (cx, cy) => ({ x: (cx - fit.ox) / fit.scale, y: (cy - fit.oy) / fit.scale });

const SCREENS = { title: createTitleScreen, board: createBoardScreen, hunt: createHuntScreen, results: createResultsScreen };

const app = {
  input: createInput(canvas, toView),
  audio: createAudio(),
  save: loadSave(),
  screen: null,
  buttons: [],
  focus: 0,
  hover: -1,
  keyboardFocus: false,
  go(name, arg) {
    app.screen = SCREENS[name](app, arg);
    app.focus = 0;
    app.audio.click();
  },
  announce(message) { status.textContent = message; },
  toggleMute() {
    app.audio.setMuted(!app.audio.muted);
    app.save.muted = app.audio.muted;
    writeSave(app.save);
  },
};
app.audio.setMuted(app.save.muted);

function handleInput() {
  for (const c of app.input.takeClicks()) {
    app.audio.unlock();
    app.keyboardFocus = false;
    const b = app.buttons.find((btn) => c.x >= btn.x && c.x <= btn.x + btn.w && c.y >= btn.y && c.y <= btn.y + btn.h && !btn.disabled);
    if (b) { app.audio.click(); b.action(); continue; }
    app.screen.onClick(c.x, c.y);
  }
  for (const a of app.input.takeActions()) {
    app.audio.unlock();
    if (a === 'mute') { app.toggleMute(); continue; }
    if (app.screen.onAction(a)) continue;
    const n = app.buttons.length;
    if (n === 0) continue;
    if (a === 'next' || a === 'right' || a === 'down') { app.keyboardFocus = true; app.focus = (app.focus + 1) % n; }
    else if (a === 'left' || a === 'up') { app.keyboardFocus = true; app.focus = (app.focus - 1 + n) % n; }
    else if (a === 'confirm') { const b = app.buttons[app.focus]; if (b && !b.disabled) b.action(); }
  }
  const p = app.input.pointer();
  app.hover = p.inside ? app.buttons.findIndex((btn) => p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h) : -1;
  canvas.style.cursor = app.hover >= 0 ? 'pointer' : app.screen.name === 'hunt' ? 'crosshair' : 'default';
}

function paint() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1513';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(fit.scale * fit.dpr, 0, 0, fit.scale * fit.dpr, fit.ox * fit.dpr, fit.oy * fit.dpr);
  app.buttons = [];
  app.screen.draw(ctx);
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  handleInput();
  app.screen.update(dt);
  paint();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && app.screen.name === 'hunt' && !app.screen.paused && app.screen.hunt.status === 'play') app.screen.onAction('pause');
});

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(shot, app, SCREENS);
  paint();
  requestAnimationFrame(() => { paint(); window.__shotReady = true; });
} else {
  app.screen = createTitleScreen(app);
  app.announce('Second Glance. Press Enter to start the first case, or Tab through the menu.');
  requestAnimationFrame(frame);
}
