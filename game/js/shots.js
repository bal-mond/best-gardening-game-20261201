// Deterministic screenshot states: ?shot=start|play|harvest|end&seed=N.
// Each one builds a real game state (no fake pixels) and freezes the clock,
// so the same URL always renders the same picture.
import { CROPS } from './crops.js';
import { newGame, endDay } from './state.js';
import { makeRng } from './rng.js';

function setBed(state, index, cropId, progress, moisture, pest) {
  state.beds[index] = {
    crop: cropId,
    progress,
    moisture: moisture ?? 70,
    pest: pest ?? false,
  };
}

export function buildShotState(shot, seed) {
  const state = newGame(seed);
  state.screen = 'play';
  state.time = 0.6; // frozen clock: no animation drift between renders

  if (shot === 'start') {
    state.screen = 'title';
    // A lively garden behind the title: every stage on show.
    setBed(state, 0, 'peas', 2, 80);
    setBed(state, 1, 'pepper', 1, 60);
    setBed(state, 2, 'turnip', 2, 70);
    setBed(state, 3, 'moonberry', 3, 65);
    setBed(state, 4, 'sunmelon', 4, 85);
    setBed(state, 5, 'peas', 3, 75);
    setBed(state, 6, 'pepper', 3, 55);
    setBed(state, 7, 'turnip', 0, 50);
    setBed(state, 8, 'moonberry', 1, 60);
    setBed(state, 9, 'sunmelon', 2, 70);
    setBed(state, 10, 'peas', 1, 65);
    setBed(state, 11, 'pepper', 0, 45);
    return state;
  }

  if (shot === 'play') {
    state.totalDay = 3;
    state.weather = 'sunny';
    state.coins = 128;
    state.canWater = 66;
    state.tool = 'can';
    state.selectedCrop = 'sunmelon';
    state.seeds = { peas: 6, pepper: 4, turnip: 3, moonberry: 2, sunmelon: 2 };
    state.harvest = { peas: 5, pepper: 3, turnip: 2, moonberry: 1, sunmelon: 1 };
    state.goal = { kind: 'harvest', text: 'Harvest 4 crops today', target: 4, progress: 2, done: false, reward: 15, day: 3 };
    state.earnedToday = 34;
    state.harvestedToday = 2;
    // All five growth stages at once, across the twelve beds.
    setBed(state, 0, 'peas', 2, 85);      // ripe peas
    setBed(state, 1, 'pepper', 1, 60);    // sprout
    setBed(state, 2, 'turnip', 3, 75);    // ripe turnip
    setBed(state, 3, 'moonberry', 2, 55); // growing
    setBed(state, 4, 'sunmelon', 5, 90);  // ripe melon
    setBed(state, 5, 'peas', 0, 40);      // seed
    setBed(state, 6, 'pepper', 3, 70);    // ripe pepper
    setBed(state, 7, 'turnip', 1, 50);    // sprout
    setBed(state, 8, 'moonberry', 4, 80); // ripe berry
    setBed(state, 9, 'sunmelon', 3, 65);  // flowering
    setBed(state, 10, 'peas', 1, 45);     // sprout
    setBed(state, 11, 'pepper', 2, 58, true); // growing + a pest to shoo
    state.mouse = { x: 560, y: 330, inside: true };
    state.message = 'Day 3 of Spring — the beds are humming. Water the dry ones!';
    return state;
  }

  if (shot === 'harvest') {
    state.totalDay = 4;
    state.weather = 'sunny';
    state.coins = 156;
    state.tool = 'basket';
    state.selectedCrop = 'pepper';
    state.seeds = { peas: 3, pepper: 2, turnip: 4, moonberry: 1, sunmelon: 1 };
    state.harvest = { peas: 8, pepper: 5, turnip: 4, moonberry: 2, sunmelon: 1 };
    state.goal = { kind: 'earn', text: 'Earn 40 coins today', target: 40, progress: 34, done: false, reward: 18, day: 4 };
    state.earnedToday = 34;
    state.harvestedToday = 4;
    setBed(state, 0, 'peas', 2, 70);
    setBed(state, 1, 'pepper', 3, 65);
    setBed(state, 2, 'turnip', 3, 70);
    setBed(state, 3, 'moonberry', 4, 75);
    setBed(state, 4, 'sunmelon', 5, 80);
    setBed(state, 5, 'peas', 2, 60);
    setBed(state, 6, 'pepper', 1, 50);
    setBed(state, 7, 'turnip', 2, 55);
    setBed(state, 8, 'moonberry', 2, 60);
    setBed(state, 9, 'sunmelon', 4, 70);
    setBed(state, 10, 'peas', 0, 45);
    setBed(state, 11, 'pepper', 3, 65);
    // Coin popups from a just-finished harvest.
    state.popups = [
      { bed: 0, text: '+6 coins', color: '#d9a400', life: 1.2, max: 1.4 },
      { bed: 2, text: '+12 coins', color: '#d9a400', life: 0.9, max: 1.4 },
      { bed: 4, text: '+30 coins', color: '#d9a400', life: 1.3, max: 1.4 },
      { bed: -1, text: 'Goal! +18', color: '#d9a400', life: 1.0, max: 1.4 },
    ];
    state.mouse = { x: 770, y: 300, inside: true };
    state.message = 'Harvested a Sunmelon for 30 coins! The basket is filling up.';
    return state;
  }

  if (shot === 'end') {
    // Play a real day out, then end it, so the summary is genuine.
    state.totalDay = 2;
    state.coins = 96;
    state.seeds = { peas: 4, pepper: 3, turnip: 2, moonberry: 1, sunmelon: 1 };
    state.harvest = { peas: 3, pepper: 2, turnip: 1, moonberry: 0, sunmelon: 0 };
    setBed(state, 0, 'peas', 2, 80);
    setBed(state, 1, 'pepper', 2, 70);
    setBed(state, 2, 'turnip', 1, 60);
    setBed(state, 3, 'moonberry', 3, 65);
    setBed(state, 4, 'sunmelon', 3, 75);
    setBed(state, 5, 'peas', 1, 55);
    setBed(state, 6, 'pepper', 0, 50);
    setBed(state, 7, 'turnip', 3, 70);
    setBed(state, 8, 'moonberry', 1, 60);
    setBed(state, 9, 'sunmelon', 2, 65);
    setBed(state, 10, 'peas', 2, 70);
    setBed(state, 11, 'pepper', 2, 60);
    state.harvestedToday = 3;
    state.earnedToday = 30;
    state.stats.harvested = 3;
    state.stats.earned = 30;
    state.rng = makeRng(seed + 7);
    endDay(state);
    state.time = 0.6;
    return state;
  }

  return state;
}

export { CROPS };
