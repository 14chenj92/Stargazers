// Runs the server on a temporary local MongoDB with the demo account, for trying
// things out. Everything is thrown away when it stops. Usage: npm run dev:local
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { MongoMemoryServer } = require('mongodb-memory-server');

const root = path.join(__dirname, '..');

(async () => {
  console.log('Starting a temporary database (the first run downloads MongoDB)...');
  const database = await MongoMemoryServer.create();
  const env = { ...process.env, MONGO_URI_ATLAS: database.getUri('stargazers') };
  const options = { cwd: root, env, stdio: 'inherit' };

  const seeded = spawnSync(process.execPath, ['seeders/seed.js'], options);
  if (seeded.status !== 0) {
    await database.stop();
    process.exit(1);
  }

  const server = spawn(process.execPath, ['server.js'], options);
  const stop = async () => {
    server.kill();
    await database.stop();
    process.exit();
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  server.on('exit', stop);
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
