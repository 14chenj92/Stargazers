const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const NodeGeocoder = require('node-geocoder');
const { ApolloServer } = require('apollo-server-express');
const { typeDefs, resolvers } = require('./schemas');
const { authMiddleware } = require('./utils/auth');

const CLIENT = path.join(__dirname, '../client/build');
const CONNECTED = 1;

const locationHandler = (geocoder) => async (req, res) => {
  const { address } = req.body;
  if (typeof address !== 'string' || !address.trim() || address.length > 100) {
    res.status(400).json({ message: 'Enter a place of up to 100 characters.' });
    return;
  }
  if (!geocoder) {
    res.status(503).json({ message: 'Location lookup is not set up.' });
    return;
  }
  try {
    res.json(await geocoder.geocode(address.trim()));
  } catch {
    // The error text can contain the API key, so it isn't logged.
    console.error('Geocoding failed');
    res.status(502).json({ message: 'Location lookup failed' });
  }
};

// Without this, queries would hang until Mongoose gave up waiting for a connection.
const requireDatabase = (req, res, next) => {
  if (req.method !== 'POST' || mongoose.connection.readyState === CONNECTED) {
    next();
    return;
  }
  res.json({
    errors: [{ message: 'The log is unavailable right now. Please try again soon.', extensions: { code: 'UNAVAILABLE' } }],
  });
};

// Link previews need full URLs, and the site's address is only known once it's running.
const loadPage = (siteUrl) => {
  const file = path.join(CLIENT, 'index.html');
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').replace(/__SITE_URL__/g, siteUrl);
};

const createApp = async ({ locationKey, siteUrl = '' } = {}) => {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '50kb' }));

  app.get('/healthz', (req, res) => {
    res.json({ ok: true, database: mongoose.connection.readyState === CONNECTED });
  });

  const geocoder = locationKey ? NodeGeocoder({ provider: 'locationiq', apiKey: locationKey }) : null;
  app.post('/api/location', locationHandler(geocoder));

  const apollo = new ApolloServer({
    typeDefs,
    resolvers,
    context: authMiddleware,
    formatError: (error) => {
      delete error.extensions?.exception; // stack traces
      return error;
    },
  });
  await apollo.start();
  app.use('/graphql', requireDatabase);
  apollo.applyMiddleware({ app });

  // Built files have their content's hash in the name, so browsers can keep them.
  app.use('/static', express.static(path.join(CLIENT, 'static'), { maxAge: '1y', immutable: true, fallthrough: false }));
  app.use(express.static(CLIENT, { index: false }));

  const page = loadPage(siteUrl);
  app.get('*', (req, res) => {
    if (!page) {
      res.status(404).send('The client has not been built yet.');
      return;
    }
    res.set('Cache-Control', 'no-cache').type('html').send(page);
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ message: err.status ? 'Bad request' : 'Something went wrong' });
  });

  return { app, apollo };
};

module.exports = { createApp };
