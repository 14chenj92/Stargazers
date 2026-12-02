import React from 'react';

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

const ProgressRing = ({ value, total }) => (
  <svg className="progress-ring" viewBox="0 0 120 120" role="img" aria-label={`${value} of ${total} constellations found`}>
    <circle cx="60" cy="60" r={RADIUS} className="ring-track" />
    <circle cx="60" cy="60" r={RADIUS} className="ring-value" strokeDasharray={`${(value / total) * LENGTH} ${LENGTH}`} transform="rotate(-90 60 60)" />
    <text x="60" y="62" className="ring-number">{value}</text>
    <text x="60" y="82" className="ring-total">of {total} found</text>
  </svg>
);

export default ProgressRing;
