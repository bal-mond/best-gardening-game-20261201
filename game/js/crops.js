// The five original crops of Verdant Vale. Each one pays off on its own
// schedule: quick cheap peas, a slow valuable melon, and three in between.
// growDays is how many watered days a seed needs to turn ripe. sell is the
// base coin value of one harvested crop; bonusSeason names the season that
// pays 50% extra for it.
export const CROPS = {
  peas: {
    id: 'peas',
    name: 'Sprout Peas',
    short: 'Peas',
    seedCost: 2,
    sell: 6,
    growDays: 2,
    bonusSeason: 'spring',
    leaf: '#3f9e4d',
    ripe: '#7ed957',
    flower: '#f2f7e9',
    blurb: 'Quick and cheap. Ready in 2 watered days.',
  },
  pepper: {
    id: 'pepper',
    name: 'Ember Pepper',
    short: 'Pepper',
    seedCost: 5,
    sell: 14,
    growDays: 3,
    bonusSeason: 'summer',
    leaf: '#2e7d32',
    ripe: '#e8491d',
    flower: '#fff3c4',
    blurb: 'Hot and bright. Loves a summer sun.',
  },
  turnip: {
    id: 'turnip',
    name: 'Frost Turnip',
    short: 'Turnip',
    seedCost: 4,
    sell: 12,
    growDays: 3,
    bonusSeason: 'winter',
    leaf: '#4d7c5f',
    ripe: '#e8e4f0',
    flower: '#b8a7e6',
    blurb: 'Sweet after a cold night. Winter favourite.',
  },
  moonberry: {
    id: 'moonberry',
    name: 'Moonberry',
    short: 'Berry',
    seedCost: 8,
    sell: 22,
    growDays: 4,
    bonusSeason: null,
    leaf: '#3b2d5c',
    ripe: '#8b5cf6',
    flower: '#d8b4fe',
    blurb: 'Glows at dusk. Steady, handsome earner.',
  },
  sunmelon: {
    id: 'sunmelon',
    name: 'Sunmelon',
    short: 'Melon',
    seedCost: 10,
    sell: 30,
    growDays: 5,
    bonusSeason: 'autumn',
    leaf: '#1f7a3d',
    ripe: '#f7b731',
    flower: '#ffd93d',
    blurb: 'Slow and grand. The biggest payday in the vale.',
  },
};

export const CROP_ORDER = ['peas', 'pepper', 'turnip', 'moonberry', 'sunmelon'];

// Growth stage names, one per visible step from seed to ripe.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Flowering', 'Ripe'];

// Stage of a crop from its watered-day progress: 0..4.
export function stageOf(crop, progress) {
  if (progress >= crop.growDays) return 4;
  return Math.min(3, Math.floor((progress / crop.growDays) * 4));
}

export function isRipe(crop, progress) {
  return progress >= crop.growDays;
}

// Coins one harvested crop sells for on the given season.
export function sellPrice(crop, seasonId) {
  const bonus = crop.bonusSeason !== null && crop.bonusSeason === seasonId;
  return bonus ? Math.round(crop.sell * 1.5) : crop.sell;
}
