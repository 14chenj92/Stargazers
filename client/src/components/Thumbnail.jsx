import React from 'react';
import { thumbnail } from '../utils/starChart';

const Thumbnail = ({ id, size = 44 }) => (
  <svg className="picker-thumb" viewBox="0 0 44 44" style={{ width: size, height: size }} aria-hidden="true">
    {thumbnail(id, 44).map((points, i) => <polyline key={i} points={points} />)}
  </svg>
);

export default Thumbnail;
