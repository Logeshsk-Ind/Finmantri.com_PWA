import { Router } from 'express';
import { z } from 'zod';
import type Database from 'better-sqlite3';
import { requireRole } from '../core/context.js';
import { defineRoute } from '../core/defineRoute.js';
import { conflict, notFound } from '../core/errors.js';
import { parseInput, routeParam } from '../core/validation.js';
import { changeLeadStatus, createLead, getLeadStatuses, listLeadStatuses, selectLeadStatusSet, type CreateLeadInput, type LeadRecord } from '../services/leadService.js';

const leadSchema = z.object({
  categoryId: z.string().min(1),
  leadTypeId: z.string().min(1),
  amount: z.string().regex(/^\d+(?:\.\d{1,2})?$/).optional(),
  customerName: z.string().trim().min(1).max(160),
  mobile: z.string().trim().min(6).max(20),
  email: z.string().trim().email().optional(),
  pincode: z.string().regex(/^\d{6}$/),
  consent: z.literal(true),
  referralTag: z.string().trim().max(80).optional()
});

const statusSchema = z.object({ status: z.string().trim().min(1).max(80) });
const statusSetSchema = z.object({ set: z.string().trim().min(1) });

const leadInput = (
  body: z.infer<typeof leadSchema>,
  source: 'customer' | 'partner',
  actorId: string
): CreateLeadInput => ({
  categoryId: body.categoryId,
  leadTypeId: body.leadTypeId,
  customerName: body.customerName,
  mobile: body.mobile,
  pincode: body.pincode,
  consent: body.consent,
  source,
  ownerPartnerId: source === 'partner' ? actorId : null,
  customerId: source === 'customer' ? actorId : null,
  ...(body.amount === undefined ? {} : { amount: body.amount }),
  ...(body.email === undefined ? {} : { email: body.email }),
  ...(body.referralTag === undefined ? {} : { referralTag: body.referralTag })
});

export const createLeadRouter = (db: Database.Database): Router => {
  const router = Router();

  const createHandler = (source: 'customer' | 'partner') => defineRoute(async ctx => {
    const actor = requireRole(ctx, source);
    const body = parseInput(leadSchema, ctx.req.body);
    const lead = await createLead(db, ctx, leadInput(body, source, actor.id));
    ctx.res.status(201);
    return lead;
  });

  router.post('/customer/loan-requests', createHandler('customer'));
  router.post('/customer/insurance-requests', createHandler('customer'));
  router.post('/partner/manual-leads', createHandler('partner'));
  router.post('/partner/callbacks', createHandler('partner'));

  router.get('/leads/:id/status-history', defineRoute(ctx => {
    const actor = requireRole(ctx, 'customer');
    const id = routeParam(ctx.req.params.id, 'Lead');
    const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(id) as LeadRecord | undefined;
    if (!lead || lead.customer_id !== actor.id) throw notFound('Lead');
    return listLeadStatuses(db, lead.id, undefined);
  }));

  return router;
};

export const createLeadAdminRouter = (db: Database.Database): Router => {
  const router = Router();
  router.get('/lead-status-options', defineRoute(() => {
    const row = db.prepare("SELECT value FROM member2_settings WHERE key = 'lead_status_options'").get() as { value: string } | undefined;
    if (!row) throw notFound('Lead status proposal');
    const proposals = JSON.parse(row.value) as { sets: Record<string, string[]> };
    const selected = db.prepare("SELECT value FROM member2_settings WHERE key = 'lead_status_set'").get() as { value: string } | undefined;
    return { proposals, active: selected ? proposals.sets[selected.value] ?? null : null };
  }));

  router.put('/lead-status-set', defineRoute(async ctx => {
    const actor = requireRole(ctx, 'admin');
    const body = parseInput(statusSetSchema, ctx.req.body);
    const options = db.prepare("SELECT value FROM member2_settings WHERE key = 'lead_status_options'").get() as { value: string } | undefined;
    if (!options) throw notFound('Lead status proposal');
    const proposals = JSON.parse(options.value) as { sets: Record<string, string[]> };
    if (!proposals.sets[body.set]) throw conflict('INVALID_STATUS_SET', 'The requested lead status set is not an available proposal');
    await ctx.audit.record({
      actorId: actor.id,
      action: 'lead.status_set_selection_requested',
      entityType: 'configuration',
      entityId: body.set,
      occurredAt: new Date().toISOString()
    });
    selectLeadStatusSet(db, body.set);
    return { active: getLeadStatuses(db) };
  }));

  router.patch('/leads/:id/status', defineRoute(async ctx => {
    requireRole(ctx, 'admin');
    const body = parseInput(statusSchema, ctx.req.body);
    const result = await changeLeadStatus(db, ctx, routeParam(ctx.req.params.id, 'Lead'), body.status);
    return result;
  }));

  router.get('/leads/:id/status-history', defineRoute(ctx => {
    requireRole(ctx, 'admin');
    return listLeadStatuses(db, routeParam(ctx.req.params.id, 'Lead'));
  }));
  return router;
};
