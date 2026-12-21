import Database from 'better-sqlite3';
import express from 'express';
import request from 'supertest';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { parseDateRange } from '../src/core/dateFilter.js';
import { errorMiddleware } from '../src/core/errorMiddleware.js';
import { requireFeatureConfigured, requireFeatureEnabled } from '../src/core/features.js';
import { formatPaise, parsePaise, truncateScaled } from '../src/core/money.js';
import { auditClient, member1Authenticator } from '../src/integrations/member1.js';
import { createApp } from '../src/app.js';
import { runMigrations } from '../src/db/migrations.js';
import { seedProposalData } from '../src/db/seed.js';
import type { RequestContext } from '../src/core/context.js';
import { createPartnerRouter } from '../src/routes/partnerRoutes.js';
import { calculateEmiPaise } from '../src/routes/calculatorRoutes.js';
import { changeLeadStatus, createLead, createTrackingCode, listLeadStatuses, selectLeadStatusSet, type CreateLeadInput } from '../src/services/leadService.js';
import { confirmCommission, getWalletBalances, postPendingCommission, requestWithdrawal } from '../src/services/walletService.js';

let db: Database.Database;
let profileImageDirectory: string | undefined;
const partnerId = 'fake-partner-1';

const context = (id = partnerId): RequestContext => ({
  actor: { id, roles: ['partner'] },
  audit: { record: vi.fn().mockResolvedValue(undefined) }
});

const leadInput = (ownerPartnerId = partnerId): CreateLeadInput => ({
  categoryId: 'loan',
  leadTypeId: 'partner-manual',
  amount: '1000.00',
  customerName: 'Test Person',
  mobile: '9000000001',
  email: 'person@example.test',
  pincode: '560001',
  source: 'partner',
  ownerPartnerId,
  customerId: null,
  consent: true
});

beforeEach(() => {
  db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  runMigrations(db, resolve(process.cwd(), 'migrations'));
  seedProposalData(db, resolve(process.cwd(), 'data', 'proposals'));
  selectLeadStatusSet(db, 'three_status');
});

afterEach(async () => {
  db.close();
  if (profileImageDirectory) await rm(profileImageDirectory, { recursive: true, force: true });
  profileImageDirectory = undefined;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('customer profile persistence', () => {
  const authorization = { Authorization: 'Bearer mock-session-token' };

  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('MEMBER1_AUTH_URL', '');
  });

  it('persists basic and address changes and returns them after a fresh read', async () => {
    const app = createApp(db);
    const initial = await request(app).get('/api/v1/customer/profile').set(authorization);
    expect(initial.status).toBe(200);
    expect(initial.body.data.basic.fullName).toBe('');

    const basic = {
      fullName: 'Test Customer',
      email: 'test@example.test',
      mobile: '9876543210',
      alternateMobile: '9123456780'
    };
    const savedBasic = await request(app).put('/api/v1/customer/profile/basic').set(authorization).send(basic);
    expect(savedBasic.status).toBe(200);
    expect(savedBasic.body.data.basic).toMatchObject({
      ...basic,
      status: 'PENDING VERIFICATION'
    });

    const address = {
      line1: '12 Sample Street',
      area: 'Central',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600001'
    };
    const savedAddress = await request(app).put('/api/v1/customer/profile/address').set(authorization).send(address);
    expect(savedAddress.status).toBe(200);

    const reloaded = await request(app).get('/api/v1/customer/profile').set(authorization);
    expect(reloaded.body.data.basic).toMatchObject(basic);
    expect(reloaded.body.data.address).toMatchObject({ ...address, status: 'PENDING VERIFICATION' });
  });

  it('rejects invalid local profile tokens and never enables the demo identity in production', async () => {
    const app = createApp(db);
    const invalidToken = await request(app)
      .get('/api/v1/customer/profile')
      .set('Authorization', 'Bearer not-the-mock-token');
    expect(invalidToken.status).toBe(401);

    vi.stubEnv('NODE_ENV', 'production');
    const production = await request(createApp(db))
      .get('/api/v1/customer/profile')
      .set(authorization);
    expect(production.status).toBe(503);
    expect(production.body.error.code).toBe('MEMBER1_AUTH_NOT_CONFIGURED');
  });

  it('stores only a private image reference and serves the saved avatar to the authenticated profile', async () => {
    profileImageDirectory = await mkdtemp(join(tmpdir(), 'finmantri-profile-'));
    const app = createApp(db, { profileImageDirectory });
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/rWQAAAAASUVORK5CYII=',
      'base64'
    );

    const upload = await request(app)
      .put('/api/v1/customer/profile/avatar')
      .set(authorization)
      .set('Content-Type', 'image/png')
      .send(png);
    expect(upload.status).toBe(200);
    expect(upload.body.data.avatarAvailable).toBe(true);

    const stored = db.prepare(`
      SELECT avatar_key, avatar_mime FROM customer_profiles WHERE customer_actor_id = 'local-demo-customer'
    `).get() as { avatar_key: string; avatar_mime: string };
    expect(stored.avatar_key).toMatch(/^[0-9a-f-]+\.png$/);
    expect(stored.avatar_mime).toBe('image/png');
    expect(await readdir(profileImageDirectory)).toEqual([stored.avatar_key]);
    expect(await readFile(join(profileImageDirectory, stored.avatar_key))).toEqual(png);

    const avatar = await request(app).get('/api/v1/customer/profile/avatar').set(authorization);
    expect(avatar.status).toBe(200);
    expect(avatar.headers['content-type']).toContain('image/png');
    expect(Buffer.isBuffer(avatar.body)).toBe(true);
    expect(avatar.body.equals(png)).toBe(true);
  });

  it('rejects mismatched image types and files larger than the avatar limit', async () => {
    const app = createApp(db);
    const mismatched = await request(app)
      .put('/api/v1/customer/profile/avatar')
      .set(authorization)
      .set('Content-Type', 'image/jpeg')
      .send(Buffer.from('not a jpeg'));
    expect(mismatched.status).toBe(400);

    const tooLarge = await request(app)
      .put('/api/v1/customer/profile/avatar')
      .set(authorization)
      .set('Content-Type', 'image/png')
      .send(Buffer.alloc(2 * 1024 * 1024 + 1, 0));
    expect(tooLarge.status).toBe(413);
    expect(tooLarge.body.error.code).toBe('PROFILE_IMAGE_TOO_LARGE');
  });
});

