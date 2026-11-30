import React from 'react';
import { Link } from 'react-router-dom';
import HomeCard from '../components/Card';
import MoonTonight from '../components/MoonTonight';
import '../styles/Homepage.css';
import starTalkIcon from '../images/startalk-icon.svg';
import moonPhaseIcon from '../images/moonphase-icon.svg';
import starChartIcon from '../images/starchart-icon.svg';
import horoscopeIcon from '../images/horoscope/leo.png';

const Homepage = () => (
  <main>
    <section className="hero">
      <div>
        <p className="accent">Look up tonight</p>
        <h1>Explore the sky above you</h1>
        <p className="lede">Map constellations, follow the moon and share the stars you find.</p>
        <Link className="sg-btn" to="/starcharts">Map my sky</Link>
      </div>
      <MoonTonight />
    </section>
    <section className="home-grid" aria-label="Features">
      <HomeCard title="Moon Phases" description="See the moon on any night, past or future." link="/moonphases" icon={moonPhaseIcon} />
      <HomeCard title="Star Charts" description="Chart any of the 88 constellations." link="/starcharts" icon={starChartIcon} />
      <HomeCard title="Horoscopes" description="A daily reading from the real moon." link="/horoscopes" icon={horoscopeIcon} />
      <HomeCard title="Star Talk" description="Share and discuss the stars you've seen." link="/stars" icon={starTalkIcon} />
    </section>
  </main>
);

export default Homepage;
