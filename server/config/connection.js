const mongoose = require('mongoose');
const { ensureDemo } = require('../seeders/demo');

const RETRY = 15000;

// Keeps trying in the background. Once connected, Mongoose reconnects by itself.
const connect = async (uri) => {
  if (!uri) {
    console.warn('MONGO_URI_ATLAS is not set, so accounts and the log are off.');
    return;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('Database connected');
  } catch (err) {
    // Only the kind of error: the message can contain the connection string.
    console.error(`Database connection failed (${err.name}). Trying again soon.`);
    setTimeout(() => connect(uri), RETRY);
    return;
  }
  try {
    await ensureDemo();
  } catch (err) {
    console.error(`Could not set up the demo account (${err.name}).`);
  }
};

module.exports = { connect };
