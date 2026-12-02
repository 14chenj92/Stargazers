import React, { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ErrorNotice } from './Status';
import { geocode } from '../utils/astronomy';
import Auth from '../utils/auth';
import constellations from '../utils/constellations';
import { CONDITIONS, EQUIPMENT, VISIBILITY, constellationName, fromInput, toInput } from '../utils/skyLog';
import { ADD_ENTRY, UPDATE_ENTRY } from '../utils/mutations';
import { LOG_STATS, MY_ENTRIES, SKY_CHECK } from '../utils/queries';

const PLACES = [
  ['San Francisco', 37.7749, -122.4194],
  ['Paris', 48.8566, 2.3522],
  ['Tokyo', 35.6762, 139.6503],
  ['Sydney', -33.8688, 151.2093],
];

const SkyCheck = ({ constellation, observedAt, coords }) => {
  const { data, error, loading } = useQuery(SKY_CHECK, {
    variables: { constellation, observedAt, ...coords },
    skip: !observedAt || !coords,
  });
  let message = 'Choose a place and time to see whether it was up.';
  let tone = '';
  if (error) message = error.graphQLErrors.length ? error.message : "We couldn't check the sky just now. You can still save.";
  else if (loading) message = 'Checking the sky…';
  else if (data) {
    const { visibility, altitude, direction, moonPhase, moonIllumination } = data.skyCheck;
    tone = visibility === 'UP' ? 'good' : 'warn';
    const where = visibility === 'BELOW_HORIZON' ? '' : ` ${altitude}° high in the ${direction}.`;
    message = `${constellationName(constellation)}: ${VISIBILITY[visibility].toLowerCase()}.${where} ${moonPhase}, ${moonIllumination}% lit.`;
  }
  return <p className={`sky-check ${tone}`} role="status">{message}</p>;
};

const EntryForm = ({ entry, readOnly = false, constellation = 'ori', onDone, onCancel }) => {
  const [form, setForm] = useState(() => ({
    constellation: entry?.constellation || constellation,
    when: toInput(entry ? entry.observedAt : Date.now()),
    place: entry?.place || '',
    conditions: entry?.conditions || 'CLEAR',
    equipment: entry?.equipment || 'EYE',
    notes: entry?.notes || '',
  }));
  const [coords, setCoords] = useState(entry ? { latitude: entry.latitude, longitude: entry.longitude } : null);
  const [problem, setProblem] = useState('');
  const [finding, setFinding] = useState(false);
  const headingRef = useRef(null);
  const active = useRef(null);
  const request = useRef(0);

  const [save, { loading }] = useMutation(entry ? UPDATE_ENTRY : ADD_ENTRY, {
    refetchQueries: [MY_ENTRIES, LOG_STATS],
    awaitRefetchQueries: true,
  });

  useEffect(() => {
    headingRef.current.focus();
    return () => {
      request.current += 1;
      if (active.current) active.current.abort();
    };
  }, []);

  const set = ({ target }) => setForm((old) => ({ ...old, [target.name]: target.value }));

  const setPlace = (place, where) => {
    request.current += 1;
    if (active.current) active.current.abort();
    setFinding(false);
    setProblem('');
    setForm((old) => ({ ...old, place }));
    setCoords(where);
  };

  // Resolves to coordinates, or null if the lookup failed or was overtaken by another edit.
  const findPlace = async () => {
    const name = form.place.trim();
    if (!name) {
      setProblem('Enter a place first.');
      return null;
    }
    const id = ++request.current;
    const controller = new AbortController();
    active.current = controller;
    setProblem('');
    setFinding(true);
    try {
      const place = await geocode(name, controller.signal);
      if (id !== request.current) return null;
      setCoords(place);
      return place;
    } catch (err) {
      if (id === request.current) {
        setProblem(/couldn't find|too long/.test(err.message) ? err.message : 'Place search is unavailable. Pick one of the suggestions, or try again later.');
      }
      return null;
    } finally {
      if (id === request.current) setFinding(false);
    }
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      setProblem('Your browser does not support location.');
      return;
    }
    const id = ++request.current;
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        // Rounded to about a kilometer: plenty for the sky, and kinder to privacy.
        const round = (n) => Math.round(n * 100) / 100;
        if (id === request.current) setPlace('My location', { latitude: round(latitude), longitude: round(longitude) });
      },
      () => { if (id === request.current) setProblem("We couldn't get your location."); },
      { timeout: 10000 }
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (readOnly || loading || finding) return;
    const where = coords || (await findPlace());
    if (!where) return;
    const { when, place, notes, ...rest } = form;
    const input = { ...rest, ...where, place: place.trim(), notes: notes.trim(), observedAt: fromInput(when) };
    try {
      await save({ variables: entry ? { id: entry._id, input } : { input } });
    } catch (err) {
      setProblem(err.graphQLErrors?.length ? err.message : "We couldn't save this. Please try again.");
      return;
    }
    onDone();
  };

  const choices = (name, label, options) => (
    <div className="field">
      <label htmlFor={`entry-${name}`}>{label}</label>
      <select id={`entry-${name}`} name={name} value={form[name]} onChange={set}>
        {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  );

  return (
    <form className="panel entry-form" onSubmit={handleSubmit}>
      <h2 ref={headingRef} tabIndex={-1}>{entry ? 'Edit entry' : 'New entry'}</h2>
      <div className="entry-grid">
        {choices('constellation', 'What did you see?', Object.fromEntries(constellations))}
        <div className="field">
          <label htmlFor="entry-when">When? <span className="hint">(your time zone)</span></label>
          <input id="entry-when" name="when" type="datetime-local" required max={toInput(Date.now() + 60000)} value={form.when} onChange={set} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="entry-place">Where?</label>
        <div className="entry-place">
          <input id="entry-place" required maxLength={80} placeholder="e.g. Oakland" value={form.place} onChange={(e) => setPlace(e.target.value, null)} />
          <button type="button" className="sg-btn ghost" disabled={finding || Boolean(coords)} onClick={findPlace}>
            {finding ? 'Finding…' : coords ? 'Found' : 'Find'}
          </button>
        </div>
      </div>
      <div className="examples">
        {PLACES.map(([name, latitude, longitude]) => (
          <button key={name} type="button" className="chip" onClick={() => setPlace(name, { latitude, longitude })}>{name}</button>
        ))}
        <button type="button" className="chip" onClick={locateMe}>My location</button>
      </div>
      <SkyCheck constellation={form.constellation} observedAt={fromInput(form.when)} coords={coords} />
      <div className="entry-grid">
        {choices('conditions', 'Sky conditions', CONDITIONS)}
        {choices('equipment', 'How did you see it?', EQUIPMENT)}
      </div>
      <div className="field">
        <label htmlFor="entry-notes">Notes <span className="hint">(optional)</span></label>
        <textarea id="entry-notes" name="notes" maxLength={500} aria-describedby="entry-count" value={form.notes} onChange={set} />
        <span id="entry-count" className="hint">{form.notes.length}/500</span>
      </div>
      {problem && <ErrorNotice>{problem}</ErrorNotice>}
      <div className="actions">
        {readOnly ? (
          <button type="button" className="sg-btn" onClick={() => Auth.leaveDemo()}>Sign up to save</button>
        ) : (
          <button type="submit" className="sg-btn" disabled={loading || finding}>{loading ? 'Saving…' : 'Save entry'}</button>
        )}
        <button type="button" className="sg-btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};

export default EntryForm;
