const fs = require('fs');
const path = require('path');

// For running locally. On Render these come from the dashboard instead.
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const { createApp } = require('./app');
const { connect } = require('./config/connection');

const PORT = process.env.PORT || 3001;

const start = async () => {
  const { app } = await createApp({
    locationKey: process.env.LOCATIONIQ_KEY,
    siteUrl: process.env.RENDER_EXTERNAL_URL,
  });
  // The charts, moon and horoscopes don't need the database, so don't wait for it.
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  connect(process.env.MONGO_URI_ATLAS);
};

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
