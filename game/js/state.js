// The garden's state: beds, soil moisture, tools, coins and inventories.
// One state object is the whole game; render.js only draws it, input.js
// only changes it through the actions here.
import { CROPS, CROP_ORDER, isRipe, sellPrice, stageOf } from './crops.js';
import { DAYS_PER_SEASON, rollDailyGoal, rollWeather, seasonAt } from './seasons.js';
import { makeRng } from './rng.js';

export const BED_ROWS = 3;
export const BED_COLS = 4;
export const BED_COUNT = BED_ROWS * BED_COLS;
export const CAN_CAPACITY = 100;
export const WATER_PER_USE = 34;
export const DRY_PER_DAY = 25;

export function emptyBed() {
  return { crop: null, progress: 0, moisture: 40, pest: false };
}

export function newGame(seed) {
  const rng = makeRng(seed);
  const state = {
    seed,
    rng,
    screen: 'title', // title | play | summary
    totalDay: 1,
    weather: 'sunny',
    coins: 40,
    canWater: CAN_CAPACITY,
    tool: 'can', // can | hoe | basket
    selectedCrop: 'peas',
    seeds: { peas: 4, pepper: 2, turnip: 2, moonberry: 1, sunmelon: 1 },
    harvest: { peas: 0, pepper: 0, turnip: 0, moonberry: 0, sunmelon: 0 },
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    goal: rollDailyGoal(rng, 1),
    earnedToday: 0,
    harvestedToday: 0,
    plantedToday: 0,
    wateredToday: 0,
    popups: [],
    pestsToday: 0,
    message: 'Welcome to Verdant Vale! Plant a seed, water it, harvest it.',
    muted: false,
    summary: null,
    shopOpen: false,
    shopPage: 0,
    time: 0,
    mouse: { x: 640, y: 420, inside: false },
    stats: { earned: 0, harvested: 0, planted: 0, days: 0 },
  };
  state.weather = rollWeather(rng, seasonAt(1).id);
  return state;
}

export function seasonOf(state) {
  return seasonAt(state.totalDay);
}

// ---- tools and planting ----

export function selectTool(state, tool) {
  state.tool = tool;
  state.message = toolMessage(tool);
}

function toolMessage(tool) {
  if (tool === 'can') return 'Watering can in hand. Click a bed to water it.';
  if (tool === 'hoe') return 'Hoe in hand. Click a bed to plant the chosen seed.';
  return 'Harvest basket in hand. Click a ripe crop to gather it.';
}

export function selectCrop(state, cropId) {
  state.selectedCrop = cropId;
  state.tool = 'hoe';
  const crop = CROPS[cropId];
  state.message = `${crop.name} selected — ${crop.blurb}`;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const crop = CROPS[state.selectedCrop];
  if (bed.crop !== null) {
    state.message = 'That bed is already planted.';
    return false;
  }
  if ((state.seeds[state.selectedCrop] ?? 0) <= 0) {
    state.message = `No ${crop.name} seeds left — buy more at the shop.`;
    return false;
  }
  state.seeds[state.selectedCrop] -= 1;
  bed.crop = crop.id;
  bed.progress = 0;
  state.plantedToday += 1;
  state.stats.planted += 1;
  bumpGoal(state, 'plant');
  addPopup(state, bedIndex, 'planted', '#3f9e4d');
  state.message = `${crop.name} planted. Water it so it can grow.`;
  return true;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.canWater < WATER_PER_USE) {
    state.message = 'The can is nearly empty — refill at the well.';
    return false;
  }
  state.canWater -= WATER_PER_USE;
  bed.moisture = Math.min(100, bed.moisture + 60);
  state.wateredToday += 1;
  bumpGoal(state, 'water');
  addPopup(state, bedIndex, '+water', '#2f7fd0');
  state.message = 'Splish! The soil drinks it in.';
  return true;
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) {
    state.message = 'The can is already full.';
    return false;
  }
  state.canWater = CAN_CAPACITY;
  state.message = 'Can refilled at the well. Fresh and full.';
  return true;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.crop === null) {
    state.message = 'Nothing grows in that bed yet.';
    return false;
  }
  const crop = CROPS[bed.crop];
  if (!isRipe(crop, bed.progress)) {
    const stage = stageOf(crop, bed.progress);
    state.message = `${crop.name} is not ripe yet — stage ${stage + 1} of 5.`;
    return false;
  }
  const price = sellPrice(crop, seasonOf(state).id);
  state.coins += price;
  state.earnedToday += price;
  state.stats.earned += price;
  state.harvest[bed.crop] += 1;
  state.harvestedToday += 1;
  state.stats.harvested += 1;
  bumpGoal(state, 'harvest');
  bumpGoal(state, 'earn', price);
  addPopup(state, bedIndex, `+${price} coins`, '#d9a400');
  state.message = `Harvested a ${crop.name} for ${price} coins!`;
  state.beds[bedIndex] = { crop: null, progress: 0, moisture: bed.moisture, pest: false };
  return true;
}

