// The case board: six districts in two columns, each a row of case postcards pinned to the felt,
// painted from their own scenes, with stars, a difference count, a mirror-print tag on the late
// cases and a seal over the locked ones.

import { VIEW } from '../config.js';
import { CASES, DISTRICTS } from '../campaign.js';
import { caseThumbnail, planCase, totalDifferences } from '../casefile.js';
import { isUnlocked, totalStars } from '../save.js';
import { INK } from '../art/ink.js';
import { COLOURS, FONTS, button, drawDesk, stamp, stars, text } from '../ui.js';

const THUMB = { w: 136, h: 102, gap: 14 };
const BLOCK = { w: 600, h: 218 };

export function createBoardScreen(app) {
  const self = { name: 'board' };
  const total = totalDifferences();
  self.update = () => {};
  self.onClick = () => {};
  self.onAction = (a) => { if (a === 'back') { app.go('title'); return true; } return false; };

  self.draw = (ctx) => {
    drawDesk(ctx, VIEW.width, VIEW.height);
    text(ctx, 'Case board', 30, 58, { size: 38, font: 'serif', weight: 'bold' });
    const earned = totalStars(app.save);
    text(ctx, `${DISTRICTS.length} districts  ·  ${CASES.length} cases  ·  ${total} differences  ·  ${earned} / ${CASES.length * 3} stars  ·  ${app.save.found} found so far`, 1250, 52, { size: 16, weight: 'bold', align: 'right', colour: COLOURS.dim });
    DISTRICTS.forEach((district, d) => {
      const bx = 30 + (d % 2) * 630;
      const by = 80 + Math.floor(d / 2) * (BLOCK.h + 12);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.roundRect(bx - 8, by, BLOCK.w + 12, BLOCK.h, 10); ctx.fill();
      const cases = CASES.filter((c) => c.districtIndex === d);
      const got = cases.reduce((s, c) => s + (app.save.stars[c.id] ?? 0), 0);
      text(ctx, district.name, bx + 4, by + 28, { size: 21, font: 'serif', weight: 'bold', colour: district.accent });
      text(ctx, district.blurb, bx + 4, by + 50, { size: 13, colour: COLOURS.dim });
      stars(ctx, bx + BLOCK.w - 104, by + 22, Math.round(got / 4), 9);
      text(ctx, `${got}/12`, bx + BLOCK.w - 4, by + 27, { size: 13, weight: 'bold', align: 'right', colour: COLOURS.dim });
      cases.forEach((c, k) => {
        const x = bx + 4 + k * (THUMB.w + THUMB.gap);
        drawCaseCard(app, ctx, c, x, by + 66, isUnlocked(app.save, CASES.indexOf(c)), (k - 1.5) * 0.015);
      });
    });
    button(app, ctx, { x: 30, y: 760, w: 130, h: 34, label: 'Back', key: 'Esc', size: 16, action: () => app.go('title') });
  };
  return self;
}

/** Shrinks a card title from 12px to 10px to fit `width`, then trims it with an ellipsis. */
function fitTitle(ctx, str, width) {
  ctx.save();
  let size = 12;
  const measure = (s) => { ctx.font = `bold ${size}px ${FONTS.sans}`; return ctx.measureText(s).width; };
  while (size > 10 && measure(str) > width) size -= 0.5;
  let out = str;
  while (measure(out) > width && out.length > 4) out = `${out.slice(0, -2).trimEnd()}…`;
  ctx.restore();
  return { str: out, size };
}

function drawCaseCard(app, ctx, c, x, y, open, rot) {
  const { w, h } = THUMB;
  const got = app.save.stars[c.id] ?? 0;
  const thumb = caseThumbnail(c, Math.round(w * 1.5));
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-w / 2 + 3, -h / 2 + 5, w + 8, h + 40);
  ctx.fillStyle = COLOURS.paper;
  ctx.fillRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 42);
  ctx.drawImage(thumb, -w / 2, -h / 2, w, h);
  if (!open) { ctx.fillStyle = 'rgba(14,26,24,0.7)'; ctx.fillRect(-w / 2, -h / 2, w, h); }
  ctx.restore();
  const title = fitTitle(ctx, `${c.number}. ${c.title}`, w + 4);
  text(ctx, title.str, x, y + h + 16, { size: title.size, weight: 'bold', colour: INK });
  const n = planCase(c).forged.diffs.length;
  text(ctx, `${n} differences`, x, y + h + 31, { size: 11, weight: 'bold', colour: '#7a5a3a' });
  if (c.modifier) {
    ctx.fillStyle = COLOURS.brass;
    ctx.beginPath(); ctx.roundRect(x + 4, y + 4, 62, 16, 3); ctx.fill();
    text(ctx, '⇋ MIRROR', x + 35, y + 16, { size: 10, weight: 'bold', align: 'center', colour: INK });
  }
  if (!open) { stamp(ctx, x + w / 2, y + h / 2, 'SEALED', '#c9b48a', -0.1, 17, 0.8); return; }
  if (got > 0) {
    ctx.fillStyle = 'rgba(14,26,24,0.55)';
    ctx.beginPath(); ctx.roundRect(x + w - 66, y + 4, 62, 22, 11); ctx.fill();
    stars(ctx, x + w - 56, y + 15, got, 8);
    stamp(ctx, x + 40, y + h - 18, 'SOLVED', COLOURS.stamp, -0.18, 13, 0.85);
  }
  app.buttons.push({ x, y, w, h: h + 34, action: () => app.go('hunt', c), label: c.title });
  const index = app.buttons.length - 1;
  if ((app.keyboardFocus && app.focus === index) || app.hover === index) {
    ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = app.hover === index ? COLOURS.brass : '#ffffff';
    ctx.strokeRect(x - 7, y - 7, w + 14, h + 46); ctx.restore();
  }
}
