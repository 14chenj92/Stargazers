import React, { useEffect, useMemo, useState } from 'react';
import { buildChart } from '../utils/starChart';

const query = '(max-width: 575.98px)';

// Phones get a smaller drawing area, so labels stay readable.
const useCompact = () => {
  const [compact, setCompact] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const update = () => setCompact(window.matchMedia(query).matches);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return compact;
};

const ConstellationChart = ({ id, name }) => {
  const compact = useCompact();
  const [width, height] = compact ? [400, 440] : [800, 600];
  const chart = useMemo(() => buildChart(id, width, height), [id, width, height]);

  return (
    <svg key={id} className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Star chart of ${name}`}>
      {chart.neighbors.map((points, i) => <polyline key={i} className="chart-neighbor" points={points} />)}
      {chart.lines.map((points, i) => <polyline key={i} className="chart-line" pathLength="1" style={{ animationDelay: `${0.25 + (i / chart.lines.length) * 0.5}s` }} points={points} />)}
      <g className="chart-stars">
        {chart.stars.map((star, i) => (
          <circle key={i} cx={star.x.toFixed(1)} cy={star.y.toFixed(1)} r={star.r.toFixed(1)} fill={star.color} opacity={star.member ? 1 : 0.5}>
            {star.name && <title>{`${star.name}, magnitude ${star.mag}`}</title>}
          </circle>
        ))}
      </g>
      <g className="chart-labels">
        {chart.labels.map(({ name: label, x, y, anchor }, i) => (
          <text key={`${id}-${i}`} className="chart-label" x={x.toFixed(1)} y={y.toFixed(1)} textAnchor={anchor}>{label}</text>
        ))}
      </g>
    </svg>
  );
};

export default ConstellationChart;