export function shooPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.pest) return false;
  bed.pest = false;
  state.message = 'Shooed! The pest scuttles off.';
  addPopup(state, bedIndex, 'shooed!', '#7a4a21');
  return true;
}

// ---- shop ----

export function buySeeds(state, cropId, count) {
  const crop = CROPS[cropId];
  const cost = crop.seedCost * count;
  if (state.coins < cost) {
    state.message = `Not enough coins for ${count} ${crop.name} seeds (${cost} coins).`;
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + count;
  state.message = `Bought ${count} ${crop.name} seeds for ${cost} coins.`;
  return true;
}

// ---- goals and popups ----

export function bumpGoal(state, kind, amount) {
  const goal = state.goal;
  if (goal.done || goal.kind !== kind) return;
  goal.progress += amount ?? 1;
  if (goal.progress >= goal.target) {
    goal.done = true;
    state.coins += goal.reward;
    state.earnedToday += goal.reward;
    state.message = `Daily goal done! +${goal.reward} coins.`;
    addPopup(state, -1, `Goal! +${goal.reward}`, '#d9a400');
  }
}

export function addPopup(state, bedIndex, text, color) {
  state.popups.push({ bed: bedIndex, text, color, life: 1.4, max: 1.4 });
}

export function tickPopups(state, dt) {
  for (const popup of state.popups) popup.life -= dt;
  state.popups = state.popups.filter((popup) => popup.life > 0);
}

// ---- the day's end ----

export function endDay(state) {
  const seasonBefore = seasonOf(state);
  const harvested = state.harvestedToday;
  const earned = state.earnedToday;
  let rained = false;
  let grown = 0;
  let withered = 0;

  // Overnight: watered crops grow, soil dries, pests nibble.
  for (const bed of state.beds) {
    if (bed.crop !== null) {
      if (bed.pest) {
        bed.progress = Math.max(0, bed.progress - 1);
        withered += 1;
        bed.pest = false;
      } else if (bed.moisture > 0) {
        bed.progress += 1;
        grown += 1;
      }
    }
    bed.moisture = Math.max(0, bed.moisture - DRY_PER_DAY);
  }

  state.totalDay += 1;
  state.stats.days += 1;
  const season = seasonOf(state);
  state.weather = rollWeather(state.rng, season.id);
  if (state.weather === 'rainy') {
    rained = true;
    for (const bed of state.beds) bed.moisture = 100;
  }

  // A couple of pests arrive with the morning.
  const pestCount = state.rng() < 0.5 ? 1 : 2;
  state.pestsToday = 0;
  for (let i = 0; i < pestCount; i += 1) {
    const index = Math.floor(state.rng() * BED_COUNT);
    const bed = state.beds[index];
    if (bed.crop !== null && !bed.pest) {
      bed.pest = true;
      state.pestsToday += 1;
    }
  }

  const seasonChanged = season.id !== seasonBefore.id;
  state.goal = rollDailyGoal(state.rng, state.totalDay);
  state.earnedToday = 0;
  state.harvestedToday = 0;
  state.plantedToday = 0;
  state.wateredToday = 0;
  state.summary = {
    day: state.totalDay - 1,
    harvested,
    earned,
    grown,
    withered,
    rained,
    seasonChanged,
    seasonName: season.name,
    weather: state.weather,
  };
  state.screen = 'summary';
  state.message = seasonChanged
    ? `A new season begins: ${season.name}!`
    : `Day ${state.totalDay} dawns in ${season.name}.`;
  return state.summary;
}

export function startNewDay(state) {
  state.screen = 'play';
  state.summary = null;
}

export function seasonBonusCrop(state) {
  return CROPS[seasonOf(state).bonusCrop];
}

export function cropCounts(state) {
  return CROP_ORDER.map((id) => ({
    crop: CROPS[id],
    seeds: state.seeds[id] ?? 0,
    harvest: state.harvest[id] ?? 0,
  }));
}
