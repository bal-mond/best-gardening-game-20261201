// Mouse and keyboard input: translate clicks and keys into state actions.
// Hit areas come from render.js so the picture and the clicks always agree.
import {
  buySeeds, endDay, harvestBed, plantSeed, refillCan, selectCrop,
  selectTool, shooPest, startNewDay, waterBed,
} from './state.js';
import { LAYOUT, hitTest, shopBuyRects } from './render.js';
import {
  playClick, playCoin, playError, playHarvest, playPlant, playShoo,
  playWater, setMuted,
} from './audio.js';

function inRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function attachInput(canvas, state, onAction) {
  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    state.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
  });
  canvas.addEventListener('click', (event) => {
    const pos = canvasPos(canvas, event);
    handleClick(state, pos.x, pos.y);
    if (onAction) onAction();
  });
  window.addEventListener('keydown', (event) => {
    handleKey(state, event.key);
    if (onAction) onAction();
  });
}

export function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

export function handleClick(state, x, y) {
  // Title screen: any click starts the game.
  if (state.screen === 'title') {
    state.screen = 'play';
    playClick();
    return;
  }
  // Summary screen: the start-day button (or any click) continues.
  if (state.screen === 'summary') {
    if (inRect(LAYOUT.summaryBtn, x, y) || true) {
      startNewDay(state);
      playClick();
    }
    return;
  }
  // Shop overlay swallows clicks first.
  if (state.shopOpen) {
    if (inRect(LAYOUT.shopClose, x, y)) {
      state.shopOpen = false;
      playClick();
      return;
    }
    for (const buy of shopBuyRects()) {
      if (inRect(buy, x, y)) {
        if (buySeeds(state, buy.crop, buy.count)) playCoin();
        else playError();
        return;
      }
    }
    return;
  }

  const hit = hitTest(x, y);
  if (hit.kind === 'endDay') {
    endDay(state);
    return;
  }
  if (hit.kind === 'shop') {
    state.shopOpen = true;
    playClick();
    return;
  }
  if (hit.kind === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
    playClick();
    return;
  }
  if (hit.kind === 'well') {
    if (refillCan(state)) playWater();
    else playError();
    return;
  }
  if (hit.kind === 'tool') {
    selectTool(state, hit.tool);
    playClick();
    return;
  }
  if (hit.kind === 'seed') {
    selectCrop(state, hit.crop);
    playClick();
    return;
  }
  if (hit.kind === 'bed') {
    handleBedClick(state, hit.index);
    return;
  }
}

export function handleBedClick(state, index) {
  const bed = state.beds[index];
  if (bed.pest) {
    shooPest(state, index);
    playShoo();
    return;
  }
  if (state.tool === 'can') {
    if (waterBed(state, index)) playWater();
    else playError();
  } else if (state.tool === 'hoe') {
    if (plantSeed(state, index)) playPlant();
    else playError();
  } else if (state.tool === 'basket') {
    if (harvestBed(state, index)) playHarvest();
    else playError();
  }
}

export function handleKey(state, key) {
  const lower = key.toLowerCase();
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') state.screen = 'play';
    return;
  }
  if (state.screen === 'summary') {
    if (key === 'Enter' || key === ' ') startNewDay(state);
    return;
  }
  if (lower === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (state.shopOpen) {
    if (lower === 's' || key === 'Escape') state.shopOpen = false;
    return;
  }
  if (lower === '1') selectTool(state, 'can');
  else if (lower === '2') selectTool(state, 'hoe');
  else if (lower === '3') selectTool(state, 'basket');
  else if (lower === 'r') {
    if (refillCan(state)) playWater();
  } else if (lower === 's') {
    state.shopOpen = true;
    playClick();
  } else if (key === 'Enter') {
    endDay(state);
  }
}
