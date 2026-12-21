import { createApp } from './app.js';
import { openDatabase } from './db/connection.js';
import { runMigrations } from './db/migrations.js';
import { seedProposalData } from './db/seed.js';
import { config } from './config.js';

const db = openDatabase();
runMigrations(db);
seedProposalData(db);

const app = createApp(db);
const server = config.localProfileDemoEnabled
  ? app.listen(config.port, '127.0.0.1', () => {
    console.log(`Finmantri Member 2 API listening on 127.0.0.1:${config.port}`);
  })
  : app.listen(config.port, () => {
    console.log(`Finmantri Member 2 API listening on port ${config.port}`);
  });

const shutdown = (): void => {
  server.close(() => {
    db.close();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
