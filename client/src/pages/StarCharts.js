import React, { useState } from 'react';
import SkyGenerator from '../components/SkyGenerator';
import ChartResult from '../components/ChartResult';
import { starChartImage } from '../utils/astronomy';
import constellations from '../utils/constellations';
import chartIcon from '../images/starchart-icon.svg';

const StarCharts = () => {
  const [constellation, setConstellation] = useState('ori');

  return (
    <SkyGenerator
      title="Star Charts"
      intro="Map any of the 88 constellations."
      buttonLabel="Draw my chart"
      emptyIcon={chartIcon}
      emptyText="Pick a place and your stars will appear here."
      imageAlt="Star chart for the chosen place and date"
      result={ChartResult}
      generate={(observer, cancel) => starChartImage(observer, constellation, cancel)}
    >
      <div className="field">
        <label htmlFor="constellation">Constellation</label>
        <select id="constellation" value={constellation} onChange={(e) => setConstellation(e.target.value)}>
          {constellations.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
    </SkyGenerator>
  );
};

export default StarCharts;
