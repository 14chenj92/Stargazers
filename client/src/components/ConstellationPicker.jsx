import React, { useEffect, useRef } from 'react';
import Thumbnail from './Thumbnail';

export const FILTERS = [
  ['All', () => true],
  ['Zodiac', ({ zodiac }) => zodiac],
  ['North', ({ dec }) => dec >= 0],
  ['South', ({ dec }) => dec < 0],
  ['Found', ({ found }) => found],
];

const ConstellationPicker = ({ items, selected, onSelect, search, onSearch, filter, filters, onFilter, onSurprise }) => {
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
        {filters.map(([name]) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => onFilter(name)}>{name}</button>
        ))}
      </div>
      <div className="picker-bar">
        <span className="hint" role="status">{items.length} {items.length === 1 ? 'constellation' : 'constellations'}</span>
        <button type="button" className="picker-surprise" onClick={onSurprise}>Surprise me</button>
      </div>
      <div className="constellation-list" ref={listRef}>
        {items.map(({ id, name, month, found }) => (
          <button key={id} type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
            <Thumbnail id={id} />
            <span className="picker-text">
              <span>{name}</span>
              <span className="hint">Best in {month}</span>
            </span>
            {found && <span className="picker-found"><span aria-hidden="true">★</span><span className="visually-hidden">Found</span></span>}
          </button>
        ))}
        {!items.length && <p className="hint p-2">{search ? 'No constellation by that name here.' : 'Nothing found yet. Log one to see it here.'}</p>}
      </div>
    </section>
  );
};

export default ConstellationPicker;
