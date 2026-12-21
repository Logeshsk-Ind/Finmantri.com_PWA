import { Router } from 'express';
import type Database from 'better-sqlite3';
import { defineRoute } from '../core/defineRoute.js';

export const createTrainingRouter = (db: Database.Database): Router => {
  const router = Router();
  router.get('/webinars', defineRoute(() => db.prepare(`
    SELECT id, title, starts_at, join_url FROM webinars
    WHERE status = 'published' AND starts_at > ? ORDER BY starts_at
  `).all(new Date().toISOString())));
  return router;
};
