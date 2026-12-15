// The hunt: two postcards side by side, the countdown, the counter of differences left, ink
// rings on every find (on both cards), the loupe hint, a twin crosshair that shows where you are
// pointing on the other card, the evidence ledger of found differences, and the pause sheet.

import { KIND_LABEL, PANELS, PANEL_SCALE, RULES, SCENE, VIEW } from '../config.js';
import { accuracy, createHunt, foundCount, hintRadius, markSpot, remaining, stepHunt, useHint } from '../hunt.js';
import { MODIFIERS } from '../campaign.js';
import { openCaseFile } from '../casefile.js';
import { burst, createFx, cross, drawFx, flash, floatText, stepFx } from '../fx.js';
import { createRng } from '../rng.js';
import { INK } from '../art/ink.js';
import { COLOURS, button, cardFrame, drawDesk, formatTime, stamp, text } from '../ui.js';

const MARK = '#35e0a0';
const LEDGER = { x: 30, y: 590, width: 1120, gap: 8, h: 150 };
const INTRO = 1.6;

export function createHuntScreen(app, def) {
  const file = openCaseFile(def);
  const hunt = createHunt(def, file.diffs);
  const fx = createFx();
  const rng = createRng((def.seed ^ Date.now()) >>> 0);
  const self = {
    name: 'hunt', def, file, hunt, fx,
    cursor: { x: SCENE.width / 2, y: SCENE.height / 2 },
    paused: false, intro: INTRO, endDelay: 0, lastTick: -1, clock: 0,
  };

  self.mirrored = def.modifier === 'mirror';
  const flipX = (panel) => panel === 1 && self.mirrored;
  const toScene = (x, y) => {
    for (let i = 0; i < 2; i += 1) {
      const p = PANELS[i];
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
        const sx = (x - p.x) / PANEL_SCALE;
        return { panel: i, x: flipX(i) ? SCENE.width - sx : sx, y: (y - p.y) / PANEL_SCALE };
      }
    }
    return null;
  };
  const toView = (panel, sx, sy) => ({ x: PANELS[panel].x + (flipX(panel) ? SCENE.width - sx : sx) * PANEL_SCALE, y: PANELS[panel].y + sy * PANEL_SCALE });

  function mark(sx, sy, panel) {
    const r = markSpot(hunt, sx, sy);
    const at = toView(panel, sx, sy);
    if (r.result === 'find') {
      app.audio.find(hunt.combo);
      for (let i = 0; i < 2; i += 1) { const c = toView(i, r.diff.cx, r.diff.cy); burst(fx, c.x, c.y, i ? MARK : COLOURS.brass, 16); }
      floatText(fx, at.x, at.y - 24, `+${r.points}${hunt.combo > 1 ? `  x${hunt.combo}` : ''}`, COLOURS.brass, 26);
      floatText(fx, 640, 120, `+${RULES.findBonus}s`, COLOURS.good, 18);
      if (r.bonusHint) floatText(fx, 1150, 120, '+1 LOUPE', COLOURS.teal, 18);
      flash(fx, 'rgba(255,255,230,0.25)');
      app.announce(`Found a ${KIND_LABEL[r.diff.kind].toLowerCase()} difference. ${remaining(hunt)} left.`);
      if (r.won) { self.endDelay = 1.6; app.audio.win(); }
    } else if (r.result === 'miss') {
      app.audio.miss();
      cross(fx, at.x, at.y);
      floatText(fx, at.x, at.y - 26, `-${RULES.missPenalty}s`, '#ff6a5a', 22);
      if (r.locked) { app.audio.locked(); app.announce('Too many misses. Steady for two seconds.'); }
      else app.announce(`Miss. ${RULES.missPenalty} seconds lost.`);
    } else if (r.result === 'repeat') {
      floatText(fx, at.x, at.y - 20, 'already marked', COLOURS.cream, 16);
    }
  }

  function askHint() {
    const r = useHint(hunt, rng);
    if (r === 'ok') { app.audio.hint(); app.announce('The loupe circles a difference.'); }
    else {
      app.audio.refuse();
      const msg = { cooldown: `Loupe recharging: ${Math.ceil(hunt.hintReadyAt - hunt.t)}s`, empty: 'No loupe charges left', showing: 'The loupe is already out' }[r];
      floatText(fx, 1150, 140, msg, COLOURS.cream, 16);
      app.announce(msg);
    }
  }

  function togglePause() {
    self.paused = !self.paused;
    app.focus = 0;
    app.announce(self.paused ? 'Paused.' : 'Back to the hunt.');
  }

  self.update = (dt) => {
    self.clock += dt;
    stepFx(fx, dt);
    if (self.paused) return;
    if (self.intro > 0) { self.intro -= dt; return; }
    if (hunt.status === 'play') {
      const speed = 300 * dt;
      if (app.input.isHeld('left')) self.cursor.x -= speed;
      if (app.input.isHeld('right')) self.cursor.x += speed;
      if (app.input.isHeld('up')) self.cursor.y -= speed;
      if (app.input.isHeld('down')) self.cursor.y += speed;
      self.cursor.x = Math.max(0, Math.min(SCENE.width, self.cursor.x));
      self.cursor.y = Math.max(0, Math.min(SCENE.height, self.cursor.y));
      if (stepHunt(hunt, dt) === 'lost') { app.audio.lose(); self.endDelay = 1.6; app.announce('Time is up. The forger escaped.'); }
      const sec = Math.ceil(hunt.timeLeft);
      if (sec <= 10 && sec !== self.lastTick && hunt.status === 'play') { self.lastTick = sec; app.audio.tick(sec <= 5); }
    } else if (self.endDelay > 0) {
      self.endDelay -= dt;
      if (self.endDelay <= 0) app.go('results', { def, hunt, file });
    }
  };

  self.onClick = (x, y) => {
    if (self.paused) return;
    if (self.intro > 0) { self.intro = 0; return; }
    const s = toScene(x, y);
    if (s && hunt.status === 'play') mark(s.x, s.y, s.panel);
  };

  self.onAction = (a) => {
    if (a === 'pause' || a === 'back') { if (hunt.status === 'play') togglePause(); return true; }
    if (self.paused) return false;
    if (self.intro > 0) { if (a === 'confirm') self.intro = 0; return true; }
    if (a === 'hint') { askHint(); return true; }
    if (a === 'confirm') { app.keyboardFocus = true; mark(self.cursor.x, self.cursor.y, 1); return true; }
    if (['left', 'right', 'up', 'down'].includes(a)) { app.keyboardFocus = true; return true; }
    return false;
  };

  self.draw = (ctx) => {
    drawDesk(ctx, VIEW.width, VIEW.height);
    const sx = fx.shake > 0 ? Math.sin(self.clock * 90) * fx.shake * 18 : 0;
    drawHud(ctx, self);
    ctx.save();
    ctx.translate(sx, 0);
    for (let i = 0; i < 2; i += 1) drawPanel(ctx, self, i, app);
    ctx.restore();
    drawLedger(ctx, self);
    drawFx(ctx, fx);
    if (self.intro > 0) drawIntro(ctx, self);
    if (self.paused) drawPause(ctx, self, app, togglePause);
  };
  self.mark = mark;
  self.askHint = askHint;
  return self;
}

