// Tiny synthesized sound effects: no audio files, just WebAudio oscillators.
// Every effect is a short envelope over a sine or triangle wave.
let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function context() {
  if (audioContext === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ctx = context();
  if (ctx === null) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.05);
}

export function playPlant() {
  tone(320, 0.12, 'triangle', 0.12, 180);
}

export function playWater() {
  tone(900, 0.25, 'sine', 0.08, 320);
  tone(1200, 0.18, 'sine', 0.05, 500);
}

export function playHarvest() {
  tone(660, 0.1, 'triangle', 0.14);
  setTimeout(() => tone(880, 0.14, 'triangle', 0.14), 70);
  setTimeout(() => tone(1320, 0.18, 'triangle', 0.12), 140);
}

export function playCoin() {
  tone(990, 0.09, 'sine', 0.1);
  setTimeout(() => tone(1480, 0.16, 'sine', 0.1), 60);
}

export function playClick() {
  tone(520, 0.06, 'square', 0.05);
}

export function playShoo() {
  tone(300, 0.16, 'sawtooth', 0.06, 700);
}

export function playDay() {
  tone(392, 0.16, 'triangle', 0.1);
  setTimeout(() => tone(523, 0.16, 'triangle', 0.1), 120);
  setTimeout(() => tone(659, 0.24, 'triangle', 0.1), 240);
}

export function playError() {
  tone(180, 0.14, 'square', 0.06, 140);
}
