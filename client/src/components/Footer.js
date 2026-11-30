import React from 'react';
import LinkedIn from '../images/linkedin.svg';
import '../styles/Footer.css';

const Footer = () => (
  <footer className="container site-footer">
    <span>Stargazers</span>
    <a href="https://www.linkedin.com/in/jonathan-c-543553276/" target="_blank" rel="noopener noreferrer">
      <img src={LinkedIn} alt="" /> LinkedIn
    </a>
  </footer>
);

export default Footer;
