import { openDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrations.js';
import { seedProposalData } from '../src/db/seed.js';

const db = openDatabase();
try {
  runMigrations(db);
  seedProposalData(db);
  console.log('Proposal catalogue and content seeded.');
} finally {
  db.close();
}
