import app from './app.js';
import { closeDb, initializeDatabase } from './config/database.js';
import { env } from './config/env.js';

const { seeded } = initializeDatabase();

const server = app.listen(env.port, () => {
  console.log(
    `FoodieHub API running on http://localhost:${env.port} (${env.nodeEnv})${
      seeded ? ' [seeded dev database]' : ''
    }`
  );
});

function shutdown() {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
