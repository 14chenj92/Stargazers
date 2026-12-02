import React from 'react';
import { Link } from 'react-router-dom';

const HomeCard = ({ art, title, live, description, link, large = false }) => (
  <Link className={`home-card${large ? ' large' : ''}`} to={link}>
    <div className="home-card-text">
      <h2>{title}</h2>
      <p className="home-card-live">{live}</p>
      <p>{description}</p>
      <span className="home-card-cue">Explore <span aria-hidden="true">→</span></span>
    </div>
    <div className="home-card-art">{art}</div>
  </Link>
);

export default HomeCard;
