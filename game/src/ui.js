// The bureau's look outside the postcards: a green felt desk, brass and cream type, buttons that
// work by mouse or keyboard focus, star rows, rubber stamps and postcard frames.

export const COLOURS = {
  desk: '#17302c', deskDark: '#0e201d', brass: '#e2ad4a', cream: '#f4ead5', paper: '#efe3c8',
  stamp: '#d23a2e', ink: '#2b1d1a', teal: '#5fc2b0', dim: '#8fa8a0', good: '#7fd36a', warn: '#f0a630',
};

export const FONTS = {
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"Courier New", Courier, monospace',
  sans: 'system-ui, "Segoe UI", Helvetica, Arial, sans-serif',
};

/** The desk the postcards lie on: felt, stitched edge and a pool of lamplight. */
export function drawDesk(ctx, w, h) {
  ctx.fillStyle = COLOURS.desk;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.4, 80, w / 2, h * 0.45, w * 0.75);
  g.addColorStop(0, 'rgba(255,220,150,0.10)');
  g.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(226,173,74,0.18)';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.setLineDash([]);
}

export function text(ctx, str, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 'normal'} ${o.size ?? 18}px ${FONTS[o.font ?? 'sans']}`;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.base ?? 'alphabetic';
  if (o.spacing) ctx.letterSpacing = `${o.spacing}px`;
  if (o.outline) { ctx.lineWidth = o.outline; ctx.strokeStyle = o.outlineColour ?? COLOURS.ink; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = o.colour ?? COLOURS.cream;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Draws a button and registers it for clicks and keyboard focus. */
export function button(app, ctx, spec) {
  const index = app.buttons.length;
  app.buttons.push(spec);
  const focused = app.focus === index && app.keyboardFocus;
  const hover = app.hover === index;
  const { x, y, w, h } = spec;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 10); ctx.fill();
  ctx.fillStyle = spec.disabled ? '#4a5a56' : spec.primary ? COLOURS.brass : hover ? '#2f544d' : '#24423c';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.lineWidth = focused ? 4 : 2;
  ctx.strokeStyle = focused ? '#ffffff' : spec.primary ? '#f6d48a' : 'rgba(226,173,74,0.6)';
  ctx.stroke();
  ctx.restore();
  text(ctx, spec.label, x + w / 2, y + h / 2 + 1, {
    size: spec.size ?? 20, weight: 'bold', font: 'serif', align: 'center', base: 'middle',
    colour: spec.primary ? COLOURS.ink : COLOURS.cream,
  });
  if (spec.key) text(ctx, spec.key, x + w - 10, y + 14, { size: 11, font: 'mono', align: 'right', colour: spec.primary ? '#5a3d12' : COLOURS.dim });
}

/** A five-point star path. */
export function starPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

export function stars(ctx, x, y, n, size = 14, of = 3) {
  for (let i = 0; i < of; i += 1) {
    starPath(ctx, x + i * size * 2.3, y, size);
    ctx.fillStyle = i < n ? COLOURS.brass : 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = i < n ? '#7a5210' : 'rgba(255,255,255,0.25)';
    ctx.stroke();
  }
}

/** A rubber stamp: a rotated double-ruled box with heavy capitals. */
export function stamp(ctx, x, y, label, colour, rot = -0.12, size = 34, alpha = 0.92) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.font = `900 ${size}px ${FONTS.serif}`;
  const w = ctx.measureText(label).width + size * 0.9;
  const h = size * 1.5;
  ctx.strokeStyle = colour;
  ctx.lineWidth = size * 0.1;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = size * 0.04;
  ctx.strokeRect(-w / 2 + size * 0.16, -h / 2 + size * 0.16, w - size * 0.32, h - size * 0.32);
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, size * 0.04);
  ctx.restore();
}

/** A postcard's white border and drop shadow, drawn under the painted card. */
export function cardFrame(ctx, x, y, w, h, pad = 8) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x - pad + 6, y - pad + 8, w + pad * 2, h + pad * 2);
  ctx.fillStyle = COLOURS.paper;
  ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
  ctx.restore();
}

export function formatTime(s) {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
