import React from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App';
import StarsBackground from './components/StarsBackground';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StarsBackground />
    <App />
  </React.StrictMode>
);
