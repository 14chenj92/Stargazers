import React from 'react';
import { Link } from 'react-router-dom';

const HomeCard = ({ icon, title, description, link }) => (
  <Link className="home-card" to={link}>
    <img src={icon} alt="" />
    <h2>{title}</h2>
    <p>{description}</p>
  </Link>
);

export default HomeCard;
