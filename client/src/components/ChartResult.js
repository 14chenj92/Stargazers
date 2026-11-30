import React from 'react';

const ChartResult = ({ src, alt, label, date }) => (
  <figure className="chart-result">
    <img className="generator-image" src={src} alt={alt} />
    <figcaption>
      <span>
        <strong>{label}</strong>
        <br />
        <span className="hint">
          {new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { dateStyle: 'long' })}
        </span>
      </span>
      <a className="sg-btn ghost" href={src} target="_blank" rel="noopener noreferrer">Open full size</a>
    </figcaption>
  </figure>
);

export default ChartResult;
