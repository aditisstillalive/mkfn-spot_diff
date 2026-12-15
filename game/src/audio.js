// Every sound is synthesised with WebAudio on the spot: no audio files. A find rings a two-note
// chime that climbs with the streak, a miss is a dull felt thud, the loupe is a breathy sweep,
// the last seconds tick, and a closed case gets a short brass fanfare.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, start, dur, type = 'sine', gain = 0.3, glideTo = 0) {
    if (muted) return;
    const a = ensure();
    if (!a) return;
    const t = a.currentTime + start;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(start, dur, from, to, gain = 0.2) {
    if (muted) return;
    const a = ensure();
    if (!a) return;
    const t = a.currentTime + start;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 2;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t);
  }

  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
  const note = (step, base = 523.25) => base * 2 ** (SCALE[Math.min(step, SCALE.length - 1)] / 12);

  return {
    unlock() { const a = ensure(); if (a && a.state === 'suspended') a.resume(); },
    get muted() { return muted; },
    setMuted(v) { muted = v; },
    find(combo) {
      tone(note(combo - 1), 0, 0.35, 'triangle', 0.32);
      tone(note(combo + 1), 0.07, 0.5, 'sine', 0.26);
      tone(note(combo + 3) * 2, 0.12, 0.25, 'sine', 0.08);
    },
    miss() { tone(140, 0, 0.22, 'sawtooth', 0.14, 70); noise(0, 0.12, 400, 200, 0.12); },
    locked() { tone(220, 0, 0.5, 'square', 0.08, 110); },
    hint() { noise(0, 0.7, 300, 2400, 0.16); tone(880, 0.25, 0.4, 'sine', 0.08, 1320); },
    refuse() { tone(330, 0, 0.12, 'square', 0.06); tone(262, 0.1, 0.14, 'square', 0.06); },
    tick(urgent) { tone(urgent ? 1400 : 1000, 0, 0.05, 'square', urgent ? 0.07 : 0.035); },
    click() { tone(660, 0, 0.06, 'triangle', 0.1); },
    stamp() { noise(0, 0.18, 200, 80, 0.4); tone(90, 0, 0.25, 'sine', 0.3, 50); },
    win() { [0, 2, 4, 5].forEach((s, i) => tone(note(s, 392), i * 0.12, 0.5, 'triangle', 0.22)); tone(note(5, 784), 0.5, 0.9, 'sine', 0.18); },
    lose() { [5, 3, 1, 0].forEach((s, i) => tone(note(s, 262), i * 0.16, 0.45, 'triangle', 0.16)); },
  };
}
