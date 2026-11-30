import React, { useEffect, useRef } from 'react';

export const FILTERS = [
  ['All', () => true],
  ['Zodiac', ({ zodiac }) => zodiac],
  ['North', ({ dec }) => dec >= 0],
  ['South', ({ dec }) => dec < 0],
];

const Thumbnail = ({ lines }) => (
  <svg className="picker-thumb" viewBox="0 0 44 44" aria-hidden="true">
    {lines.map((points, i) => <polyline key={i} points={points} />)}
  </svg>
);

const ConstellationPicker = ({ items, selected, onSelect, search, onSearch, filter, onFilter, onSurprise }) => {
  const listRef = useRef(null);

  // Scroll only the list, so the page itself doesn't jump.
  useEffect(() => {
    const list = listRef.current;
    const item = list.querySelector('[aria-pressed="true"]');
    if (!item) {
      list.scrollTop = 0;
    } else if (item.offsetTop < list.scrollTop || item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
    }
  }, [selected, search, filter]);

  return (
    <section className="panel picker" aria-label="Choose a constellation">
      <label className="visually-hidden" htmlFor="constellation-search">Find a constellation</label>
      <input id="constellation-search" className="picker-search" type="search" placeholder="Find a constellation…" value={search} onChange={(e) => onSearch(e.target.value)} />
      <div className="picker-filters" role="group" aria-label="Filter">
        {FILTERS.map(([name]) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => onFilter(name)}>{name}</button>
        ))}
      </div>
      <div className="picker-bar">
        <span className="hint" role="status">{items.length} {items.length === 1 ? 'constellation' : 'constellations'}</span>
        <button type="button" className="picker-surprise" onClick={onSurprise}>Surprise me</button>
      </div>
      <div className="constellation-list" ref={listRef}>
        {items.map(({ id, name, month, thumbnail }) => (
          <button key={id} type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
            <Thumbnail lines={thumbnail} />
            <span className="picker-text">
              <span>{name}</span>
              <span className="hint">Best in {month}</span>
            </span>
          </button>
        ))}
        {!items.length && <p className="hint p-2">No constellation by that name here.</p>}
      </div>
    </section>
  );
};

export default ConstellationPicker;
