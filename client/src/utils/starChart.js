import sky from '../data/sky.json';

const RAD = Math.PI / 180;
const DAY = 86400000;

// Unit vector pointing at a sky position. Averaging these avoids trouble at the poles and at 0h.
const toVector = ([ra, dec]) => [
  Math.cos(dec * RAD) * Math.cos(ra * RAD),
  Math.cos(dec * RAD) * Math.sin(ra * RAD),
  Math.sin(dec * RAD),
];

const centerOf = (points) => {
  const [x, y, z] = points.map(toVector).reduce((a, b) => a.map((n, i) => n + b[i]), [0, 0, 0]);
  return [(Math.atan2(y, x) / RAD + 360) % 360, Math.atan2(z, Math.hypot(x, y)) / RAD];
};

// Stereographic projection: flattens the sky around a center, keeping shapes true.
// East is on the left, because we look up at the sky rather than down at a map.
const projector = ([ra0, dec0]) => {
  const sin0 = Math.sin(dec0 * RAD);
  const cos0 = Math.cos(dec0 * RAD);
  return ([ra, dec]) => {
    const dRa = (ra - ra0) * RAD;
    const sinDec = Math.sin(dec * RAD);
    const cosDec = Math.cos(dec * RAD);
    const cosDistance = sin0 * sinDec + cos0 * cosDec * Math.cos(dRa);
    if (cosDistance < -0.5) return null; // far behind the viewer
    const k = 2 / (1 + cosDistance);
    return [-k * cosDec * Math.sin(dRa), -k * (cos0 * sinDec - sin0 * cosDec * Math.cos(dRa))];
  };
};

const starColor = (bv) => {
  if (bv < 0) return '#b8ccff';
  if (bv < 0.4) return '#e6ebff';
  if (bv < 0.9) return '#fff6e3';
  if (bv < 1.4) return '#ffdcae';
  return '#ffb37a';
};

const starRadius = (mag) => Math.max(0.6, 5.6 - mag * 0.9);

// Puts names beside the brightest stars, skipping any that would collide or leave the chart.
const placeLabels = (stars, width, height, limit) => {
  const boxes = [];
  const labels = [];
  stars.filter((star) => star.member && star.name).forEach((star) => {
    // Double stars can share a name; label only the brighter one.
    if (labels.length >= limit || labels.some(({ name }) => name === star.name)) return;
    const w = star.name.length * 8 + 4;
    const gap = star.r + 5;
    const spot = [[star.x + gap, 'start'], [star.x - gap, 'end']].find(([x, anchor]) => {
      const left = anchor === 'start' ? x : x - w;
      const top = star.y - 9;
      const inside = left > 4 && left + w < width - 4 && top > 4 && top + 18 < height - 4;
      return inside && boxes.every((b) => left > b.left + b.w || left + w < b.left || top > b.top + 18 || top + 18 < b.top);
    });
    if (!spot) return;
    const [x, anchor] = spot;
    boxes.push({ left: anchor === 'start' ? x : x - w, top: star.y - 9, w });
    labels.push({ name: star.name, x, y: star.y + 5, anchor });
  });
  return labels;
};

export const buildChart = (id, width, height) => {
  const lines = sky.lines[id];
  const points = lines.flat();
  const project = projector(centerOf(points));

  // Zoom so the figure fits with a margin, without magnifying tiny ones too far.
  const flat = points.map(project);
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const middle = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  const span = (values) => Math.max(Math.max(...values) - Math.min(...values), 10 * RAD);
  const scale = 0.72 * Math.min(width / span(xs), height / span(ys));
  const place = (point) => {
    const p = project(point);
    return p && [width / 2 + (p[0] - middle[0]) * scale, height / 2 + (p[1] - middle[1]) * scale];
  };
  const onChart = ([x, y]) => x > -10 && x < width + 10 && y > -10 && y < height + 10;

  const toPaths = (set) => set
    .map((line) => line.map(place))
    .filter((line) => line.every(Boolean) && line.some(onChart))
    .map((line) => line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));

  const stars = [];
  sky.stars.forEach(([ra, dec, mag, bv, constellation, name]) => {
    const p = place([ra, dec]);
    if (p && onChart(p)) {
      stars.push({ x: p[0], y: p[1], mag, r: starRadius(mag), color: starColor(bv), member: constellation === id, name });
    }
  });

  return {
    stars,
    lines: toPaths(lines),
    neighbors: Object.keys(sky.lines).filter((key) => key !== id).flatMap((key) => toPaths(sky.lines[key])),
    labels: placeLabels(stars, width, height, width < 600 ? 6 : 10),
  };
};

export const constellationFacts = (id) => {
  const members = sky.stars.filter((star) => star[4] === id);
  const [ra] = centerOf(sky.lines[id].flat());
  // At 9 PM the sky due south has right ascension = sun's + 135 degrees, and the sun is at 0 on March 20.
  const offset = ((ra - 135 + 540) % 360) - 180;
  const best = new Date(Date.UTC(2026, 2, 20) + (offset / 0.9856) * DAY);
  return {
    brightest: members.find((star) => star[5])?.[5],
    visible: members.length,
    month: best.toLocaleDateString(undefined, { month: 'long', timeZone: 'UTC' }),
  };
};

// A small outline of the figure, as SVG polyline points in a size x size box.
const thumbnails = {};

export const thumbnail = (id, size = 44) => {
  if (thumbnails[id]) return thumbnails[id];
  const lines = sky.lines[id];
  const project = projector(centerOf(lines.flat()));
  const flat = lines.map((line) => line.map(project));
  const [xs, ys] = [0, 1].map((axis) => flat.flat().map((p) => p[axis]));
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = (size - 8) / Math.max(right - left, bottom - top);
  const fit = (n, low, high) => (size / 2 + (n - (low + high) / 2) * scale).toFixed(1);
  thumbnails[id] = flat.map((line) => line.map(([x, y]) => `${fit(x, left, right)},${fit(y, top, bottom)}`).join(' '));
  return thumbnails[id];
};

export const declination = (id) => centerOf(sky.lines[id].flat())[1];
