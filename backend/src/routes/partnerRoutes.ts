import { Router } from 'express';
import type Database from 'better-sqlite3';
import { config } from '../config.js';
import { requireRole } from '../core/context.js';
import { parseDateRange } from '../core/dateFilter.js';
import { defineRoute } from '../core/defineRoute.js';
import { parsePagination, toPage } from '../core/pagination.js';
import { routeParam } from '../core/validation.js';
import { createTrackingCode, listLeadStatuses } from '../services/leadService.js';

export const createPartnerRouter = (db: Database.Database): Router => {
  const router = Router();
  router.get('/leads', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    const pagination = parsePagination(ctx.req.query);
    const dates = parseDateRange(ctx.req.query.from, ctx.req.query.to);
    const conditions = ['owner_partner_id = ?'];
    const values: Array<string | number> = [actor.id];
    if (typeof ctx.req.query.status === 'string') {
      conditions.push('status = ?');
      values.push(ctx.req.query.status);
    }
    if (typeof ctx.req.query.categoryId === 'string') {
      conditions.push('category_id = ?');
      values.push(ctx.req.query.categoryId);
    }
    if (dates.from) {
      conditions.push('created_at >= ?');
      values.push(dates.from);
    }
    if (dates.to) {
      conditions.push('created_at <= ?');
      values.push(dates.to);
    }
    const where = conditions.join(' AND ');
    const total = (db.prepare(`SELECT COUNT(*) AS count FROM leads WHERE ${where}`).get(...values) as { count: number }).count;
    const rows = db.prepare(`SELECT * FROM leads WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...values, pagination.pageSize, pagination.offset);
    return toPage(rows, pagination.page, pagination.pageSize, total);
  }));

  router.get('/dashboard', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    const total = (db.prepare('SELECT COUNT(*) AS count FROM leads WHERE owner_partner_id = ?').get(actor.id) as { count: number }).count;
    const byStatus = db.prepare(`
      SELECT status AS key, COUNT(*) AS count FROM leads WHERE owner_partner_id = ? GROUP BY status
    `).all(actor.id);
    const byCategory = db.prepare(`
      SELECT category_id AS key, COUNT(*) AS count FROM leads WHERE owner_partner_id = ? GROUP BY category_id
    `).all(actor.id);
    const referrals = db.prepare(`
      SELECT customer_id, referral_tag, reward_state, created_at FROM customer_referrals WHERE partner_id = ? ORDER BY created_at DESC
    `).all(actor.id);
    return { total, byStatus, byCategory, referrals };
  }));

  router.get('/tracking-code', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    const code = createTrackingCode(db, actor.id);
    const path = `/p/${code}`;
    return {
      code,
      path,
      shareUrl: config.publicAppBaseUrl ? `${config.publicAppBaseUrl.replace(/\/$/, '')}${path}` : path
    };
  }));

  router.get('/leads/:id/status-history', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    return listLeadStatuses(db, routeParam(ctx.req.params.id, 'Lead'), actor.id);
  }));
  return router;
};