describe('partner profile persistence', () => {
  const partnerAuthorization = { Authorization: 'Bearer mock-session-token-partner' };
  const customerAuthorization = { Authorization: 'Bearer mock-session-token' };

  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('MEMBER1_AUTH_URL', '');
  });

  it('persists partner details and avatar while keeping customer ownership isolated', async () => {
    profileImageDirectory = await mkdtemp(join(tmpdir(), 'finmantri-partner-profile-'));
    const app = createApp(db, { profileImageDirectory });

    const customerInitial = await request(app).get('/api/v1/customer/profile').set(customerAuthorization);
    const partnerInitial = await request(app).get('/api/v1/partner/profile').set(partnerAuthorization);
    expect(customerInitial.status).toBe(200);
    expect(partnerInitial.status).toBe(200);
    expect(partnerInitial.body.data.basic.fullName).toBe('');

    const customerUsingPartnerRoute = await request(app)
      .get('/api/v1/partner/profile')
      .set(customerAuthorization);
    const partnerUsingCustomerRoute = await request(app)
      .get('/api/v1/customer/profile')
      .set(partnerAuthorization);
    expect(customerUsingPartnerRoute.status).toBe(401);
    expect(partnerUsingCustomerRoute.status).toBe(401);

    const basic = {
      fullName: 'Partner Example',
      email: 'partner@example.test',
      mobile: '9876543210',
      alternateMobile: '9123456780',
      occupation: 'Salaried',
      experienceYears: '8'
    };
    const saveBasic = await request(app)
      .put('/api/v1/partner/profile/basic')
      .set(partnerAuthorization)
      .send(basic);
    expect(saveBasic.status).toBe(200);
    expect(saveBasic.body.data.basic).toMatchObject({
      ...basic,
      status: 'PENDING VERIFICATION'
    });

    const address = {
      line1: '12 Partner Street',
      area: 'Central',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600001'
    };
    const saveAddress = await request(app)
      .put('/api/v1/partner/profile/address')
      .set(partnerAuthorization)
      .send(address);
    expect(saveAddress.status).toBe(200);

    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/rWQAAAAASUVORK5CYII=',
      'base64'
    );
    const upload = await request(app)
      .put('/api/v1/partner/profile/avatar')
      .set(partnerAuthorization)
      .set('Content-Type', 'image/png')
      .send(png);
    expect(upload.status).toBe(200);
    expect(upload.body.data.avatarAvailable).toBe(true);

    const partnerReload = await request(app).get('/api/v1/partner/profile').set(partnerAuthorization);
    const customerReload = await request(app).get('/api/v1/customer/profile').set(customerAuthorization);
    expect(partnerReload.body.data.basic).toMatchObject(basic);
    expect(partnerReload.body.data.address).toMatchObject({ ...address, status: 'PENDING VERIFICATION' });
    expect(partnerReload.body.data.avatarAvailable).toBe(true);
    expect(customerReload.body.data.basic.fullName).toBe('');
    expect(customerReload.body.data.address.line1).toBe('');
    expect(customerReload.body.data.avatarAvailable).toBe(false);

    const customerAvatar = await request(app).get('/api/v1/customer/profile/avatar').set(customerAuthorization);
    const partnerAvatar = await request(app).get('/api/v1/partner/profile/avatar').set(partnerAuthorization);
    expect(customerAvatar.status).toBe(404);
    expect(partnerAvatar.status).toBe(200);
    expect(partnerAvatar.headers['content-type']).toContain('image/png');
    expect(partnerAvatar.body.equals(png)).toBe(true);
  });
});

