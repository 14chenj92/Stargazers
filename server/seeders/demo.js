const crypto = require('crypto');
const { Entry, User } = require('../models');
const { skyFor } = require('../utils/sky');

// Reserved by RFC 2606, so it can never be a real address.
const EMAIL = 'demo@stargazers.invalid';

const PLACES = {
  'San Francisco': [37.7749, -122.4194],
  'Joshua Tree': [33.8734, -115.901],
  Sydney: [-33.8688, 151.2093],
};

// [constellation, time, place, conditions, equipment, notes]
const ENTRIES = [
  ['ori', '2026-01-17T20:30-08:00', 'San Francisco', 'CLEAR', 'EYE', 'The belt was the first thing I spotted. A good place to start.'],
  ['tau', '2026-01-17T20:45-08:00', 'San Francisco', 'CLEAR', 'BINOCULARS', 'The Pleiades look incredible in binoculars.'],
  ['gem', '2026-01-17T21:10-08:00', 'San Francisco', 'CLEAR', 'EYE', 'Castor and Pollux, side by side.'],
  ['cma', '2026-02-12T20:40-08:00', 'San Francisco', 'HAZY', 'EYE', 'Sirius flickering every color through the haze.'],
  ['aur', '2026-02-12T20:55-08:00', 'San Francisco', 'HAZY', 'EYE', ''],
  ['leo', '2026-03-14T21:30-07:00', 'San Francisco', 'CLEAR', 'EYE', 'Found the sickle, then the rest of the lion.'],
  ['uma', '2026-04-10T21:15-07:00', 'San Francisco', 'CLEAR', 'EYE', 'Followed the pointer stars to Polaris.'],
  ['umi', '2026-04-10T21:20-07:00', 'San Francisco', 'CLEAR', 'BINOCULARS', 'Fainter than I expected.'],
  ['boo', '2026-05-16T22:00-07:00', 'Joshua Tree', 'CLEAR', 'EYE', 'Arc to Arcturus. It really works.'],
  ['vir', '2026-05-16T22:15-07:00', 'Joshua Tree', 'CLEAR', 'EYE', 'And then spike to Spica.'],
  ['cru', '2026-06-20T20:00+10:00', 'Sydney', 'CLEAR', 'EYE', 'My first southern sky. Smaller than I imagined, and unmistakable.'],
  ['cen', '2026-06-20T20:10+10:00', 'Sydney', 'CLEAR', 'EYE', 'Alpha Centauri, our neighbor.'],
  ['sco', '2026-07-18T22:00-07:00', 'Joshua Tree', 'CLEAR', 'EYE', 'Antares glowing red, and the whole tail above the hills.'],
  ['sgr', '2026-07-18T22:45-07:00', 'Joshua Tree', 'CLEAR', 'TELESCOPE', 'The teapot, with the Milky Way pouring out of it.'],
  ['cyg', '2026-08-15T22:30-07:00', 'San Francisco', 'HAZY', 'EYE', ''],
  ['lyr', '2026-08-15T22:35-07:00', 'San Francisco', 'HAZY', 'TELESCOPE', 'Split the double-double on the third try.'],
  ['cas', '2026-10-09T21:30-07:00', 'San Francisco', 'CLEAR', 'EYE', 'The easiest W in the sky.'],
  ['peg', '2026-10-09T21:45-07:00', 'San Francisco', 'CLEAR', 'EYE', ''],
  ['and', '2026-11-13T20:30-08:00', 'Joshua Tree', 'CLEAR', 'BINOCULARS', 'A faint smudge that turned out to be a whole galaxy.'],
  ['ori', '2026-11-28T23:30-08:00', 'San Francisco', 'CLEAR', 'TELESCOPE', 'Back where I started, this time with the nebula in view.'],
];

const entryFor = (user) => ([constellation, when, place, conditions, equipment, notes]) => {
  const [latitude, longitude] = PLACES[place];
  const time = Date.parse(when);
  return {
    user, constellation, place, latitude, longitude, conditions, equipment, notes,
    observedAt: new Date(time),
    sky: skyFor(constellation, time, latitude, longitude),
  };
};

// Creates or resets the demo account. Nobody else's data is touched.
const seedDemo = async () => {
  // Nobody needs this password: the demo is entered through the demoLogin mutation.
  const password = crypto.randomBytes(24).toString('hex');
  const user = (await User.findOne({ email: EMAIL })) || new User({ email: EMAIL, username: 'Demo Stargazer' });
  user.set({ password, readOnly: true });
  await user.save();
  await Entry.deleteMany({ user: user._id });
  await Entry.insertMany(ENTRIES.map(entryFor(user._id)));
  return user;
};

// For startup: leaves an existing demo alone.
const ensureDemo = async () => {
  const user = await User.findOne({ email: EMAIL, readOnly: true });
  if (!user || !(await Entry.exists({ user: user._id }))) await seedDemo();
};

module.exports = { ensureDemo, seedDemo };
