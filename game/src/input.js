// Mouse and keyboard: pointer clicks arrive in the 1280x800 view space, keys as named actions.
// The keyboard is a full alternative to the mouse: arrows steer the inspector's crosshair, Space
// or Enter marks, H lights the loupe, P or Esc pauses, M mutes, Tab and arrows walk the menus.

const KEYMAP = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down',
  Enter: 'confirm', ' ': 'confirm', h: 'hint', H: 'hint',
  p: 'pause', P: 'pause', Escape: 'back', m: 'mute', M: 'mute', Tab: 'next',
};

export function createInput(canvas, toView) {
  const clicks = [];
  const actions = [];
  const held = new Set();
  let pointer = { x: -1, y: -1, inside: false };

  canvas.addEventListener('pointerdown', (e) => {
    const p = toView(e.clientX, e.clientY);
    clicks.push(p);
    pointer = { ...p, inside: true };
  });
  canvas.addEventListener('pointermove', (e) => { pointer = { ...toView(e.clientX, e.clientY), inside: true }; });
  canvas.addEventListener('pointerleave', () => { pointer = { ...pointer, inside: false }; });
  window.addEventListener('keydown', (e) => {
    const a = KEYMAP[e.key];
    if (!a) return;
    e.preventDefault();
    if (!e.repeat || ['left', 'right', 'up', 'down'].includes(a)) actions.push(a);
    held.add(a);
  });
  window.addEventListener('keyup', (e) => { const a = KEYMAP[e.key]; if (a) held.delete(a); });
  window.addEventListener('blur', () => held.clear());

  return {
    takeClicks: () => clicks.splice(0),
    takeActions: () => actions.splice(0),
    isHeld: (a) => held.has(a),
    pointer: () => pointer,
  };
}
