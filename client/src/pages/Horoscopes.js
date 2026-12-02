import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import HoroscopeCard from '../components/HoroscopeCard';
import MoonIcon from '../components/MoonIcon';
import { dailyReading, tonightsSky } from '../utils/horoscopes';
import zodiacIcons from '../utils/zodiacIcons';
import '../styles/Horoscopes.css';

const SIGNS = [
  ['Capricorn', 'Dec 23 – Jan 20'],
  ['Aquarius', 'Jan 21 – Feb 19'],
  ['Pisces', 'Feb 20 – Mar 20'],
  ['Aries', 'Mar 21 – Apr 20'],
  ['Taurus', 'Apr 21 – May 21'],
  ['Gemini', 'May 22 – Jun 21'],
  ['Cancer', 'Jun 22 – Jul 22'],
  ['Leo', 'Jul 23 – Aug 21'],
  ['Virgo', 'Aug 22 – Sep 23'],
  ['Libra', 'Sep 24 – Oct 23'],
  ['Scorpio', 'Oct 24 – Nov 22'],
  ['Sagittarius', 'Nov 23 – Dec 22'],
];

const Horoscopes = () => {
  const [sign, setSign] = useState('');
  const [show, setShow] = useState(false);
  const sky = tonightsSky();
  const reading = sign && dailyReading(sign);
  const date = new Date(sky.time).toLocaleDateString('en-US', {
    timeZone: 'America/Los_Angeles', weekday: 'long', month: 'short', day: 'numeric',
  });

  const open = (name) => {
    setSign(name);
    setShow(true);
  };

  return (
    <main>
      <h1>Daily Horoscopes</h1>
      <p className="lede">The moon is in {sky.moonSign} tonight. Choose your sign to see what it brings.</p>
      <div className="zodiac-grid">
        {SIGNS.map(([name, dates]) => (
          <HoroscopeCard key={name} title={name} description={dates} icon={zodiacIcons[name]} onClick={() => open(name)} />
        ))}
      </div>
      <Modal show={show} onHide={() => setShow(false)} centered scrollable aria-labelledby="reading-title">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title as="h2" id="reading-title">{sign} · {date}</Modal.Title>
        </Modal.Header>
        {reading && (
          <Modal.Body className="reading" tabIndex={0}>
            <p className="reading-sky">
              <MoonIcon phase={reading.phase} />
              Moon in {reading.moonSign} · {reading.name} · {reading.illumination}% lit
            </p>
            <p>{reading.main}</p>
            <p><strong>Love:</strong> {reading.love}</p>
            <p><strong>Work:</strong> {reading.work}</p>
            <p className="accent"><span className="reading-focus">Tonight's focus:</span> {reading.focus}</p>
            <p className="hint mb-0">Generated from the moon's position, just for fun.</p>
          </Modal.Body>
        )}
      </Modal>
    </main>
  );
};

export default Horoscopes;
