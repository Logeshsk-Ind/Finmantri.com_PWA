import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type Database from 'better-sqlite3';
import { config } from '../config.js';
import { requireRole } from '../core/context.js';
import { defineRoute } from '../core/defineRoute.js';
import { conflict, notFound } from '../core/errors.js';
import { requireFeatureConfigured } from '../core/features.js';
import { parseInput } from '../core/validation.js';

const referralSchema = z.object({
  trackingCode: z.string().min(20).max(64),
  consent: z.literal(true)
});

export const createCustomerRouter = (db: Database.Database): Router => {
  const router = Router();
  router.get('/leads', defineRoute(ctx => {
    const actor = requireRole(ctx, 'customer');
    return db.prepare('SELECT * FROM leads WHERE customer_id = ? ORDER BY created_at DESC').all(actor.id);
  }));

  router.post('/referrals', defineRoute(ctx => {
    const actor = requireRole(ctx, 'customer');
    const body = parseInput(referralSchema, ctx.req.body);
    if (config.referralRewardsEnabled) requireFeatureConfigured('referral_rewards');
    const partner = db.prepare('SELECT actor_id FROM partner_tracking_codes WHERE code = ?').get(body.trackingCode) as { actor_id: string } | undefined;
    if (!partner) throw notFound('Tracking code');
    const prior = db.prepare('SELECT * FROM customer_referrals WHERE customer_id = ? AND partner_id = ?')
      .get(actor.id, partner.actor_id);
    if (prior) return prior;
    const id = randomUUID();
    const rewardState = config.referralRewardsEnabled ? 'proposed_pending' : 'disabled';
    try {
      db.prepare(`
        INSERT INTO customer_referrals (id, customer_id, partner_id, referral_tag, reward_state, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, actor.id, partner.actor_id, body.trackingCode, rewardState, new Date().toISOString());
    } catch (error) {
      const conflictRow = db.prepare('SELECT id FROM customer_referrals WHERE customer_id = ? AND partner_id = ?')
        .get(actor.id, partner.actor_id);
      if (!conflictRow) throw error;
      throw conflict('REFERRAL_ALREADY_RECORDED', 'This referral has already been recorded');
    }
    return { id, partnerId: partner.actor_id, rewardState };
  }));

  router.get('/referrals', defineRoute(ctx => {
    const actor = requireRole(ctx, 'customer');
    return db.prepare('SELECT partner_id, referral_tag, reward_state, created_at FROM customer_referrals WHERE customer_id = ?')
      .all(actor.id);
  }));
  return router;
};
