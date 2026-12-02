import React from 'react';
import MoonIcon from './MoonIcon';
import { bayAreaTonight, moonAt } from '../utils/moon';

const MoonTonight = () => {
  const { phase, name, illumination } = moonAt(bayAreaTonight());
  return (
    <figure className="moon-tonight">
      <MoonIcon phase={phase} detailed />
      <figcaption>
        <span className="hint">Tonight over the Bay Area</span>
        <strong>{name}</strong>
        <span className="hint">About {illumination}% lit</span>
      </figcaption>
    </figure>
  );
};

export default MoonTonight;
