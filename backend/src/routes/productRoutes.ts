import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import type Database from 'better-sqlite3';
import { requireRole } from '../core/context.js';
import { defineRoute } from '../core/defineRoute.js';
import { badRequest, notFound } from '../core/errors.js';
import { parseInput, routeParam } from '../core/validation.js';

const pageSchema = z.object({
  title: z.string().trim().min(1).max(200),
  body: z.string(),
  status: z.enum(['content_pending', 'published'])
});

const schemeSchema = z.object({
  productId: z.string().optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().default(''),
  source: z.string().trim().min(1).max(300),
  validFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  validTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
});

const webinarSchema = z.object({
  title: z.string().trim().min(1).max(200),
  startsAt: z.string().datetime({ offset: true }),
  joinUrl: z.string().url().optional()
});

const validDate = (value: string): boolean => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
};

export const createProductRouter = (db: Database.Database): Router => {
  const router = Router();
  router.get('/categories', defineRoute(() => db.prepare(
    'SELECT id, label FROM product_categories WHERE active = 1 ORDER BY label'
  ).all()));
  router.get('/products', defineRoute(ctx => {
    const categoryId = typeof ctx.req.query.categoryId === 'string' ? ctx.req.query.categoryId : undefined;
    return categoryId
      ? db.prepare('SELECT * FROM products WHERE active = 1 AND category_id = ? ORDER BY name').all(categoryId)
      : db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY name').all();
  }));
  router.get('/lead-types', defineRoute(ctx => {
    const categoryId = typeof ctx.req.query.categoryId === 'string' ? ctx.req.query.categoryId : undefined;
    return categoryId
      ? db.prepare('SELECT id, category_id, slug, label FROM lead_types WHERE active = 1 AND category_id = ? ORDER BY label').all(categoryId)
      : db.prepare('SELECT id, category_id, slug, label FROM lead_types WHERE active = 1 ORDER BY label').all();
  }));
  router.get('/content/:slug', defineRoute(ctx => {
    const row = db.prepare('SELECT slug, title, body, status, updated_at FROM content_pages WHERE slug = ?')
      .get(routeParam(ctx.req.params.slug, 'Content page')) as { status: string } | undefined;
    if (!row) throw notFound('Content page');
    return row;
  }));
  router.get('/schemes/current', defineRoute(ctx => {
    const date = typeof ctx.req.query.date === 'string' ? ctx.req.query.date : new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !validDate(date)) {
      throw badRequest('INVALID_DATE', 'Scheme date must be a valid YYYY-MM-DD date');
    }
    return db.prepare(`
      SELECT * FROM monthly_schemes WHERE valid_from <= ? AND valid_to >= ? ORDER BY valid_from, title
    `).all(date, date);
  }));
  router.get('/webinars/upcoming', defineRoute(() => db.prepare(`
    SELECT id, title, starts_at, join_url FROM webinars
    WHERE status = 'published' AND starts_at > ? ORDER BY starts_at
  `).all(new Date().toISOString())));
  return router;
};

export const createContentAdminRouter = (db: Database.Database): Router => {
  const router = Router();
  router.put('/content/:slug', defineRoute(async ctx => {
    const actor = requireRole(ctx, 'admin');
    const body = parseInput(pageSchema, ctx.req.body);
    const slug = routeParam(ctx.req.params.slug, 'Content page');
    const timestamp = new Date().toISOString();
    await ctx.audit.record({
      actorId: actor.id, action: 'content.update_requested', entityType: 'content_page',
      entityId: slug, occurredAt: timestamp
    });
    db.prepare(`
      INSERT INTO content_pages (slug, title, body, status, updated_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET title = excluded.title, body = excluded.body,
        status = excluded.status, updated_at = excluded.updated_at
    `).run(slug, body.title, body.body, body.status, timestamp);
    return { slug, ...body, updatedAt: timestamp };
  }));

  router.post('/schemes', defineRoute(async ctx => {
    const actor = requireRole(ctx, 'admin');
    const body = parseInput(schemeSchema, ctx.req.body);
    if (!validDate(body.validFrom) || !validDate(body.validTo) || body.validTo < body.validFrom) {
      throw badRequest('INVALID_SCHEME_DATES', 'Scheme validity dates must be valid and end on or after start');
    }
    const id = randomUUID();
    const timestamp = new Date().toISOString();
    await ctx.audit.record({
      actorId: actor.id, action: 'scheme.create_requested', entityType: 'monthly_scheme',
      entityId: id, occurredAt: timestamp
    });
    db.prepare(`
      INSERT INTO monthly_schemes (id, product_id, title, description, source, valid_from, valid_to)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, body.productId ?? null, body.title, body.description, body.source, body.validFrom, body.validTo);
    ctx.res.status(201);
    return { id };
  }));

  router.post('/webinars', defineRoute(async ctx => {
    const actor = requireRole(ctx, 'admin');
    const body = parseInput(webinarSchema, ctx.req.body);
    const id = randomUUID();
    const timestamp = new Date().toISOString();
    await ctx.audit.record({
      actorId: actor.id, action: 'webinar.create_requested', entityType: 'webinar',
      entityId: id, occurredAt: timestamp
    });
    db.prepare('INSERT INTO webinars (id, title, starts_at, join_url, status) VALUES (?, ?, ?, ?, ?)')
      .run(id, body.title, new Date(body.startsAt).toISOString(), body.joinUrl ?? null, 'published');
    ctx.res.status(201);
    return { id };
  }));
  return router;
};