function drawHud(ctx, s) {
  const h = s.hunt;
  const def = s.def;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW.width, 84);
  text(ctx, `${def.label}  ·  ${def.district.name.toUpperCase()}${def.modifier ? `  ·  ${MODIFIERS[def.modifier].label}` : ''}`, 30, 30, { size: 14, weight: 'bold', colour: def.district.accent, spacing: 2 });
  text(ctx, def.title, 30, 66, { size: 30, font: 'serif', weight: 'bold' });

  // The counter: how many differences are left, and a pip for each.
  const left = remaining(h);
  const total = h.diffs.length;
  ctx.fillStyle = 'rgba(244,234,213,0.08)';
  ctx.beginPath(); ctx.roundRect(470, 6, 340, 74, 12); ctx.fill();
  text(ctx, String(left), 560, 62, { size: 56, font: 'serif', weight: 'bold', align: 'right', colour: left === 0 ? COLOURS.good : COLOURS.cream });
  text(ctx, 'LEFT', 570, 42, { size: 20, weight: 'bold', colour: COLOURS.brass, spacing: 3 });
  text(ctx, `${foundCount(h)} of ${total} found`, 570, 64, { size: 15, colour: COLOURS.dim });
  for (let i = 0; i < total; i += 1) {
    const x = 690 + (i % 5) * 22;
    const y = 30 + Math.floor(i / 5) * 24;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < foundCount(h) ? MARK : 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = i < foundCount(h) ? INK : 'rgba(255,255,255,0.35)'; ctx.stroke();
  }

  // The clock, the streak and the loupe charges.
  const share = h.timeLeft / h.timeTotal;
  const low = h.timeLeft <= RULES.lowTime && h.status === 'play';
  const pulse = low ? 1 + Math.sin(s.clock * 10) * 0.06 : 1;
  const clockColour = low ? '#ff5a4a' : share < 0.45 ? COLOURS.warn : COLOURS.cream;
  ctx.save();
  ctx.translate(960, 46);
  ctx.scale(pulse, pulse);
  ctx.beginPath(); ctx.arc(-58, -2, 22, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-58, -2); ctx.arc(-58, -2, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share); ctx.closePath(); ctx.fillStyle = clockColour; ctx.fill();
  text(ctx, formatTime(h.timeLeft), -28, 16, { size: 44, font: 'mono', weight: 'bold', colour: clockColour });
  ctx.restore();
  text(ctx, `SCORE ${h.score.toLocaleString('en-US')}`, 1250, 30, { size: 16, weight: 'bold', align: 'right', colour: COLOURS.cream });
  text(ctx, h.combo > 1 ? `STREAK x${h.combo}` : 'STREAK x1', 1250, 52, { size: 15, weight: 'bold', align: 'right', colour: h.combo > 1 ? COLOURS.brass : COLOURS.dim });
  for (let i = 0; i < Math.max(3, h.hints); i += 1) drawLoupeIcon(ctx, 1240 - i * 26, 70, i < h.hints, h.t < h.hintReadyAt);
  text(ctx, 'H', 1240 - Math.max(3, h.hints) * 26 + 4, 76, { size: 13, font: 'mono', weight: 'bold', colour: COLOURS.dim, align: 'right' });

  // The time bar across the top of the cards.
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(30, 88, 1220, 7);
  ctx.fillStyle = clockColour;
  ctx.fillRect(30, 88, 1220 * share, 7);
}

