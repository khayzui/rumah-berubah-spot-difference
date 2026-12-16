// sound.js — tiny WebAudio bleeps generated in code (no audio files).
// Found = rising chime (pitch climbs with the streak), decoy/wrong =
// low buzz, revert = soft downward blip, win = little arpeggio.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  found(multiplier) {
    const base = 520 + (multiplier - 1) * 90;
    tone(base, 0.12, 'sine', 0.14);
    tone(base * 1.5, 0.16, 'sine', 0.1, 0.05);
  },
  wrong() { tone(160, 0.18, 'square', 0.07); },
  decoy() { tone(220, 0.1, 'square', 0.08); tone(180, 0.14, 'square', 0.08, 0.07); },
  revert() { tone(420, 0.14, 'sine', 0.06); tone(300, 0.18, 'sine', 0.06, 0.08); },
  hint() { tone(880, 0.1, 'triangle', 0.1); tone(1174, 0.14, 'triangle', 0.09, 0.07); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.12, i * 0.09)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.12)); },
  click() { tone(700, 0.05, 'sine', 0.06); },
};
