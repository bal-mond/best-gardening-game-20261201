// Seasons, the calendar and the weather of Verdant Vale.
// A season lasts 7 days; the year turns Spring, Summer, Autumn, Winter.
// Each season names one bonus crop (see crops.js) and its own palette.
import { pickFrom, rollChance } from './rng.js';

export const SEASONS = {
  spring: {
    id: 'spring',
    name: 'Spring',
    bonusCrop: 'peas',
    sky: '#aee3f5',
    grass: '#7cc46a',
    grassDark: '#5da94f',
    accent: '#ff8fb3',
    blurb: 'Soft rain, fresh shoots.',
  },
  summer: {
    id: 'summer',
    name: 'Summer',
    bonusCrop: 'pepper',
    sky: '#8fd4ff',
    grass: '#6fbf4a',
    grassDark: '#4f9c35',
    accent: '#ffb703',
    blurb: 'Long sun, thirsty soil.',
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn',
    bonusCrop: 'sunmelon',
    sky: '#f6c98f',
    grass: '#a8a04a',
    grassDark: '#7d7a33',
    accent: '#e07a2f',
    blurb: 'Golden light, heavy fruit.',
  },
  winter: {
    id: 'winter',
    name: 'Winter',
    bonusCrop: 'turnip',
    sky: '#cdd8e8',
    grass: '#8fae8b',
    grassDark: '#6d8a6b',
    accent: '#7fb3e8',
    blurb: 'Cold nights, sweet roots.',
  },
};

export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
export const DAYS_PER_SEASON = 7;

export function seasonAt(totalDay) {
  const index = Math.floor((totalDay - 1) / DAYS_PER_SEASON) % SEASON_ORDER.length;
  return SEASONS[SEASON_ORDER[index]];
}

export function dayInSeason(totalDay) {
  return ((totalDay - 1) % DAYS_PER_SEASON) + 1;
}

// Weather for a day: sunny, cloudy or rainy. Rain waters every bed.
export function rollWeather(rng, seasonId) {
  const rainChance = seasonId === 'spring' ? 0.35 : seasonId === 'winter' ? 0.25 : 0.15;
  if (rollChance(rng, rainChance)) return 'rainy';
  if (rollChance(rng, 0.35)) return 'cloudy';
  return 'sunny';
}

export function weatherLabel(weather) {
  if (weather === 'rainy') return 'Rain';
  if (weather === 'cloudy') return 'Cloud';
  return 'Sunny';
}

export function weatherIcon(weather) {
  if (weather === 'rainy') return '🌧';
  if (weather === 'cloudy') return '⛅';
  return '☀️';
}

// A fresh daily goal: harvest a crop, earn coins, or water beds.
export function rollDailyGoal(rng, totalDay) {
  const kinds = [
    { kind: 'harvest', text: 'Harvest 4 crops today', target: 4, reward: 15 },
    { kind: 'earn', text: 'Earn 40 coins today', target: 40, reward: 18 },
    { kind: 'water', text: 'Water 6 beds today', target: 6, reward: 12 },
    { kind: 'plant', text: 'Plant 3 seeds today', target: 3, reward: 10 },
  ];
  const goal = pickFrom(rng, kinds);
  return { ...goal, progress: 0, done: false, day: totalDay };
}

export function goalDone(goal) {
  return goal.progress >= goal.target;
}
