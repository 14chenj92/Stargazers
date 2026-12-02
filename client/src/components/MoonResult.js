import React from 'react';
import MoonIcon from './MoonIcon';
import { DAY_MS, moonAt, nextPhase } from '../utils/moon';

const format = (time, options) => new Date(time).toLocaleDateString(undefined, options);

const MoonResult = ({ src, alt, label, date, latitude }) => {
  const noon = new Date(`${date}T12:00:00`).getTime();
  const south = latitude < 0;
  const moon = moonAt(noon);
  const longDate = { month: 'short', day: 'numeric', year: 'numeric' };
  const week = Array.from({ length: 7 }, (_, i) => noon + i * DAY_MS);

  return (
    <div className="moon-result">
      <div className="moon-result-top">
        <img className="moon-photo" src={src} alt={alt} width="200" height="260" />
        <div>
          <h2>{label}</h2>
          <p className="hint">{format(noon, { weekday: 'long', ...longDate })}</p>
          <dl className="facts">
            <div><dt>Illuminated</dt><dd>{moon.illumination}%</dd></div>
            <div><dt>Moving toward</dt><dd>{moon.phase < 0.5 ? 'Full moon' : 'New moon'}</dd></div>
            <div><dt>Next full moon</dt><dd>{format(nextPhase(0.5, noon), longDate)}</dd></div>
            <div><dt>Next new moon</dt><dd>{format(nextPhase(0, noon), longDate)}</dd></div>
          </dl>
        </div>
      </div>
      <h3>The next seven days</h3>
      <ol className="moon-week">
        {week.map((time) => {
          const day = moonAt(time);
          return (
            <li key={time}>
              <span className="hint">{format(time, { weekday: 'short' })}</span>
              <MoonIcon phase={day.phase} south={south} />
              <span>{day.illumination}%</span>
            </li>
          );
        })}
      </ol>
      <p className="hint mb-0">Figures are for midday in your time zone.</p>
    </div>
  );
};

export default MoonResult;
