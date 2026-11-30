import React, { useEffect, useRef, useState } from 'react';
import { geocode, today } from '../utils/astronomy';
import { Loading, ErrorNotice } from './Status';
import '../styles/Generator.css';

// Built-in coordinates, so these work without the city lookup.
const EXAMPLES = [
  ['Paris', 48.8566, 2.3522],
  ['Tokyo', 35.6762, 139.6503],
  ['Sydney', -33.8688, 151.2093],
];

// Used when a date shortcut is clicked before any place is entered.
const DEFAULT_PLACE = ['San Francisco', 37.7749, -122.4194];

// Shared location/date form and result panel. `generate(observer, cancelSignal)` resolves to an image URL.
const SkyGenerator = ({ title, intro, buttonLabel, emptyIcon, emptyText, imageAlt, generate, result: Result, dateShortcuts = [], children }) => {
  const [city, setCity] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [date, setDate] = useState(today);
  const [advanced, setAdvanced] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [image, setImage] = useState(null);
  // Bumped on every edit so a late geolocation answer can't overwrite newer input.
  const locationRequest = useRef(0);

  const resultRef = useRef(null);
  const active = useRef(null);

  // Stop any request and ignore late location answers once the page is left.
  useEffect(() => () => {
    locationRequest.current += 1;
    if (active.current) active.current.abort();
  }, []);

  // On phones the result is below the form, so bring it into view.
  useEffect(() => {
    if (image && !status && window.matchMedia('(max-width: 767.98px)').matches) {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      resultRef.current.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    }
  }, [image, status]);

  const setCoords = (lat, lon) => {
    setLatitude(String(lat));
    setLongitude(String(lon));
  };

  const locateMe = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('Your browser does not support location.');
      return;
    }
    const request = ++locationRequest.current;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== locationRequest.current) return;
        setCity('');
        setCoords(coords.latitude.toFixed(4), coords.longitude.toFixed(4));
        setAdvanced(true);
      },
      () => {
        if (request === locationRequest.current) {
          setError("We couldn't get your location. Enter a city instead.");
        }
      },
      { timeout: 10000 }
    );
  };

  const editCity = (value) => {
    locationRequest.current += 1;
    setCity(value);
    // Coordinates belong to the previous place, so look them up again.
    setCoords('', '');
  };

  const editCoords = (setter) => (event) => {
    locationRequest.current += 1;
    setCity('');
    setter(event.target.value);
  };

  // `knownPlace` is null when the city still has to be looked up.
  const draw = async (name, knownPlace, day) => {
    const controller = new AbortController();
    active.current = controller;
    setError('');
    try {
      let place = knownPlace;
      if (!place) {
        setStatus('Finding your city…');
        place = await geocode(name, controller.signal);
        if (controller.signal.aborted) return;
        setCoords(place.latitude, place.longitude);
      }
      setStatus('Drawing the sky… new images can take around 20 seconds.');
      const src = await generate({ ...place, date: day }, controller.signal);
      if (controller.signal.aborted) return;
      const label = name || `${place.latitude}°, ${place.longitude}°`;
      setImage({ src, alt: imageAlt, label, date: day, latitude: place.latitude });
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof TypeError ? 'Network error. Please try again.' : err.message);
    } finally {
      if (!controller.signal.aborted) setStatus('');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    locationRequest.current += 1;
    const name = city.trim();
    const hasCoords = latitude !== '' && longitude !== '';
    if (!hasCoords && !name) {
      setError('Enter a city, use your location, or fill in both coordinates.');
      return;
    }
    draw(name, hasCoords ? { latitude: Number(latitude), longitude: Number(longitude) } : null, date);
  };

  const tryDate = (day) => {
    const name = city.trim();
    const hasCoords = latitude !== '' && longitude !== '';
    setDate(day);
    if (!name && !hasCoords) {
      tryExample(DEFAULT_PLACE, day);
      return;
    }
    locationRequest.current += 1;
    draw(name, hasCoords ? { latitude: Number(latitude), longitude: Number(longitude) } : null, day);
  };

  const tryExample = ([name, lat, lon], day = date || today()) => {
    locationRequest.current += 1;
    setCity(name);
    setCoords(lat, lon);
    setDate(day);
    draw(name, { latitude: lat, longitude: lon }, day);
  };

  return (
    <main>
      <h1>{title}</h1>
      <p className="lede">{intro}</p>
      <div className="generator">
        <form className="panel" onSubmit={handleSubmit}>
          <fieldset disabled={Boolean(status)}>
            <div className="field">
              <label htmlFor="city">City</label>
              <input id="city" value={city} placeholder="e.g. San Francisco" onChange={(e) => editCity(e.target.value)} />
            </div>
            <div className="examples">
              <span className="hint">Try:</span>
              {EXAMPLES.map((example) => (
                <button key={example[0]} type="button" className="chip" onClick={() => tryExample(example)}>{example[0]}</button>
              ))}
            </div>
            <button type="button" className="sg-btn ghost block mb-3" onClick={locateMe}>Use my location</button>
            <div className="field">
              <label htmlFor="date">Date</label>
              <input id="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            {dateShortcuts.length > 0 && (
              <div className="examples">
                {dateShortcuts.map(([name, getDate]) => (
                  <button key={name} type="button" className="chip" onClick={() => tryDate(getDate())}>{name}</button>
                ))}
              </div>
            )}
            {children}
            <button type="button" className="advanced-toggle" aria-expanded={advanced} onClick={() => setAdvanced(!advanced)}>
              {advanced ? '▾' : '▸'} Advanced: coordinates
            </button>
            {advanced && (
              <>
                <div className="field">
                  <label htmlFor="latitude">Latitude</label>
                  <input id="latitude" type="number" step="any" min="-90" max="90" value={latitude} onChange={editCoords(setLatitude)} />
                </div>
                <div className="field">
                  <label htmlFor="longitude">Longitude</label>
                  <input id="longitude" type="number" step="any" min="-180" max="180" value={longitude} onChange={editCoords(setLongitude)} />
                </div>
              </>
            )}
            <button type="submit" className="sg-btn block">{buttonLabel}</button>
          </fieldset>
          <p className="hint mt-3 mb-0">
            City searches are sent to LocationIQ, and coordinates to AstronomyAPI, to create your image.
          </p>
        </form>
        <section ref={resultRef} className="panel generator-result" aria-live="polite" aria-label="Result">
          {error && <ErrorNotice>{error}</ErrorNotice>}
          {status ? (
            <Loading label={status} />
          ) : image ? (
            <Result {...image} />
          ) : (
            <div className="generator-empty">
              <img src={emptyIcon} alt="" />
              <p className="accent">{emptyText}</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default SkyGenerator;