function drawLoupeIcon(ctx, x, y, full, cooling) {
  ctx.save();
  ctx.globalAlpha = full ? (cooling ? 0.5 : 1) : 0.25;
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLOURS.teal;
  ctx.beginPath(); ctx.arc(x, y - 4, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y + 1); ctx.lineTo(x + 10, y + 7); ctx.stroke();
  ctx.restore();
}

function drawPanel(ctx, s, i, app) {
  const p = PANELS[i];
  const h = s.hunt;
  const mirror = i === 1 && s.mirrored;
  cardFrame(ctx, p.x, p.y, p.w, p.h, 7);
  ctx.save();
  ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
  ctx.translate(mirror ? p.x + p.w : p.x, p.y);
  ctx.scale(mirror ? -PANEL_SCALE : PANEL_SCALE, PANEL_SCALE);
  ctx.drawImage(s.file.cards[i], 0, 0, SCENE.width, SCENE.height);

  // The loupe: everything outside it dims while it closes in.
  if (h.hint) {
    const r = hintRadius(h);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, SCENE.width, SCENE.height);
    ctx.moveTo(h.hint.x + r, h.hint.y); ctx.arc(h.hint.x, h.hint.y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10,20,18,0.55)';
    ctx.fill('evenodd');
    ctx.lineWidth = 9; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.arc(h.hint.x, h.hint.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = COLOURS.teal;
    ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(h.hint.x, h.hint.y, r - 9, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    const a = Math.PI / 4;
    ctx.lineWidth = 12; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(h.hint.x + Math.cos(a) * r, h.hint.y + Math.sin(a) * r); ctx.lineTo(h.hint.x + Math.cos(a) * (r + 46), h.hint.y + Math.sin(a) * (r + 46)); ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = '#7d5130'; ctx.stroke();
    ctx.restore();
  }

  // Ink rings on every difference found, drawn on both cards.
  for (const d of h.diffs) {
    if (!d.found) continue;
    const k = Math.min(1, (h.t - d.foundAt) / 0.4);
    const pop = 1 + 0.35 * (1 - k) * (1 - k);
    const rx = Math.max(d.box[2] / 2 + 10, 22) * pop;
    const ry = Math.max(d.box[3] / 2 + 10, 22) * pop;
    const end = -Math.PI / 2 + Math.PI * 2 * Math.min(1, k * 1.3);
    for (const [w, c] of [[9, INK], [5, MARK]]) {
      ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(d.cx, d.cy, rx, ry, -0.08, -Math.PI / 2, end); ctx.stroke();
    }
    const bx = d.cx + rx * 0.72;
    const by = d.cy - ry * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fillStyle = MARK; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.translate(bx, by); ctx.scale(mirror ? -1 : 1, 1);
    ctx.fillStyle = INK; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(d.order), 0, 1);
    ctx.restore();
  }

  // The twin crosshair: where the pointer (or the keyboard cursor) sits, shown on both cards.
  const ptr = app.input.pointer();
  let cx = null;
  let cy = null;
  if (app.keyboardFocus) { cx = s.cursor.x; cy = s.cursor.y; }
  else if (ptr.inside) {
    for (let j = 0; j < 2; j += 1) {
      const q = PANELS[j];
      if (ptr.x >= q.x && ptr.x <= q.x + q.w && ptr.y >= q.y && ptr.y <= q.y + q.h) {
        cx = (ptr.x - q.x) / PANEL_SCALE;
        if (j === 1 && s.mirrored) cx = SCENE.width - cx;
        cy = (ptr.y - q.y) / PANEL_SCALE;
      }
    }
  }
  if (cx !== null && h.status === 'play' && !s.paused) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    for (const [w, c] of [[5, INK], [2, '#ffffff']]) {
      ctx.lineWidth = w; ctx.strokeStyle = c;
      ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 8, cy); ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 26, cy);
      ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 8); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 26);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // Low time: the card edges glow red with the pulse.
  if (h.timeLeft <= RULES.lowTime && h.status === 'play') {
    const a = 0.35 + 0.25 * Math.sin(s.clock * 10);
    ctx.save();
    ctx.lineWidth = 8; ctx.strokeStyle = `rgba(255,70,50,${a})`;
    ctx.strokeRect(p.x - 4, p.y - 4, p.w + 8, p.h + 8);
    ctx.restore();
  }

  // The card's tag, and on the forgery a stamp once the case is closed.
  ctx.save();
  ctx.fillStyle = i === 0 ? COLOURS.paper : COLOURS.stamp;
  ctx.beginPath(); ctx.roundRect(p.x + 10, p.y + 10, i === 0 ? 108 : 196, 26, 4); ctx.fill();
  ctx.restore();
  text(ctx, p.label, p.x + 20, p.y + 28, { size: 14, weight: 'bold', spacing: 2, colour: i === 0 ? INK : '#fff4e0' });
  if (mirror) {
    ctx.save(); ctx.fillStyle = COLOURS.brass; ctx.beginPath(); ctx.roundRect(p.x + 214, p.y + 10, 148, 26, 4); ctx.fill(); ctx.restore();
    text(ctx, '⇋ MIRROR PRINT', p.x + 224, p.y + 28, { size: 14, weight: 'bold', spacing: 1, colour: INK });
  }
  if (h.status === 'won' && i === 1) stamp(ctx, p.x + p.w / 2, p.y + p.h / 2, 'FORGERY EXPOSED', COLOURS.stamp, -0.16, 40);
  if (h.status === 'lost' && i === 1) stamp(ctx, p.x + p.w / 2, p.y + p.h / 2, 'TIME UP', COLOURS.stamp, -0.16, 48);
  if (h.t < h.lockedUntil) {
    ctx.save(); ctx.fillStyle = 'rgba(20,10,10,0.55)'; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.restore();
    text(ctx, `STEADY, INSPECTOR  ${Math.ceil(h.lockedUntil - h.t)}s`, p.x + p.w / 2, p.y + p.h / 2, { size: 24, font: 'serif', weight: 'bold', align: 'center' });
  }
}

