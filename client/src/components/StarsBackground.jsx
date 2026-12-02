import React, { useState } from 'react';
import '../styles/Background.css';

const makeStars = () =>
  Array.from({ length: 100 }, () => ({
    top: `${Math.random() * 100}vh`,
    left: `${Math.random() * 100}vw`,
    animationDuration: `${2 + Math.random() * 3}s`,
  }));

const StarsBackground = () => {
  const [stars] = useState(makeStars);
  return (
    <div id="starry-background" aria-hidden="true">
      {stars.map((style, i) => <div key={i} className="star" style={style} />)}
    </div>
  );
};

export default StarsBackground;
