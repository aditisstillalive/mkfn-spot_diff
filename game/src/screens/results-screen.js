// The verdict: a stamped finding, stars, the score sheet (finds, misses, accuracy, best streak,
// loupes, time bonus) and the case's evidence, every difference clipped and tagged by kind,
// with the ones the forger got away with marked as such.

import { KIND_LABEL, VIEW } from '../config.js';
import { CASES } from '../campaign.js';
import { accuracy, foundCount } from '../hunt.js';
import { recordCase } from '../save.js';
import { INK } from '../art/ink.js';
import { COLOURS, button, drawDesk, formatTime, stamp, stars, text } from '../ui.js';
import { drawClipping } from './hunt-screen.js';

export function createResultsScreen(app, { def, hunt, file }) {
  const won = hunt.status === 'won';
  const best = won ? recordCase(app.save, def.id, hunt.stars, hunt.score, foundCount(hunt)) : false;
  const index = CASES.indexOf(def);
  const next = index >= 0 ? CASES[index + 1] : null;
  const self = { name: 'results', clock: 0 };
  app.announce(won ? `Forgery exposed. ${hunt.stars} stars. Score ${hunt.score}.` : `The forger escaped. ${foundCount(hunt)} of ${hunt.diffs.length} found.`);
  app.audio.stamp();

  self.update = (dt) => { self.clock += dt; };
  self.onClick = () => {};
  self.onAction = (a) => { if (a === 'back') { app.go('board'); return true; } return false; };

  self.draw = (ctx) => {
    drawDesk(ctx, VIEW.width, VIEW.height);
    ctx.fillStyle = COLOURS.paper;
    ctx.beginPath(); ctx.roundRect(30, 30, 470, 740, 12); ctx.fill();
    text(ctx, `${def.label}  ·  ${def.district.name.toUpperCase()}`, 60, 76, { size: 14, weight: 'bold', colour: '#7a5a3a', spacing: 2 });
    text(ctx, def.title, 60, 118, { size: 34, font: 'serif', weight: 'bold', colour: INK });
    const k = Math.min(1, self.clock / 0.25);
    stamp(ctx, 265, 200, won ? 'FORGERY EXPOSED' : 'FORGER ESCAPED', COLOURS.stamp, -0.12, 30 * (2 - k), 0.95 * k);
    if (won) stars(ctx, 205, 282, hunt.stars, 26);
    else text(ctx, `${foundCount(hunt)} of ${hunt.diffs.length} found before the clock ran out`, 265, 290, { size: 17, align: 'center', colour: INK });
    const rows = [
      ['Differences found', `${foundCount(hunt)} / ${hunt.diffs.length}`],
      ['Time left', formatTime(hunt.timeLeft)],
      ['Misses', String(hunt.misses)],
      ['Accuracy', `${accuracy(hunt)}%`],
      ['Best streak', `x${hunt.bestCombo}`],
      ['Loupes used', String(hunt.hintsUsed)],
      ['Time bonus', `+${hunt.bonus.toLocaleString('en-US')}`],
    ];
    rows.forEach(([a, b], i) => {
      const y = 350 + i * 40;
      text(ctx, a, 60, y, { size: 19, colour: INK });
      text(ctx, b, 470, y, { size: 21, weight: 'bold', font: 'mono', align: 'right', colour: INK });
      ctx.fillStyle = 'rgba(43,29,26,0.15)'; ctx.fillRect(60, y + 12, 410, 1.5);
    });
    text(ctx, 'SCORE', 60, 670, { size: 16, weight: 'bold', colour: '#7a5a3a', spacing: 3 });
    text(ctx, hunt.score.toLocaleString('en-US'), 470, 684, { size: 46, font: 'serif', weight: 'bold', align: 'right', colour: INK });
    if (best) stamp(ctx, 150, 724, 'NEW BEST', '#2f7a6a', -0.08, 18);

    text(ctx, 'THE EVIDENCE', 540, 70, { size: 16, weight: 'bold', colour: COLOURS.brass, spacing: 3 });
    const cols = 4;
    const w = 172;
    const h = 150;
    hunt.diffs.forEach((d, i) => {
      const x = 540 + (i % cols) * (w + 6);
      const y = 88 + Math.floor(i / cols) * (h + 14);
      ctx.fillStyle = d.found ? COLOURS.paper : 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
      drawClipping(ctx, file, d, x + 8, y + 8, w - 16, h - 42);
      if (!d.found) { ctx.fillStyle = 'rgba(14,26,24,0.45)'; ctx.fillRect(x + 8, y + 8, w - 16, h - 42); }
      text(ctx, KIND_LABEL[d.kind], x + 10, y + h - 12, { size: 14, weight: 'bold', colour: d.found ? INK : COLOURS.cream, spacing: 1 });
      text(ctx, d.found ? (d.hinted ? 'loupe' : `#${d.order}`) : 'missed', x + w - 10, y + h - 12, { size: 13, weight: 'bold', align: 'right', colour: d.found ? '#2f7a6a' : '#ff8a7a' });
    });

    // The forger's methods: how many edits of each kind this case hid, and how many you caught.
    const kinds = {};
    for (const d of hunt.diffs) {
      kinds[d.kind] = kinds[d.kind] ?? { all: 0, found: 0 };
      kinds[d.kind].all += 1;
      if (d.found) kinds[d.kind].found += 1;
    }
    const gy = 88 + Math.ceil(hunt.diffs.length / cols) * (h + 14) + 10;
    if (gy < 650) {
      text(ctx, "THE FORGER'S METHODS", 540, gy + 14, { size: 14, weight: 'bold', colour: COLOURS.brass, spacing: 3 });
      Object.entries(kinds).forEach(([kind, n], i) => {
        const x = 540 + (i % 4) * 178;
        const y = gy + 30 + Math.floor(i / 4) * 36;
        ctx.fillStyle = 'rgba(244,234,213,0.1)';
        ctx.beginPath(); ctx.roundRect(x, y, 170, 28, 6); ctx.fill();
        ctx.fillStyle = '#35e0a0';
        ctx.beginPath(); ctx.roundRect(x, y, 170 * (n.found / Math.max(1, n.all)), 28, 6); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
        text(ctx, KIND_LABEL[kind], x + 10, y + 19, { size: 13, weight: 'bold', spacing: 1 });
        text(ctx, `${n.found}/${n.all}`, x + 160, y + 19, { size: 14, weight: 'bold', font: 'mono', align: 'right' });
      });
    }

    const by = 724;
    if (won && next) button(app, ctx, { x: 540, y: by, w: 230, h: 50, label: `Next: ${next.title}`, primary: true, size: 17, action: () => app.go('hunt', next) });
    else if (!won) button(app, ctx, { x: 540, y: by, w: 230, h: 50, label: 'Try again', primary: true, action: () => app.go('hunt', def) });
    else button(app, ctx, { x: 540, y: by, w: 230, h: 50, label: index >= 0 ? 'Campaign closed!' : 'Back to the bureau', primary: true, size: 17, action: () => app.go(index >= 0 ? 'board' : 'title') });
    if (won) button(app, ctx, { x: 784, y: by, w: 200, h: 50, label: 'Replay case', action: () => app.go('hunt', def) });
    button(app, ctx, { x: 998, y: by, w: 252, h: 50, label: 'Case board', key: 'Esc', action: () => app.go('board') });
  };
  return self;
}