/** The evidence ledger: a slot per difference, filled with a clipping of each one found. */
function drawLedger(ctx, s) {
  const h = s.hunt;
  text(ctx, 'EVIDENCE LEDGER', LEDGER.x, LEDGER.y - 8, { size: 14, weight: 'bold', colour: COLOURS.brass, spacing: 3 });
  const kinds = {};
  for (const d of h.diffs) if (d.found) kinds[d.kind] = (kinds[d.kind] ?? 0) + 1;
  const tally = Object.entries(kinds).map(([k, n]) => `${KIND_LABEL[k]} ${n}`).join('  ·  ');
  text(ctx, tally || 'no clippings yet', 230, LEDGER.y - 8, { size: 13, weight: 'bold', colour: COLOURS.dim, spacing: 1 });
  const ordered = [...h.diffs].sort((a, b) => (a.found === b.found ? a.order - b.order : a.found ? -1 : 1));
  const slot = Math.min(118, (LEDGER.width - LEDGER.gap * (ordered.length - 1)) / ordered.length);
  ordered.forEach((d, i) => {
    const x = LEDGER.x + i * (slot + LEDGER.gap);
    const y = LEDGER.y;
    ctx.save();
    ctx.fillStyle = d.found ? COLOURS.paper : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x, y, slot, LEDGER.h, 8); ctx.fill();
    if (!d.found) { ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(244,234,213,0.35)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
    if (d.found) {
      drawClipping(ctx, s.file, d, x + 6, y + 6, slot - 12, LEDGER.h - 36);
      text(ctx, KIND_LABEL[d.kind], x + slot / 2, y + LEDGER.h - 12, { size: 13, weight: 'bold', align: 'center', colour: INK, spacing: 1 });
      ctx.beginPath(); ctx.arc(x + slot - 10, y + 10, 10, 0, Math.PI * 2); ctx.fillStyle = MARK; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      text(ctx, String(d.order), x + slot - 10, y + 15, { size: 12, weight: 'bold', align: 'center', colour: INK });
    } else {
      text(ctx, '?', x + slot / 2, y + 86, { size: 44, font: 'serif', weight: 'bold', align: 'center', colour: 'rgba(244,234,213,0.25)' });
    }
  });
  const rx = LEDGER.x + LEDGER.width + 18;
  text(ctx, 'MISSES', rx, LEDGER.y + 18, { size: 12, weight: 'bold', colour: COLOURS.dim, spacing: 2 });
  text(ctx, String(h.misses), rx, LEDGER.y + 48, { size: 28, font: 'serif', weight: 'bold', colour: h.misses ? '#ff8a7a' : COLOURS.cream });
  text(ctx, 'ACCURACY', rx, LEDGER.y + 86, { size: 12, weight: 'bold', colour: COLOURS.dim, spacing: 2 });
  text(ctx, `${accuracy(h)}%`, rx, LEDGER.y + 116, { size: 24, font: 'serif', weight: 'bold' });
  text(ctx, 'Click a difference on either card  ·  Arrows + Space to mark by keyboard  ·  H loupe  ·  P pause  ·  M sound', 640, 782, { size: 14, align: 'center', colour: COLOURS.dim });
}

