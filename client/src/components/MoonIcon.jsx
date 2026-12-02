import React from 'react';

// `detailed` adds shading and a soft edge; use it once per page, since its gradient ids are global.
const MoonIcon = ({ phase, south = false, detailed = false }) => {
  const waxing = phase < 0.5;
  const crescent = phase < 0.25 || phase > 0.75;
  const rx = 50 * Math.abs(Math.cos(2 * Math.PI * phase));
  const outer = waxing ? 1 : 0;
  const inner = waxing === crescent ? 0 : 1;
  const lit = `M50,0 A50,50 0 0 ${outer} 50,100 A${rx},50 0 0 ${inner} 50,0`;

  return (
    <svg className="moon-icon" viewBox="-2 -2 104 104" aria-hidden="true">
      <g transform={south ? 'rotate(180 50 50)' : undefined}>
        <circle cx="50" cy="50" r="50" fill="#1b1b26" stroke="#454556" />
        {detailed ? (
          <>
            <defs>
              <radialGradient id="moon-light" cx="42%" cy="38%" r="70%">
                <stop offset="0" stopColor="#fff3dc" />
                <stop offset="0.6" stopColor="#fdd99f" />
                <stop offset="1" stopColor="#c99a5b" />
              </radialGradient>
              <clipPath id="moon-disc"><circle cx="50" cy="50" r="50" /></clipPath>
              <filter id="moon-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4" /></filter>
              <mask id="moon-mask"><path d={lit} fill="#fff" filter="url(#moon-soft)" /></mask>
            </defs>
            <g clipPath="url(#moon-disc)">
              <g mask="url(#moon-mask)">
                <circle cx="50" cy="50" r="50" fill="url(#moon-light)" />
              </g>
            </g>
          </>
        ) : (
          <path d={lit} fill="#fdd99f" />
        )}
      </g>
    </svg>
  );
};

export default MoonIcon;
