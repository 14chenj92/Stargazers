import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import ConstellationChart from '../components/ConstellationChart';
import ConstellationPicker, { FILTERS } from '../components/ConstellationPicker';
import constellations from '../utils/constellations';
import { constellationFacts, declination } from '../utils/starChart';
import { LOG_STATS } from '../utils/queries';
import Auth from '../utils/auth';
import '../styles/StarChart.css';

const ZODIAC = ['ari', 'tau', 'gem', 'cnc', 'leo', 'vir', 'lib', 'sco', 'sgr', 'cap', 'aqr', 'psc'];

// Worked out once, when this page is first loaded.
const ITEMS = constellations.map(([id, name]) => ({
  id,
  name,
  ...constellationFacts(id),
  dec: declination(id),
  zodiac: ZODIAC.includes(id),
}));

const StarCharts = () => {
  const [selected, setSelected] = useState('ori');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const chartRef = useRef(null);
  const loggedIn = Auth.loggedIn();
  // The charts work without the server, so a failure here just means no stars.
  const { data } = useQuery(LOG_STATS, { skip: !loggedIn, fetchPolicy: 'cache-and-network' });
  const found = data?.logStats.found || [];
  const items = ITEMS.map((item) => ({ ...item, found: found.includes(item.id) }));
  const filters = loggedIn ? FILTERS : FILTERS.filter(([label]) => label !== 'Found');
  const current = items.find(({ id }) => id === selected);
  const { name, brightest, month, visible } = current;

  // The arrows and Surprise me stay within the chosen filter.
  const pool = items.filter(FILTERS.find(([label]) => label === filter)[1]);
  const matches = pool.filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()));

  const step = (by) => {
    if (!pool.length) return;
    const at = pool.indexOf(current);
    const next = at < 0 ? 0 : (at + by + pool.length) % pool.length;
    setSearch('');
    setSelected(pool[next].id);
  };

  // Below the desktop layout the chart is above the list, so bring it back into view.
  const showChart = () => {
    if (window.matchMedia('(max-width: 991.98px)').matches) {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      chartRef.current.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    }
  };

  const select = (id) => {
    setSelected(id);
    showChart();
  };

  const surprise = () => {
    const others = pool.filter((item) => item !== current);
    if (!others.length) return;
    setSearch('');
    select(others[Math.floor(Math.random() * others.length)].id);
  };

  return (
    <main>
      <h1>Star Charts</h1>
      <p className="lede">Explore all 88 constellations, drawn from real star positions.</p>
      <div className="star-charts">
        <div className="picker-column">
          <ConstellationPicker
            items={matches}
            selected={selected}
            onSelect={select}
            search={search}
            onSearch={setSearch}
            filter={filter}
            filters={filters}
            onFilter={setFilter}
            onSurprise={surprise}
          />
        </div>
        <section ref={chartRef} className="panel chart-panel">
          <div className="chart-heading">
            <button type="button" className="sg-btn ghost" aria-label="Previous constellation" onClick={() => step(-1)}>←</button>
            <h2 aria-live="polite">{name}</h2>
            <button type="button" className="sg-btn ghost" aria-label="Next constellation" onClick={() => step(1)}>→</button>
          </div>
          <ConstellationChart id={selected} name={name} />
          <dl className="chart-facts">
            {brightest && <div><dt>Brightest named star</dt><dd>{brightest}</dd></div>}
            <div><dt>Highest around 9 PM in</dt><dd>{month}</dd></div>
            <div><dt>Stars to magnitude 6</dt><dd>{visible}</dd></div>
          </dl>
          <div className="chart-log">
            {current.found && <span className="chart-found">★ In your log</span>}
            <Link className="sg-btn ghost" to={`/log?new=${selected}`}>Log this</Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default StarCharts;
