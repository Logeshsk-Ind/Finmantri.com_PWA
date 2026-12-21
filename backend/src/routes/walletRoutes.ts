import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import type Database from 'better-sqlite3';
import { requireRole } from '../core/context.js';
import { defineRoute } from '../core/defineRoute.js';
import { conflict, notFound } from '../core/errors.js';
import { requireFeatureEnabled } from '../core/features.js';
import { parsePaise } from '../core/money.js';
import { parseInput, routeParam } from '../core/validation.js';
import { approveWithdrawal, getPartnerLedger, getWalletBalances, requestWithdrawal } from '../services/walletService.js';

const withdrawalSchema = z.object({
  amount: z.string().regex(/^\d+(?:\.\d{1,2})?$/)
});

export const createWalletRouter = (db: Database.Database): Router => {
  const router = Router();
  router.get('/partner/wallet', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    return { balancesPaise: getWalletBalances(db, actor.id), ledger: getPartnerLedger(db, actor.id) };
  }));
  router.post('/partner/withdrawals', defineRoute(async ctx => {
    const actor = requireRole(ctx, 'partner');
    requireFeatureEnabled('payouts');
    const body = parseInput(withdrawalSchema, ctx.req.body);
    const idempotencyKey = ctx.req.header('Idempotency-Key');
    if (!idempotencyKey || idempotencyKey.length > 120) {
      throw conflict('IDEMPOTENCY_KEY_REQUIRED', 'A valid Idempotency-Key header is required');
    }
    const amountPaise = parsePaise(body.amount);
    const existing = db.prepare('SELECT id FROM withdrawal_requests WHERE partner_actor_id = ? AND idempotency_key = ?')
      .get(actor.id, idempotencyKey) as { id: string } | undefined;
    const withdrawalId = existing?.id ?? randomUUID();
    await ctx.audit.record({
      actorId: actor.id,
      action: 'wallet.withdrawal_request_attempted',
      entityType: 'withdrawal',
      entityId: withdrawalId,
      occurredAt: new Date().toISOString(),
      metadata: { amountPaise }
    });
    const result = requestWithdrawal(db, actor.id, amountPaise, idempotencyKey, withdrawalId);
    ctx.res.status(201);
    return result;
  }));
  router.post('/admin/withdrawals/:id/approve', defineRoute(async ctx => {
    const admin = requireRole(ctx, 'admin');
    requireFeatureEnabled('payouts');
    const id = routeParam(ctx.req.params.id, 'Withdrawal request');
    const existing = db.prepare('SELECT status FROM withdrawal_requests WHERE id = ?').get(id) as { status: string } | undefined;
    if (!existing) throw notFound('Withdrawal request');
    if (existing.status !== 'requested') throw conflict('WITHDRAWAL_NOT_REQUESTED', 'Only a requested withdrawal can be approved');
    await ctx.audit.record({
      actorId: admin.id,
      action: 'wallet.withdrawal_approval_attempted',
      entityType: 'withdrawal',
      entityId: id,
      occurredAt: new Date().toISOString()
    });
    return approveWithdrawal(db, id, admin.id);
  }));
  return router;
};
