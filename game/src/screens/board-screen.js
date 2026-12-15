// The case board: every district as a row of case postcards pinned to the felt, each painted from
// its own scene, with its stars, best score and difference count; locked cases wait under a seal.

import { VIEW } from '../config.js';
import { CASES, DISTRICTS, TOTAL_DIFFERENCES } from '../campaign.js';
import { caseThumbnail } from '../casefile.js';
import { isUnlocked, totalStars } from '../save.js';
import { INK } from '../art/ink.js';
import { COLOURS, button, drawDesk, stamp, stars, text } from '../ui.js';

export function createBoardScreen(app) {
  const self = { name: 'board' };
  self.update = () => {};
  self.onClick = () => {};
  self.onAction = (a) => { if (a === 'back') { app.go('title'); return true; } return false; };

  self.draw = (ctx) => {
    drawDesk(ctx, VIEW.width, VIEW.height);
    text(ctx, 'Case board', 30, 62, { size: 40, font: 'serif', weight: 'bold' });
    const earned = totalStars(app.save);
    text(ctx, `${CASES.length} cases  ·  ${TOTAL_DIFFERENCES} differences  ·  ${earned} / ${CASES.length * 3} stars  ·  ${app.save.found} differences found so far`, 1250, 56, { size: 16, weight: 'bold', align: 'right', colour: COLOURS.dim });
    const rows = DISTRICTS.length;
    const rowH = Math.min(210, 680 / rows);
    const thumbW = Math.min(220, (rowH - 44) * (4 / 3));
    const thumbH = thumbW * 0.75;
    DISTRICTS.forEach((district, d) => {
      const y = 96 + d * rowH;
      text(ctx, district.name, 30, y + 34, { size: 24, font: 'serif', weight: 'bold', colour: district.accent });
      wrap(ctx, district.blurb, 30, y + 60, 250, 19);
      const got = CASES.filter((c) => c.districtIndex === d).reduce((s, c) => s + (app.save.stars[c.id] ?? 0), 0);
      stars(ctx, 42, y + 128, Math.round(got / 4), 10);
      text(ctx, `${got} / 12`, 120, y + 133, { size: 14, weight: 'bold', colour: COLOURS.dim });
      CASES.filter((c) => c.districtIndex === d).forEach((c, k) => {
        const x = 310 + k * 235;
        const index = CASES.indexOf(c);
        const open = isUnlocked(app.save, index);
        drawCaseCard(app, ctx, c, x, y + 8, thumbW, thumbH, open, (k - 1.5) * 0.012);
      });
    });
    button(app, ctx, { x: 1090, y: 740, w: 160, h: 44, label: 'Back', key: 'Esc', action: () => app.go('title') });
  };
  return self;
}

function wrap(ctx, str, x, y, width, lineH) {
  ctx.font = `15px system-ui, sans-serif`;
  let lineText = '';
  let yy = y;
  for (const word of str.split(' ')) {
    const t = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(t).width > width) { text(ctx, lineText, x, yy, { size: 15, colour: COLOURS.dim }); lineText = word; yy += lineH; }
    else lineText = t;
  }
  text(ctx, lineText, x, yy, { size: 15, colour: COLOURS.dim });
}

function drawCaseCard(app, ctx, c, x, y, w, h, open, rot) {
  const got = app.save.stars[c.id] ?? 0;
  const thumb = caseThumbnail(c, Math.round(w * 1.5));
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-w / 2 + 4, -h / 2 + 6, w + 8, h + 36);
  ctx.fillStyle = COLOURS.paper;
  ctx.fillRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 36);
  ctx.drawImage(thumb, -w / 2, -h / 2, w, h);
  if (!open) { ctx.fillStyle = 'rgba(14,26,24,0.72)'; ctx.fillRect(-w / 2, -h / 2, w, h); }
  ctx.restore();
  text(ctx, `${c.number}. ${c.title}`, x + 2, y + h + 20, { size: 14, weight: 'bold', colour: INK });
  text(ctx, `${c.count}◆`, x + w - 2, y + h + 20, { size: 13, weight: 'bold', align: 'right', colour: '#7a5a3a' });
  if (!open) {
    stamp(ctx, x + w / 2, y + h / 2, 'SEALED', '#c9b48a', -0.1, 22, 0.8);
    return;
  }
  if (got > 0) {
    stars(ctx, x + w - 58, y + 18, got, 9);
    stamp(ctx, x + 52, y + h - 22, 'SOLVED', COLOURS.stamp, -0.18, 15, 0.85);
  }
  app.buttons.push({ x, y, w, h: h + 28, action: () => app.go('hunt', c), label: c.title });
  const index = app.buttons.length - 1;
  if ((app.keyboardFocus && app.focus === index) || app.hover === index) {
    ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = app.hover === index ? COLOURS.brass : '#ffffff';
    ctx.strokeRect(x - 7, y - 7, w + 14, h + 40); ctx.restore();
  }
}
