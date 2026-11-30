// Trims d3-celestial's data files into src/data/sky.json.
// Usage: node scripts/build-star-data.js <folder containing the d3-celestial data files>
// Source: https://github.com/ofrohn/d3-celestial/tree/master/data (see src/data/LICENSE.txt)
const fs = require('fs');
const path = require('path');

const read = (name) => JSON.parse(fs.readFileSync(path.join(process.argv[2], name), 'utf8'));
const round = (n) => Math.round(n * 100) / 100;
const ra = (n) => round((n + 360) % 360);

const names = read('starnames.json');

// [right ascension, declination, magnitude, color index, constellation, name]
const stars = read('stars.6.json').features
  .map(({ id, properties, geometry: { coordinates: [lon, lat] } }) => {
    const info = names[id] || {};
    const star = [ra(lon), round(lat), properties.mag, round(Number(properties.bv) || 0), (info.c || '').toLowerCase()];
    if (info.name) star.push(info.name);
    return star;
  })
  .sort((a, b) => a[2] - b[2]);

// Serpens has two separate parts, so features with the same id are merged.
const lines = {};
read('constellations.lines.json').features.forEach(({ id, geometry }) => {
  const key = id.slice(0, 3).toLowerCase();
  lines[key] = [...(lines[key] || []), ...geometry.coordinates.map((line) => line.map(([lon, lat]) => [ra(lon), round(lat)]))];
});

const out = path.join(__dirname, '../src/data/sky.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ stars, lines }));
console.log(`${stars.length} stars, ${Object.keys(lines).length} constellations, ${fs.statSync(out).size} bytes`);
