import React from 'react';

// Main stars of Orion: [x, y, radius]
const STARS = {
  meissa: [58, 14, 1.8], betelgeuse: [34, 34, 4], bellatrix: [76, 38, 2.8],
  alnitak: [46, 68, 2.6], alnilam: [53, 64, 2.6], mintaka: [60, 60, 2.6],
  saiph: [42, 104, 2.6], rigel: [82, 98, 4],
};
const LINES = [
  ['meissa', 'betelgeuse'], ['meissa', 'bellatrix'], ['betelgeuse', 'alnitak'], ['bellatrix', 'mintaka'],
  ['alnitak', 'alnilam'], ['alnilam', 'mintaka'], ['alnitak', 'saiph'], ['mintaka', 'rigel'], ['saiph', 'rigel'],
];
const COLORS = { betelgeuse: '#ffb37a', rigel: '#bfd0ff' };

const Orion = () => (
  <svg viewBox="20 4 76 110" aria-hidden="true">
    {LINES.map(([a, b]) => (
      <line key={a + b} x1={STARS[a][0]} y1={STARS[a][1]} x2={STARS[b][0]} y2={STARS[b][1]} stroke="#8d93c4" strokeWidth="0.8" />
    ))}
    {Object.entries(STARS).map(([name, [x, y, r]]) => (
      <circle key={name} cx={x} cy={y} r={r} fill={COLORS[name] || '#f4f2ee'} />
    ))}
  </svg>
);

export default Orion;
