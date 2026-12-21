import { openDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrations.js';

const db = openDatabase();
try {
  runMigrations(db);
  console.log('Member 2 migrations applied.');
} finally {
  db.close();
}
