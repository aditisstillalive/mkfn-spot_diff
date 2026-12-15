// The title: the bureau's name over a pair of tilted postcards from a real case, ringed where the
// forger slipped, the campaign's numbers, and the way in. "How to play" folds out over it.

import { VIEW } from '../config.js';
import { CASES, DISTRICTS, dailyCase } from '../campaign.js';
import { openCaseFile, totalDifferences } from '../casefile.js';
import { isUnlocked, totalStars } from '../save.js';
import { INK } from '../art/ink.js';
import { COLOURS, button, drawDesk, stamp, text } from '../ui.js';

const SHOWCASE = 5;

export function createTitleScreen(app) {
  const def = CASES[SHOWCASE];
  const file = openCaseFile(def);
  const self = { name: 'title', clock: 0, help: false };
  const total = totalDifferences();
  const daily = dailyCase();
  const nextCase = () => {
    let i = 0;
    while (i + 1 < CASES.length && isUnlocked(app.save, i + 1) && app.save.stars[CASES[i].id]) i += 1;
    return CASES[i];
  };

  self.update = (dt) => { self.clock += dt; };
  self.onClick = () => {};
  self.onAction = (a) => {
    if (self.help && (a === 'back' || a === 'confirm')) { self.help = false; return true; }
    return false;
  };

  self.draw = (ctx) => {
    drawDesk(ctx, VIEW.width, VIEW.height);
    const bob = Math.sin(self.clock * 1.2) * 0.01;
    drawCard(ctx, file, 0, 250, 500, -0.07 + bob, 0.82, -1);
    drawCard(ctx, file, 1, 1030, 510, 0.06 - bob, 0.82, Math.floor(self.clock * 1.5) % (file.diffs.length + 3));
    stamp(ctx, 1150, 690, 'FORGERY?', COLOURS.stamp, 0.18, 30, 0.85);
    text(ctx, 'ORIGINAL', 250, 335, { size: 14, weight: 'bold', align: 'center', colour: COLOURS.brass, spacing: 3 });
    text(ctx, 'SUSPECTED FORGERY', 1030, 345, { size: 14, weight: 'bold', align: 'center', colour: COLOURS.stamp, spacing: 3 });

    text(ctx, 'THE POSTCARD FORGERY BUREAU', 640, 70, { size: 18, weight: 'bold', align: 'center', colour: COLOURS.brass, spacing: 6 });
    text(ctx, 'Second Glance', 640, 150, { size: 96, font: 'serif', weight: 'bold', align: 'center', outline: 10 });
    text(ctx, 'Two postcards. One is a forgery. Find every slip before the clock runs out.', 640, 196, { size: 20, align: 'center', colour: COLOURS.cream });

    const started = Object.keys(app.save.stars).length > 0;
    button(app, ctx, { x: 520, y: 236, w: 240, h: 58, label: started ? 'Continue' : 'Start the first case', primary: true, size: 22, action: () => app.go('hunt', nextCase()) });
    button(app, ctx, { x: 520, y: 304, w: 240, h: 48, label: 'Case board', action: () => app.go('board') });
    button(app, ctx, { x: 520, y: 362, w: 240, h: 48, label: 'How to play', action: () => { self.help = true; } });
    button(app, ctx, { x: 520, y: 420, w: 240, h: 48, label: 'Daily forgery', action: () => app.go('hunt', daily) });
    text(ctx, `${daily.district.name} · ${app.save.stars[daily.id] ? `${app.save.stars[daily.id]}★ today` : 'new today'}`, 640, 486, { size: 13, align: 'center', colour: COLOURS.dim });
    button(app, ctx, { x: 520, y: 500, w: 240, h: 48, label: app.audio.muted ? 'Sound: off' : 'Sound: on', key: 'M', action: () => app.toggleMute() });

    const facts = `${DISTRICTS.length} districts  ·  ${CASES.length} cases  ·  ${total} hidden differences  ·  ${totalStars(app.save)} / ${CASES.length * 3} stars`;
    text(ctx, facts, 640, 770, { size: 16, weight: 'bold', align: 'center', colour: COLOURS.dim, spacing: 1 });
    if (self.help) {
      drawHelp(ctx);
      // The overlay takes every click: the menu buttons under it stand down until it closes.
      app.buttons.length = 0;
      app.focus = 0;
      app.buttons.push({ x: 0, y: 0, w: VIEW.width, h: VIEW.height, label: 'Close help', action: () => { self.help = false; } });
    }
  };
  return self;
}

/** One showcase postcard, tilted, with rings on the first `rings` differences. */
function drawCard(ctx, file, side, x, y, rot, scale, rings) {
  const w = 640 * scale * 0.72;
  const h = 480 * scale * 0.72;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-w / 2 - 4, -h / 2 + 2, w + 20, h + 22);
  ctx.fillStyle = COLOURS.paper;
  ctx.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
  ctx.drawImage(file.cards[side], -w / 2, -h / 2, w, h);
  const k = w / 640;
  for (const d of file.diffs.slice(0, Math.max(0, rings))) {
    ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.ellipse(-w / 2 + d.cx * k, -h / 2 + d.cy * k, Math.max(d.box[2] / 2 + 8, 18) * k, Math.max(d.box[3] / 2 + 8, 18) * k, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#35e0a0'; ctx.stroke();
  }
  ctx.restore();
}

function drawHelp(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,14,0.88)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = COLOURS.paper;
  ctx.beginPath(); ctx.roundRect(240, 110, 800, 580, 14); ctx.fill();
  ctx.restore();
  text(ctx, 'How to play', 640, 170, { size: 40, font: 'serif', weight: 'bold', align: 'center', colour: INK });
  const lines = [
    ['Spot', 'The left card is the original, the right a forgery. Click a difference on either card.'],
    ['Kinds', 'Colours swapped, objects missing, shapes changed, things moved, resized, mirrored or miscounted.'],
    ['Clock', 'Each find adds 3 seconds. Each miss costs 5. Three quick misses and your hand shakes for 2s.'],
    ['Streak', 'Finds within 7 seconds multiply the points, up to x5. A x4 streak earns a loupe.'],
    ['Loupe', 'Press H: a lens closes in near one difference. Hinted finds score half. It needs 6s to recharge.'],
    ['Stars', 'Close the case for one star, finish with a third of the clock for two, few misses and loupes for three.'],
    ['Keys', 'Arrows move the crosshair, Space marks, H loupe, P pause, M sound, Tab and Enter for menus.'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k.toUpperCase(), 290, 236 + i * 58, { size: 15, weight: 'bold', colour: COLOURS.stamp, spacing: 2 });
    text(ctx, v, 400, 236 + i * 58, { size: 17, colour: INK });
  });
  text(ctx, 'Click anywhere, or press Enter or Esc, to close', 640, 668, { size: 15, align: 'center', colour: '#6a5a4a' });
}
