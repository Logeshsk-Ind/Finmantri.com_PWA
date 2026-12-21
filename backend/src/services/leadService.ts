import { randomBytes, randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { RequestContext } from '../core/context.js';
import { conflict, notFound, unavailable } from '../core/errors.js';
import { config } from '../config.js';
import { parsePaise } from '../core/money.js';
import type { AuditEvent } from '../integrations/member1.js';

export interface CreateLeadInput {
  categoryId: string;
  leadTypeId: string;
  amount?: string;
  customerName: string;
  mobile: string;
  email?: string;
  pincode: string;
  source: 'customer' | 'partner';
  ownerPartnerId: string | null;
  customerId: string | null;
  referralTag?: string;
  consent: boolean;
}

export interface LeadRecord {
  id: string;
  category_id: string;
  lead_type_id: string;
  amount_paise: number | null;
  customer_name: string;
  mobile: string;
  email: string | null;
  pincode: string;
  source: string;
  owner_partner_id: string | null;
  customer_id: string | null;
  referral_tag: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

const isoNow = (): string => new Date().toISOString();

export const getLeadStatuses = (db: Database.Database): string[] => {
  const selected = db.prepare("SELECT value FROM member2_settings WHERE key = 'lead_status_set'")
    .get() as { value: string } | undefined;
  const selectedSet = selected?.value || config.leadStatusSet;
  const raw = db.prepare("SELECT value FROM member2_settings WHERE key = 'lead_status_options'").get() as { value: string } | undefined;
  if (!selectedSet || !raw) throw unavailable('LEAD_STATUS_UNCONFIGURED', 'Lead status set is awaiting owner selection');
  const proposal = JSON.parse(raw.value) as { sets: Record<string, string[]> };
  const statuses = proposal.sets[selectedSet];
  if (!statuses?.length) throw unavailable('LEAD_STATUS_UNCONFIGURED', 'Configured lead status set is not valid');
  return statuses;
};

export const selectLeadStatusSet = (db: Database.Database, name: string): void => {
  const raw = db.prepare("SELECT value FROM member2_settings WHERE key = 'lead_status_options'").get() as { value: string } | undefined;
  if (!raw) throw unavailable('LEAD_STATUS_UNCONFIGURED', 'Lead status proposals have not been seeded');
  const proposal = JSON.parse(raw.value) as { sets: Record<string, string[]> };
  if (!proposal.sets[name]) throw conflict('INVALID_STATUS_SET', 'The requested lead status set is not an available proposal');
  db.prepare(`
    INSERT INTO member2_settings (key, value, updated_at) VALUES ('lead_status_set', ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(name, isoNow());
};

export const createLead = async (
  db: Database.Database,
  ctx: RequestContext,
  input: CreateLeadInput
): Promise<LeadRecord> => {
  if (!input.consent) throw conflict('CONSENT_REQUIRED', 'Customer consent is required to create a lead');
  if ((input.source === 'partner') !== (input.ownerPartnerId !== null)) {
    throw conflict('INVALID_LEAD_OWNER', 'Partner-sourced leads must have an owning partner');
  }
  const type = db.prepare('SELECT category_id FROM lead_types WHERE id = ? AND active = 1').get(input.leadTypeId) as { category_id: string } | undefined;
  if (!type || type.category_id !== input.categoryId) throw notFound('Lead type');
  const category = db.prepare('SELECT id FROM product_categories WHERE id = ? AND active = 1').get(input.categoryId);
  if (!category) throw notFound('Product category');
  const statuses = getLeadStatuses(db);
  const id = randomUUID();
  const timestamp = isoNow();
  const amountPaise = input.amount === undefined ? null : parsePaise(input.amount, 'amount');

  await recordAudit(ctx, 'lead.create_requested', 'lead', id, { source: input.source });
  const create = db.transaction(() => {
    db.prepare(`
      INSERT INTO leads (
        id, category_id, lead_type_id, amount_paise, customer_name, mobile, email, pincode,
        source, owner_partner_id, customer_id, referral_tag, status, consent, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      id, input.categoryId, input.leadTypeId, amountPaise, input.customerName, input.mobile,
      input.email ?? null, input.pincode, input.source, input.ownerPartnerId, input.customerId,
      input.referralTag ?? null, statuses[0], timestamp, timestamp
    );
    db.prepare(`
      INSERT INTO lead_status_history (id, lead_id, previous_status, next_status, changed_by, changed_at)
      VALUES (?, ?, NULL, ?, ?, ?)
    `).run(randomUUID(), id, statuses[0], ctx.actor?.id ?? 'system', timestamp);
    return db.prepare('SELECT * FROM leads WHERE id = ?').get(id) as LeadRecord;
  });
  return create();
};

export const changeLeadStatus = async (
  db: Database.Database,
  ctx: RequestContext,
  leadId: string,
  nextStatus: string
): Promise<LeadRecord> => {
  const statuses = getLeadStatuses(db);
  if (!statuses.includes(nextStatus)) throw conflict('INVALID_LEAD_STATUS', 'Status is not in the configured status set');
  const timestamp = isoNow();
  const current = db.prepare('SELECT * FROM leads WHERE id = ?').get(leadId) as LeadRecord | undefined;
  if (!current) throw notFound('Lead');
  if (current.status === nextStatus) return current;

  await recordAudit(ctx, 'lead.status_change_requested', 'lead', leadId, { status: nextStatus });
  const update = db.transaction(() => {
    const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(leadId) as LeadRecord | undefined;
    if (!lead) throw notFound('Lead');
    if (lead.status === nextStatus) return { lead, changed: false };
    db.prepare('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?').run(nextStatus, timestamp, leadId);
    db.prepare(`
      INSERT INTO lead_status_history (id, lead_id, previous_status, next_status, changed_by, changed_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(randomUUID(), leadId, lead.status, nextStatus, ctx.actor?.id ?? 'system', timestamp);
    return { lead: db.prepare('SELECT * FROM leads WHERE id = ?').get(leadId) as LeadRecord, changed: true };
  });
  const result = update();
  return result.lead;
};

export const createTrackingCode = (
  db: Database.Database,
  partnerId: string,
  codeFactory: () => string = () => randomBytes(16).toString('base64url')
): string => {
  db.prepare(`
    INSERT INTO partner_profiles (actor_id, created_at) VALUES (?, ?)
    ON CONFLICT(actor_id) DO NOTHING
  `).run(partnerId, isoNow());
  const existing = db.prepare('SELECT code FROM partner_tracking_codes WHERE actor_id = ?').get(partnerId) as { code: string } | undefined;
  if (existing) return existing.code;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = codeFactory();
    try {
      db.prepare('INSERT INTO partner_tracking_codes (actor_id, code, created_at) VALUES (?, ?, ?)').run(partnerId, code, isoNow());
      return code;
    } catch (error) {
      const byCode = db.prepare('SELECT actor_id FROM partner_tracking_codes WHERE code = ?').get(code);
      if (!byCode) throw error;
    }
  }
  throw new Error('Unable to allocate unique partner tracking code after five attempts');
};

export const resolveTrackingCode = (db: Database.Database, code: string): { partnerId: string } => {
  const row = db.prepare('SELECT actor_id FROM partner_tracking_codes WHERE code = ?').get(code) as { actor_id: string } | undefined;
  if (!row) throw notFound('Tracking code');
  return { partnerId: row.actor_id };
};

export const listLeadStatuses = (db: Database.Database, leadId: string, ownerPartnerId?: string): unknown[] => {
  const lead = db.prepare('SELECT owner_partner_id FROM leads WHERE id = ?').get(leadId) as { owner_partner_id: string | null } | undefined;
  if (!lead || (ownerPartnerId !== undefined && lead.owner_partner_id !== ownerPartnerId)) throw notFound('Lead');
  return db.prepare('SELECT previous_status, next_status, changed_by, changed_at FROM lead_status_history WHERE lead_id = ? ORDER BY changed_at, id').all(leadId);
};

export const assertLeadOwner = (lead: LeadRecord | undefined, actorId: string): LeadRecord => {
  if (!lead || (lead.owner_partner_id !== actorId && lead.customer_id !== actorId)) throw notFound('Lead');
  return lead;
};

const recordAudit = async (
  ctx: RequestContext,
  action: string,
  entityType: string,
  entityId: string,
  metadata: AuditEvent['metadata']
): Promise<void> => {
  if (!ctx.actor) return;
  await ctx.audit.record({
    actorId: ctx.actor.id,
    action,
    entityType,
    entityId,
    occurredAt: isoNow(),
    ...(metadata === undefined ? {} : { metadata })
  });
};