describe('Member 2 business services', () => {
  it('nets pending and confirmed commission with balanced double-entry postings', () => {
    vi.stubEnv('ENABLE_COMMISSION_RULES', 'true');
    vi.stubEnv('COMMISSION_RULES_ID', 'approved-test-rules');
    postPendingCommission(db, partnerId, 10_000, 'commission:one', 'admin-1');
    confirmCommission(db, partnerId, 6_000, 'confirm:one', 'admin-1');

    expect(getWalletBalances(db, partnerId)).toMatchObject({
      pending_commission: 4_000,
      confirmed_balance: 6_000
    });
    const unbalanced = db.prepare(`
      SELECT transaction_id
      FROM ledger_entries
      GROUP BY transaction_id
      HAVING SUM(CASE direction WHEN 'debit' THEN amount_paise ELSE -amount_paise END) != 0
    `).all();
    expect(unbalanced).toEqual([]);
  });

  it('creates opaque tracking codes and retries database collisions', () => {
    const first = createTrackingCode(db, 'partner-a', () => 'shared-code-abcdefghijkl');
    let attempts = 0;
    const second = createTrackingCode(db, 'partner-b', () => {
      attempts += 1;
      return attempts === 1 ? first : 'new-code-abcdefghijklmnop';
    });

    expect(second).not.toBe(first);
    expect(attempts).toBe(2);
    expect(createTrackingCode(db, 'partner-b')).toBe(second);
    const codes = db.prepare('SELECT code FROM partner_tracking_codes').all() as Array<{ code: string }>;
    expect(new Set(codes.map(row => row.code)).size).toBe(codes.length);
    const cryptoCodeA = createTrackingCode(db, 'partner-crypto-a');
    const cryptoCodeB = createTrackingCode(db, 'partner-crypto-b');
    expect(cryptoCodeA).not.toBe(cryptoCodeB);
    expect(cryptoCodeA.length).toBeGreaterThanOrEqual(20);
  });

  it('deduplicates withdrawal retries and allows only one open request', () => {
    vi.stubEnv('ENABLE_COMMISSION_RULES', 'true');
    vi.stubEnv('COMMISSION_RULES_ID', 'approved-test-rules');
    postPendingCommission(db, partnerId, 20_000, 'commission:two', 'admin-1');
    confirmCommission(db, partnerId, 20_000, 'confirm:two', 'admin-1');
    const first = requestWithdrawal(db, partnerId, 5_000, 'request-key-1');
    const retry = requestWithdrawal(db, partnerId, 5_000, 'request-key-1');
    expect(retry.id).toBe(first.id);
    expect(() => requestWithdrawal(db, partnerId, 1_000, 'request-key-2')).toThrow(/already open/i);
    expect(getWalletBalances(db, partnerId).confirmed_balance).toBe(15_000);
    expect(getWalletBalances(db, partnerId).withdrawal_hold).toBe(5_000);
  });

  it('records initial and subsequent lead status history', async () => {
    const created = await createLead(db, context(), leadInput());
    await changeLeadStatus(db, context('admin-1'), created.id, 'Completed');
    const history = listLeadStatuses(db, created.id);

    expect(history).toHaveLength(2);
    expect(history[0]).toMatchObject({ previous_status: null, next_status: 'On Going' });
    expect(history[1]).toMatchObject({ previous_status: 'On Going', next_status: 'Completed' });
  });

  it('filters partner leads using inclusive UTC calendar dates', async () => {
    const early = await createLead(db, context(), leadInput());
    const selected = await createLead(db, context(), leadInput());
    db.prepare('UPDATE leads SET created_at = ?, updated_at = ? WHERE id = ?')
      .run('2026-04-30T23:59:59.999Z', '2026-04-30T23:59:59.999Z', early.id);
    db.prepare('UPDATE leads SET created_at = ?, updated_at = ? WHERE id = ?')
      .run('2026-05-01T00:00:00.000Z', '2026-05-01T00:00:00.000Z', selected.id);

    const app = express();
    app.use((req, _res, next) => {
      req.member1 = { actor: { id: partnerId, roles: ['partner'] } };
      next();
    });
    app.use('/api/v1/partner', createPartnerRouter(db));
    app.use(errorMiddleware);
    const response = await request(app).get('/api/v1/partner/leads?from=2026-05-01&to=2026-05-01');

    expect(response.status).toBe(200);
    expect(response.body.data.items.map((row: { id: string }) => row.id)).toEqual([selected.id]);
  });

  it('rejects invalid date ranges and keeps money values in integer paise', () => {
    expect(parseDateRange('2026-05-01', '2026-05-01')).toEqual({
      from: '2026-05-01T00:00:00.000Z',
      to: '2026-05-01T23:59:59.999Z'
    });
    expect(() => parseDateRange('2026-05-02', '2026-05-01')).toThrow(/after end/i);
    expect(parsePaise('42.10')).toBe(4_210);
    expect(formatPaise(4_210)).toBe('42.10');
    expect(truncateScaled(12_345_678n, 1_000_000n, 2)).toBe('12.34');
    expect(() => parsePaise(42.1)).toThrow();
    expect(() => parsePaise('42.101')).toThrow();

    const leadAmount = (db.pragma('table_info(leads)') as Array<{ name: string; type: string }>)
      .find(column => column.name === 'amount_paise');
    const ledgerAmount = (db.pragma('table_info(ledger_entries)') as Array<{ name: string; type: string }>)
      .find(column => column.name === 'amount_paise');
    expect(leadAmount?.type).toBe('INTEGER');
    expect(ledgerAmount?.type).toBe('INTEGER');
  });

  it('calculates EMI with integer fixed-point arithmetic and truncates to paise', () => {
    expect(calculateEmiPaise(40_000_000, 1_200, 60)).toBe(889_777n);
    expect(calculateEmiPaise(10_001, 0, 3)).toBe(3_333n);
  });

  it('keeps money and vendor features disabled unless enabled and configured', () => {
    const disabledFeatures = [
      'referral_rewards',
      'commission_rules',
      'tds',
      'payouts',
      'payout_provider',
      'cibil',
      'kyc'
    ] as const;
    for (const feature of disabledFeatures) {
      expect(() => requireFeatureEnabled(feature)).toThrowError(
        expect.objectContaining({ statusCode: 503, code: 'FEATURE_NOT_ENABLED' })
      );
    }

    vi.stubEnv('ENABLE_COMMISSION_RULES', 'true');
    expect(() => requireFeatureConfigured('commission_rules')).toThrowError(
      expect.objectContaining({ statusCode: 503, code: 'FEATURE_NOT_CONFIGURED' })
    );
    expect(() => postPendingCommission(db, partnerId, 1_000, 'commission:disabled', 'admin-1')).toThrowError(
      expect.objectContaining({ statusCode: 503, code: 'FEATURE_NOT_CONFIGURED' })
    );

    vi.stubEnv('ENABLE_CIBIL', 'true');
    expect(() => requireFeatureConfigured('cibil')).toThrowError(
      expect.objectContaining({ statusCode: 503, code: 'FEATURE_NOT_CONFIGURED' })
    );
  });

  it('resolves actor context through the configured Member 1 API without logging tokens', async () => {
    vi.stubEnv('MEMBER1_AUTH_URL', 'https://member1.example.test/actor');
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => new Response(
      JSON.stringify({ actor: { id: partnerId, roles: ['partner'] } }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    ));
    vi.stubGlobal('fetch', fetchMock);

    const response = await request(createApp(db))
      .get('/api/v1/partner/dashboard')
      .set('Authorization', 'Bearer test-access-token');

    expect(response.status).toBe(200);
    expect(response.body.data.total).toBe(0);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({ authorization: 'Bearer test-access-token' });
  });

  it('returns explicit unavailable errors when Member 1 auth and audit APIs are not configured', async () => {
    vi.stubEnv('MEMBER1_AUTH_URL', '');
    const response = await request(createApp(db)).get('/api/v1/partner/dashboard');
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('MEMBER1_AUTH_NOT_CONFIGURED');

    await expect(auditClient.record({
      actorId: partnerId,
      action: 'test',
      entityType: 'test',
      entityId: 'test-1',
      occurredAt: new Date().toISOString()
    })).rejects.toMatchObject({ statusCode: 503, code: 'MEMBER1_AUDIT_NOT_CONFIGURED' });
  });

  it('rejects invalid Member 1 actor responses without exposing upstream details', async () => {
    vi.stubEnv('MEMBER1_AUTH_URL', 'https://member1.example.test/actor');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(
      JSON.stringify({ actor: { id: '', roles: [] }, secret: 'must-not-leak' }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    )));

    await expect(member1Authenticator.resolveActor('Bearer test-access-token')).rejects.toMatchObject({
      statusCode: 503,
      code: 'MEMBER1_AUTH_INVALID_RESPONSE'
    });
  });

  it('does not forward bearer tokens to an insecure Member 1 URL', async () => {
    vi.stubEnv('MEMBER1_AUTH_URL', 'http://member1.example.test/actor');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(member1Authenticator.resolveActor('Bearer test-access-token')).rejects.toMatchObject({
      statusCode: 503,
      code: 'MEMBER1_AUTH_NOT_CONFIGURED'
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends audit events to the configured Member 1 API using only the service token', async () => {
    vi.stubEnv('MEMBER1_AUDIT_URL', 'https://member1.example.test/audit');
    vi.stubEnv('MEMBER1_AUDIT_TOKEN', 'test-audit-token');
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const event = {
      actorId: partnerId,
      action: 'lead.created',
      entityType: 'lead',
      entityId: 'lead-1',
      occurredAt: new Date().toISOString()
    };

    await auditClient.record(event);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      headers: { authorization: 'Bearer test-audit-token', 'content-type': 'application/json' },
      body: JSON.stringify(event)
    });
  });

  it('blocks payout requests while payout workflows are disabled', async () => {
    vi.stubEnv('MEMBER1_AUTH_URL', 'https://member1.example.test/actor');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(
      JSON.stringify({ actor: { id: partnerId, roles: ['partner'] } }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    )));

    const response = await request(createApp(db))
      .post('/api/v1/partner/withdrawals')
      .set('Authorization', 'Bearer test-access-token');

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('FEATURE_NOT_ENABLED');
  });

  it('does not create leads when the Member 1 audit API is unavailable', async () => {
    vi.stubEnv('MEMBER1_AUTH_URL', 'https://member1.example.test/actor');
    vi.stubEnv('MEMBER1_AUDIT_URL', '');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(
      JSON.stringify({ actor: { id: partnerId, roles: ['partner'] } }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    )));

    const response = await request(createApp(db))
      .post('/api/v1/partner/manual-leads')
      .set('Authorization', 'Bearer test-access-token')
      .send({
        categoryId: 'loan',
        leadTypeId: 'partner-manual',
        amount: '1000.00',
        customerName: 'Test Person',
        mobile: '9000000001',
        email: 'person@example.test',
        pincode: '560001',
        consent: true
      });

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('MEMBER1_AUDIT_NOT_CONFIGURED');
    expect(db.prepare('SELECT COUNT(*) AS count FROM leads').get()).toMatchObject({ count: 0 });
  });
});
