import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import { conflict, notFound } from '../core/errors.js';
import { requireFeatureConfigured } from '../core/features.js';

type Direction = 'debit' | 'credit';
interface AccountRow {
  id: string;
}

interface WithdrawalRow {
  id: string;
  partner_actor_id: string;
  amount_paise: number;
  status: string;
  idempotency_key: string;
  requested_at: string;
}

const isoNow = (): string => new Date().toISOString();

const accountId = (db: Database.Database, partnerId: string | null, accountCode: string): string => {
  const found = db.prepare(
    'SELECT id FROM wallet_accounts WHERE partner_actor_id IS ? AND account_code = ?'
  ).get(partnerId, accountCode) as AccountRow | undefined;
  if (found) return found.id;
  const id = randomUUID();
  db.prepare('INSERT INTO wallet_accounts (id, partner_actor_id, account_code, created_at) VALUES (?, ?, ?, ?)')
    .run(id, partnerId, accountCode, isoNow());
  return id;
};

const balanceFor = (db: Database.Database, account: string): number => {
  const row = db.prepare(`
    SELECT CAST(COALESCE(SUM(CASE direction WHEN 'credit' THEN amount_paise ELSE -amount_paise END), 0) AS TEXT) AS balance
    FROM ledger_entries WHERE account_id = ?
  `).get(account) as { balance: string };
  const balance = BigInt(row.balance);
  if (balance > BigInt(Number.MAX_SAFE_INTEGER) || balance < BigInt(Number.MIN_SAFE_INTEGER)) {
    throw conflict('LEDGER_RANGE_EXCEEDED', 'Wallet balance exceeds the supported integer-paise range');
  }
  return Number(balance);
};

