import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { config } from '../config.js';

export const openDatabase = (path = config.databasePath): Database.Database => {
  const resolved = path === ':memory:' ? path : isAbsolute(path) ? path : resolve(process.cwd(), path);
  if (resolved !== ':memory:') mkdirSync(dirname(resolved), { recursive: true });
  const db = new Database(resolved);
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
  return db;
};
