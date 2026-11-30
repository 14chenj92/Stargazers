const DAY = 86400000;
const HOUR = 3600000;
const SYNODIC_MONTH = 29.530588853;
const NAMES = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];

const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);

// Moon-sun elongation as a 0-1 fraction (0 new, 0.5 full), from the main terms in
// Meeus, "Astronomical Algorithms", ch. 48.
const phaseAt = (time) => {
  const T = (time / DAY + 2440587.5 - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mm = 134.9633964 + 477198.8675055 * T;
  const elongation =
    D + 6.289 * sin(Mm) - 2.1 * sin(M) + 1.274 * sin(2 * D - Mm) +
    0.658 * sin(2 * D) + 0.214 * sin(2 * Mm) + 0.11 * sin(D);
  return (((elongation / 360) % 1) + 1) % 1;
};

// Moon's ecliptic longitude in degrees, from the main terms in Meeus ch. 47.
export const moonLongitude = (time) => {
  const T = (time / DAY + 2440587.5 - 2451545) / 36525;
  const L = 218.3164477 + 481267.88123421 * T;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mm = 134.9633964 + 477198.8675055 * T;
  const F = 93.272095 + 483202.0175233 * T;
  const longitude =
    L + 6.289 * sin(Mm) + 1.274 * sin(2 * D - Mm) + 0.658 * sin(2 * D) +
    0.214 * sin(2 * Mm) - 0.185 * sin(M) - 0.114 * sin(2 * F) +
    0.059 * sin(2 * D - 2 * Mm) + 0.057 * sin(2 * D - M - Mm) +
    0.053 * sin(2 * D + Mm) + 0.046 * sin(2 * D - M) - 0.041 * sin(M - Mm);
  return ((longitude % 360) + 360) % 360;
};

export const moonAt = (time = Date.now()) => {
  const phase = phaseAt(time);
  const quarter = Math.round(phase * 4);
  // Treat the half day either side of a principal phase as that phase.
  const nearQuarter = Math.abs(phase * 4 - quarter) * (SYNODIC_MONTH / 4) < 0.5;
  const index = nearQuarter ? (quarter % 4) * 2 : Math.floor(phase * 4) * 2 + 1;
  return {
    phase,
    name: NAMES[index],
    illumination: Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100),
  };
};

// First time after `from` that the phase passes `target` (0 = new, 0.5 = full).
export const nextPhase = (target, from) => {
  const offset = (time) => (phaseAt(time) - target + 1) % 1;
  let time = from;
  while (offset(time + HOUR) >= offset(time)) time += HOUR;
  // Narrow down within the hour so the result lands on the right calendar day.
  let low = time;
  let high = time + HOUR;
  while (high - low > 1000) {
    const middle = (low + high) / 2;
    if (offset(middle) < 0.5) high = middle;
    else low = middle;
  }
  return high;
};

const pacificClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hourCycle: 'h23',
  year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric',
});

// Pacific wall-clock time, to the hour, expressed as if it were UTC.
const pacificAsUtc = (time) => {
  const part = Object.fromEntries(pacificClock.formatToParts(time).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(part.year, part.month - 1, part.day, part.hour);
};

// 9 PM today in the Bay Area, whatever time zone the visitor is in.
export const bayAreaTonight = (now = Date.now()) => {
  const wall = new Date(pacificAsUtc(now)).setUTCHours(21);
  const guess = wall + 8 * HOUR;
  return guess + (wall - pacificAsUtc(guess));
};

// Bay Area calendar days until the next full moon; 0 means it is today.
export const daysToFullMoon = (now = Date.now()) => {
  const tonight = bayAreaTonight(now);
  // Three hours after the previous 9 PM, so clock changes (at 2 AM) don't matter.
  const midnight = bayAreaTonight(tonight - DAY) + 3 * HOUR;
  const full = nextPhase(0.5, midnight);
  return Math.floor(bayAreaTonight(full) / DAY) - Math.floor(tonight / DAY);
};

export const DAY_MS = DAY;