const postTransaction = (
  db: Database.Database,
  reference: string,
  kind: string,
  actorId: string,
  debitAccount: string,
  creditAccount: string,
  amountPaise: number
): string => {
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) throw conflict('INVALID_LEDGER_AMOUNT', 'Ledger amount must be positive integer paise');
  const transactionId = randomUUID();
  const timestamp = isoNow();
  db.prepare('INSERT INTO ledger_transactions (id, reference, kind, created_by, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(transactionId, reference, kind, actorId, timestamp);
  const insertEntry = db.prepare(`
    INSERT INTO ledger_entries (id, transaction_id, account_id, direction, amount_paise, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertEntry.run(randomUUID(), transactionId, debitAccount, 'debit' satisfies Direction, amountPaise, timestamp);
  insertEntry.run(randomUUID(), transactionId, creditAccount, 'credit' satisfies Direction, amountPaise, timestamp);
  return transactionId;
};

export const postPendingCommission = (
  db: Database.Database,
  partnerId: string,
  amountPaise: number,
  reference: string,
  actorId: string
): string => {
  requireFeatureConfigured('commission_rules');
  return db.transaction(() => postTransaction(
    db, reference, 'commission_pending', actorId,
    accountId(db, null, 'commission_expense'), accountId(db, partnerId, 'pending_commission'), amountPaise
  ))();
};

export const confirmCommission = (
  db: Database.Database,
  partnerId: string,
  amountPaise: number,
  reference: string,
  actorId: string
): string => {
  requireFeatureConfigured('commission_rules');
  return db.transaction(() => {
    const pending = accountId(db, partnerId, 'pending_commission');
    if (balanceFor(db, pending) < amountPaise) throw conflict('INSUFFICIENT_PENDING_BALANCE', 'Pending commission balance is insufficient');
    return postTransaction(db, reference, 'commission_confirmed', actorId, pending, accountId(db, partnerId, 'confirmed_balance'), amountPaise);
  })();
};

export const postClawback = (
  db: Database.Database,
  partnerId: string,
  amountPaise: number,
  reference: string,
  actorId: string
): string => {
  requireFeatureConfigured('commission_rules');
  return db.transaction(() => postTransaction(
    db, reference, 'clawback', actorId,
    accountId(db, partnerId, 'confirmed_balance'), accountId(db, null, 'clawback_recovery'), amountPaise
  ))();
};

export const getWalletBalances = (db: Database.Database, partnerId: string): Record<string, number> => {
  const codes = ['pending_commission', 'confirmed_balance', 'withdrawal_hold'];
  return Object.fromEntries(codes.map(code => [code, balanceFor(db, accountId(db, partnerId, code))]));
};

export const requestWithdrawal = (
  db: Database.Database,
  partnerId: string,
  amountPaise: number,
  idempotencyKey: string,
  requestedId: string = randomUUID()
): WithdrawalRow => db.transaction(() => {
  const prior = db.prepare('SELECT * FROM withdrawal_requests WHERE partner_actor_id = ? AND idempotency_key = ?')
    .get(partnerId, idempotencyKey) as WithdrawalRow | undefined;
  if (prior) return prior;

  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) throw conflict('INVALID_WITHDRAWAL_AMOUNT', 'Withdrawal amount must be positive integer paise');
  const available = accountId(db, partnerId, 'confirmed_balance');
  if (balanceFor(db, available) < amountPaise) throw conflict('INSUFFICIENT_BALANCE', 'Confirmed balance is insufficient');
  const open = db.prepare(`
    SELECT id FROM withdrawal_requests
    WHERE partner_actor_id = ? AND status IN ('requested', 'approved', 'payout_pending')
  `).get(partnerId);
  if (open) throw conflict('WITHDRAWAL_ALREADY_OPEN', 'A withdrawal request is already open');

  const id = requestedId;
  const timestamp = isoNow();
  db.prepare(`
    INSERT INTO withdrawal_requests (id, partner_actor_id, amount_paise, status, idempotency_key, requested_at)
    VALUES (?, ?, ?, 'requested', ?, ?)
  `).run(id, partnerId, amountPaise, idempotencyKey, timestamp);
  postTransaction(
    db, `withdrawal:${id}`, 'withdrawal_requested', partnerId,
    available, accountId(db, partnerId, 'withdrawal_hold'), amountPaise
  );
  return db.prepare('SELECT * FROM withdrawal_requests WHERE id = ?').get(id) as WithdrawalRow;
})();

export const approveWithdrawal = (
  db: Database.Database,
  withdrawalId: string,
  adminId: string
): WithdrawalRow => db.transaction(() => {
  const row = db.prepare('SELECT * FROM withdrawal_requests WHERE id = ?').get(withdrawalId) as WithdrawalRow | undefined;
  if (!row) throw notFound('Withdrawal request');
  if (row.status !== 'requested') throw conflict('WITHDRAWAL_NOT_REQUESTED', 'Only a requested withdrawal can be approved');
  db.prepare(`
    UPDATE withdrawal_requests SET status = 'approved', reviewed_at = ?, reviewed_by = ? WHERE id = ?
  `).run(isoNow(), adminId, withdrawalId);
  return db.prepare('SELECT * FROM withdrawal_requests WHERE id = ?').get(withdrawalId) as WithdrawalRow;
})();

export const getPartnerLedger = (db: Database.Database, partnerId: string): unknown[] => {
  const accountIds = (db.prepare('SELECT id FROM wallet_accounts WHERE partner_actor_id = ?').all(partnerId) as AccountRow[]).map(row => row.id);
  if (accountIds.length === 0) return [];
  const placeholders = accountIds.map(() => '?').join(', ');
  return db.prepare(`
    SELECT t.reference, t.kind, e.direction, e.amount_paise, a.account_code, e.created_at
    FROM ledger_entries e
    JOIN ledger_transactions t ON t.id = e.transaction_id
    JOIN wallet_accounts a ON a.id = e.account_id
    WHERE e.account_id IN (${placeholders})
    ORDER BY e.created_at DESC
  `).all(...accountIds);
};
