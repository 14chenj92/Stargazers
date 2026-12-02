import React from 'react';
import { Link } from 'react-router-dom';
import HomeCard from '../components/Card';
import MoonIcon from '../components/MoonIcon';
import MoonTonight from '../components/MoonTonight';
import Orion from '../components/Orion';
import { tonightsSky } from '../utils/horoscopes';
import { daysToFullMoon } from '../utils/moon';
import zodiacIcons from '../utils/zodiacIcons';
import starTalkIcon from '../images/startalk-icon.svg';
import '../styles/Homepage.css';

const fullMoonText = (days) => {
  if (days === 0) return 'Full moon tonight';
  if (days === 1) return 'Full moon tomorrow';
  return `Full moon in ${days} days`;
};

const Homepage = () => {
  const { moonSign } = tonightsSky();

  return (
    <main>
      <section className="hero">
        <div>
          <p className="accent">Look up tonight</p>
          <h1>Explore the sky above you</h1>
          <p className="lede">Map constellations, follow the moon and log the stars you find.</p>
          <Link className="sg-btn" to="/starcharts">Explore the stars</Link>
        </div>
        <MoonTonight />
      </section>
      <section className="home-grid" aria-label="Features">
        <HomeCard
          large
          link="/moonphases"
          title="Moon Phases"
          live={fullMoonText(daysToFullMoon())}
          description="See the moon on any night, past or future."
          art={[0.12, 0.25, 0.5].map((phase) => <MoonIcon key={phase} phase={phase} />)}
        />
        <HomeCard
          large
          link="/starcharts"
          title="Star Charts"
          live="88 constellations"
          description="Explore every constellation, star by star."
          art={<Orion />}
        />
        <HomeCard
          link="/horoscopes"
          title="Horoscopes"
          live={`Moon in ${moonSign}`}
          description="A daily reading from the real moon."
          art={<img src={zodiacIcons[moonSign]} alt="" />}
        />
        <HomeCard
          link="/log"
          title="Sky Log"
          live="How many can you find?"
          description="Keep a private journal of what you see."
          art={<img src={starTalkIcon} alt="" />}
        />
      </section>
    </main>
  );
};

export default Homepage;
