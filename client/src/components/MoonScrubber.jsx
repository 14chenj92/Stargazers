import React, { useEffect, useRef, useState } from 'react';
import MoonIcon from './MoonIcon';
import { localDate } from '../utils/astronomy';
import { DAY_MS, moonAt } from '../utils/moon';

const CYCLE = 29.5; // days in one lunar cycle
const PLAY_MS = 6000;

const noon = (date) => new Date(`${date}T12:00:00`).getTime();

const MoonScrubber = ({ date, onDate, south }) => {
  const [start, setStart] = useState(() => noon(date));
  const [offset, setOffset] = useState(0); // days after start
  const [playing, setPlaying] = useState(false);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const time = start + offset * DAY_MS;
  const { phase, name, illumination } = moonAt(time);
  const label = new Date(time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

  // The date this slider last reported, so a date typed in the form can be told apart from it.
  const reported = useRef(date);

  const move = (days) => {
    setOffset(days);
    const next = localDate(start + days * DAY_MS);
    if (next !== reported.current) {
      reported.current = next;
      onDate(next);
    }
  };

  useEffect(() => {
    if (!date || date === reported.current) return;
    reported.current = date;
    setPlaying(false);
    setStart(noon(date));
    setOffset(0);
  }, [date]);

  // Always call the latest `move` without restarting the animation on every frame.
  const moveRef = useRef(move);
  moveRef.current = move;
  const from = useRef(0);

  useEffect(() => {
    if (!playing) return undefined;
    let frame;
    let began;
    const tick = (now) => {
      if (began === undefined) began = now;
      const days = Math.min(CYCLE, from.current + ((now - began) / PLAY_MS) * CYCLE);
      moveRef.current(days);
      if (days < CYCLE) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const toggle = () => {
    from.current = offset >= CYCLE ? 0 : offset;
    setPlaying(!playing);
  };

  return (
    <div className="scrubber">
      <MoonIcon phase={phase} south={south} detailed />
      <p className="scrubber-name">{name}</p>
      <p className="hint">{label} · {illumination}% lit</p>
      <label className="visually-hidden" htmlFor="moon-scrubber">Move through the lunar cycle</label>
      <input
        id="moon-scrubber"
        type="range"
        min="0"
        max={CYCLE}
        step="0.1"
        value={offset}
        aria-valuetext={`${label}, ${name}, ${illumination}% lit`}
        onChange={(e) => {
          setPlaying(false);
          move(Number(e.target.value));
        }}
      />
      <div className="scrubber-ends hint"><span>Start date</span><span>One lunar cycle later</span></div>
      {!still && (
        <button type="button" className="sg-btn ghost" onClick={toggle}>{playing ? 'Pause' : 'Play the cycle'}</button>
      )}
    </div>
  );
};

export default MoonScrubber;
