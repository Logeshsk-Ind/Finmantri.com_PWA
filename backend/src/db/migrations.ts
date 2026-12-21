import Database from 'better-sqlite3';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const runMigrations = (db: Database.Database, directory = resolve(process.cwd(), 'migrations')): void => {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    filename TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
  )`);
  const applied = new Set(
    (db.prepare('SELECT filename FROM schema_migrations').all() as Array<{ filename: string }>).map(row => row.filename)
  );
  const migrations = readdirSync(directory)
    .filter(filename => /^00[4-7]_.*\.sql$/.test(filename))
    .sort();

  for (const filename of migrations) {
    if (applied.has(filename)) continue;
    const sql = readFileSync(resolve(directory, filename), 'utf8');
    db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (filename, applied_at) VALUES (?, ?)').run(filename, new Date().toISOString());
    })();
  }
};
