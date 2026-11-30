import constellations from './constellations';

export const CONDITIONS = { CLEAR: 'Clear', HAZY: 'Hazy', CLOUDY: 'Partly cloudy' };
export const EQUIPMENT = { EYE: 'Naked eye', BINOCULARS: 'Binoculars', TELESCOPE: 'Telescope' };
export const VISIBILITY = {
  UP: 'Up in a dark sky',
  LOW: 'Low on the horizon',
  DAYLIGHT: 'Up, but in daylight',
  BELOW_HORIZON: 'Below the horizon',
};

const names = Object.fromEntries(constellations);
export const constellationName = (id) => names[id] || id;

// A <input type="datetime-local"> value is local time with no zone.
export const toInput = (time) => {
  const date = new Date(time);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const fromInput = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};
