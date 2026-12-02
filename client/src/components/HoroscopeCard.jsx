import React from 'react';

const HoroscopeCard = ({ icon, title, description, onClick }) => (
  <button type="button" className="zodiac-card" onClick={onClick}>
    <img src={icon} alt="" />
    <span className="zodiac-title">{title}</span>
    <span className="hint">{description}</span>
  </button>
);

export default HoroscopeCard;
