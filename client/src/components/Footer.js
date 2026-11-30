import React from 'react';
import { Link } from 'react-router-dom';
import LinkedIn from '../images/linkedin.svg';
import starIcon from '../images/staricon.svg';
import '../styles/Footer.css';

const Footer = () => (
  <footer className="site-footer">
    <div className="container site-footer-inner">
      <div>
        <p className="footer-brand"><img src={starIcon} alt="" /> Stargazers</p>
        <a href="https://www.linkedin.com/in/jonathan-c-543553276/" target="_blank" rel="noopener noreferrer">
          <img className="footer-linkedin" src={LinkedIn} alt="" /> Connect on LinkedIn
        </a>
      </div>
      <nav aria-label="Footer">
        <Link to="/moonphases">Moon Phases</Link>
        <Link to="/starcharts">Star Charts</Link>
        <Link to="/horoscopes">Horoscopes</Link>
        <Link to="/stars">Star Talk</Link>
      </nav>
      <p className="hint">
        Moon and star images by <a href="https://astronomyapi.com" target="_blank" rel="noopener noreferrer">AstronomyAPI</a>.
        <br />
        <a href="https://locationiq.com" target="_blank" rel="noopener noreferrer">Search by LocationIQ.com</a>.
        <br />
        Data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>.
      </p>
    </div>
  </footer>
);

export default Footer;
