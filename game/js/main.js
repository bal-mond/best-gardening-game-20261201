// Verdant Vale — bootstrap and game loop.
// Reads ?shot= and ?seed= for deterministic screenshot states, otherwise
// starts a fresh garden and runs it live.
import { newGame, tickPopups } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { buildShotState } from './shots.js';
import { setMuted } from './audio.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

function readParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') ?? '1', 10);
  return { shot, seed: Number.isFinite(seed) ? seed : 1 };
}

function start() {
  const { shot, seed } = readParams();
  let state;
  let frozen = false;
  if (shot === 'start' || shot === 'play' || shot === 'harvest' || shot === 'end') {
    state = buildShotState(shot, seed);
    frozen = true;
  } else {
    state = newGame(seed);
    state.screen = 'title';
  }

  setMuted(state.muted);
  attachInput(canvas, state, () => {
    // A click or key may change screens; draw at once so the game answers fast.
    render(ctx, state);
  });

  // Expose the live state for play-testing from the console.
  window.__verdant = state;

  if (frozen) {
    // Screenshot mode: one exact frame, no clock drift.
    render(ctx, state);
    return;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    state.time += dt;
    tickPopups(state, dt);
    render(ctx, state);
    requestAnimationFrame(frame);
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}

start();
