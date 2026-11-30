// Adds (or resets) the demo account. It never deletes anyone else's data.
// The database must be named explicitly, so this can't run against one by accident.
if (!process.env.MONGO_URI_ATLAS) {
  console.error('Set MONGO_URI_ATLAS to the database you want to seed.');
  process.exit(1);
}

const mongoose = require('mongoose');
const { seedDemo } = require('./demo');

mongoose
  .connect(process.env.MONGO_URI_ATLAS)
  .then(seedDemo)
  .then(({ username }) => {
    console.log(`Seeded ${username}.`);
    return mongoose.disconnect();
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
