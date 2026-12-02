// Where things are in the sky, accurate to about a degree: plenty for "was it up?".
// The moon formulas match client/src/utils/moon.js (a test keeps them in step).
const constellations = require('../data/constellations.json');

const DAY = 86400000;
const RAD = Math.PI / 180;
const sin = (degrees) => Math.sin(degrees * RAD);
const cos = (degrees) => Math.cos(degrees * RAD);
const wrap = (degrees) => ((degrees % 360) + 360) % 360;

// Days since noon on 1 January 2000 (J2000).
const daysSince2000 = (time) => time / DAY + 2440587.5 - 2451545;

const PHASES = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
const SYNODIC_MONTH = 29.530588853;

// Meeus, "Astronomical Algorithms", ch. 48.
const moonAt = (time) => {
  const T = daysSince2000(time) / 36525;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mm = 134.9633964 + 477198.8675055 * T;
  const elongation =
    D + 6.289 * sin(Mm) - 2.1 * sin(M) + 1.274 * sin(2 * D - Mm) +
    0.658 * sin(2 * D) + 0.214 * sin(2 * Mm) + 0.11 * sin(D);
  const phase = wrap(elongation) / 360;
  const quarter = Math.round(phase * 4);
  const nearQuarter = Math.abs(phase * 4 - quarter) * (SYNODIC_MONTH / 4) < 0.5;
  return {
    phase,
    name: PHASES[nearQuarter ? (quarter % 4) * 2 : Math.floor(phase * 4) * 2 + 1],
    illumination: Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100),
  };
};

const sunPosition = (time) => {
  const n = daysSince2000(time);
  const g = 357.528 + 0.9856003 * n;
  const longitude = 280.46 + 0.9856474 * n + 1.915 * sin(g) + 0.02 * sin(2 * g);
  const tilt = 23.439;
  return {
    ra: wrap(Math.atan2(cos(tilt) * sin(longitude), cos(longitude)) / RAD),
    dec: Math.asin(sin(tilt) * sin(longitude)) / RAD,
  };
};

// Turns a fixed sky position into height above the horizon and compass bearing,
// which depend on how far Earth has turned at that time and place.
const horizontal = ({ ra, dec }, time, latitude, longitude) => {
  const siderealTime = 280.46061837 + 360.98564736629 * daysSince2000(time) + longitude;
  const hourAngle = siderealTime - ra;
  const height = sin(latitude) * sin(dec) + cos(latitude) * cos(dec) * cos(hourAngle);
  return {
    altitude: Math.asin(Math.max(-1, Math.min(1, height))) / RAD,
    azimuth: wrap(Math.atan2(
      -cos(dec) * sin(hourAngle),
      sin(dec) * cos(latitude) - cos(dec) * cos(hourAngle) * sin(latitude)
    ) / RAD),
  };
};

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const CIVIL_TWILIGHT = -6; // the sun's height below which bright stars come out
const LOW = 10;

const skyFor = (id, time, latitude, longitude) => {
  const { altitude, azimuth } = horizontal(constellations[id], time, latitude, longitude);
  const sun = horizontal(sunPosition(time), time, latitude, longitude);
  let visibility = 'UP';
  if (altitude < 0) visibility = 'BELOW_HORIZON';
  else if (sun.altitude > CIVIL_TWILIGHT) visibility = 'DAYLIGHT';
  else if (altitude < LOW) visibility = 'LOW';
  const moon = moonAt(time);
  return {
    altitude: Math.round(altitude),
    direction: DIRECTIONS[Math.round(azimuth / 45) % 8],
    visibility,
    moonPhase: moon.name,
    moonFraction: moon.phase,
    moonIllumination: moon.illumination,
  };
};

const isConstellation = (id) => Object.prototype.hasOwnProperty.call(constellations, id);

module.exports = { skyFor, moonAt, sunPosition, horizontal, isConstellation };
