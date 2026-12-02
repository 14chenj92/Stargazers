import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <main className="text-center">
    <p className="accent">404</p>
    <h1>Lost in space</h1>
    <p className="lede">There's no page at this address.</p>
    <Link className="sg-btn" to="/">Back to home</Link>
  </main>
);

export default NotFound;
