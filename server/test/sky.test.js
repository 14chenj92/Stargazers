const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { horizontal, moonAt, skyFor, sunPosition } = require('../utils/sky');
const constellations = require('../data/constellations.json');

const SF = [37.7749, -122.4194];
const near = (actual, expected, within) =>
  assert.ok(Math.abs(actual - expected) <= within, `${actual} should be within ${within} of ${expected}`);

test('there are 88 constellations', () => {
  assert.strictEqual(Object.keys(constellations).length, 88);
});

test('Polaris sits about as high as your latitude, due north, at any hour', () => {
  for (let hour = 0; hour < 24; hour += 3) {
    const { altitude, azimuth } = horizontal({ ra: 37.95, dec: 89.26 }, Date.UTC(2026, 10, 30, hour), ...SF);
    near(altitude, SF[0], 1);
    near(Math.min(azimuth, 360 - azimuth), 0, 1.5);
  }
});

test('the Southern Cross never rises in San Francisco but does in Sydney', () => {
  let seen = false;
  for (let hour = 0; hour < 24; hour += 1) {
    const time = Date.UTC(2026, 5, 1, hour);
    assert.strictEqual(skyFor('cru', time, ...SF).visibility, 'BELOW_HORIZON');
    if (skyFor('cru', time, -33.87, 151.21).visibility === 'UP') seen = true;
  }
  assert.ok(seen);
});

test('Orion is up on a January evening in San Francisco, and lost in daylight at noon in July', () => {
  const winter = skyFor('ori', Date.parse('2026-01-25T21:00-08:00'), ...SF);
  assert.strictEqual(winter.visibility, 'UP');
  assert.strictEqual(winter.direction, 'S');
  assert.strictEqual(skyFor('ori', Date.parse('2026-07-15T12:00-07:00'), ...SF).visibility, 'DAYLIGHT');
});

test('the sun crosses the equator at the March equinox and peaks at the June solstice', () => {
  near(sunPosition(Date.UTC(2026, 2, 20, 14, 46)).dec, 0, 0.1);
  near(sunPosition(Date.UTC(2026, 5, 21, 8, 24)).dec, 23.44, 0.1);
});

test('moon phases match published new and full moons', () => {
  assert.strictEqual(moonAt(Date.UTC(2024, 3, 8, 18, 21)).name, 'New Moon');
  assert.strictEqual(moonAt(Date.UTC(2024, 2, 25, 7)).name, 'Full Moon');
});

test('the server and client agree about the moon', async () => {
  const file = path.join(__dirname, '../../client/src/utils/moon.js');
  const source = fs.readFileSync(file, 'utf8');
  const client = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  for (let i = 0; i < 400; i += 1) {
    const time = Date.UTC(2020, 0, 1) + i * 7.3 * 86400000;
    const { phase, name, illumination } = client.moonAt(time);
    const server = moonAt(time);
    near(server.phase, phase, 1e-9);
    assert.deepStrictEqual([server.name, server.illumination], [name, illumination]);
  }
});