/** A clipping of one difference cut from the card that shows it best. */
export function drawClipping(ctx, file, d, x, y, w, h) {
  const card = d.kind === 'missing' && d.side === 'right' ? file.cards[0] : file.cards[1];
  const size = Math.max(d.box[2], d.box[3], 50) + 24;
  const aspect = w / h;
  const sw = size * Math.max(1, aspect);
  const sh = sw / aspect;
  const sx = Math.max(0, Math.min(SCENE.width - sw, d.cx - sw / 2));
  const sy = Math.max(0, Math.min(SCENE.height - sh, d.cy - sh / 2));
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.clip();
  ctx.drawImage(card, sx * file.scale, sy * file.scale, sw * file.scale, sh * file.scale, x, y, w, h);
  const k = w / sw;
  ctx.lineWidth = 3; ctx.strokeStyle = MARK;
  ctx.beginPath(); ctx.ellipse(x + (d.cx - sx) * k, y + (d.cy - sy) * k, Math.max(d.box[2] / 2 + 6, 14) * k, Math.max(d.box[3] / 2 + 6, 14) * k, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 1.5; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.stroke();
}

function drawIntro(ctx, s) {
  const k = Math.min(1, s.intro / 0.3);
  ctx.save();
  ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(8,16,14,0.72)';
  ctx.fillRect(0, 90, VIEW.width, 470);
  text(ctx, s.def.label, 640, 250, { size: 20, weight: 'bold', align: 'center', colour: s.def.district.accent, spacing: 4 });
  text(ctx, s.def.title, 640, 310, { size: 52, font: 'serif', weight: 'bold', align: 'center' });
  text(ctx, `${s.hunt.diffs.length} differences  ·  ${formatTime(s.hunt.timeTotal)} on the clock`, 640, 360, { size: 22, align: 'center', colour: COLOURS.brass });
  if (s.def.modifier) text(ctx, MODIFIERS[s.def.modifier].note, 640, 392, { size: 18, align: 'center', colour: COLOURS.cream });
  stamp(ctx, 640, 440, 'OPEN CASE', COLOURS.stamp, -0.1, 30);
  ctx.restore();
}

function drawPause(ctx, s, app, togglePause) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,14,0.8)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();
  text(ctx, 'PAUSED', 640, 260, { size: 64, font: 'serif', weight: 'bold', align: 'center' });
  text(ctx, 'The cards are face down while the clock is stopped.', 640, 300, { size: 18, align: 'center', colour: COLOURS.dim });
  button(app, ctx, { x: 520, y: 340, w: 240, h: 52, label: 'Resume', primary: true, key: 'P', action: togglePause });
  button(app, ctx, { x: 520, y: 404, w: 240, h: 52, label: 'Restart case', action: () => app.go('hunt', s.def) });
  button(app, ctx, { x: 520, y: 468, w: 240, h: 52, label: 'Case board', action: () => app.go('board') });
  button(app, ctx, { x: 520, y: 532, w: 240, h: 52, label: app.audio.muted ? 'Sound: off' : 'Sound: on', key: 'M', action: () => app.toggleMute() });
}
