/**
 * In-memory mock account store (no localStorage, no sessionStorage).
 * TODO: Mock store. Member 1's auth API must check mobile and password on the server. Shape to be confirmed by the contract from Member 1.
 */

import type { UserRole } from '../api/auth';

export type AccountRecord = {
  mobile: string;
  password: string;
  role: UserRole;
  name: string;
};

// Test account for review (remove before release).
const accounts = new Map<string, AccountRecord>([
  [
    '9999999999',
    {
      mobile: '9999999999',
      password: 'Test@1234',
      role: 'customer',
      name: 'Test Customer'
    }
  ]
]);

export function findAccount(mobile: string): AccountRecord | undefined {
  return accounts.get(mobile.trim());
}

export function createAccountIfMissing(
  mobile: string,
  role: UserRole,
  name = ''
): AccountRecord {
  const clean = mobile.trim();
  const existing = accounts.get(clean);
  if (existing) {
    return existing;
  }
  const record: AccountRecord = {
    mobile: clean,
    password: '',
    role,
    name
  };
  accounts.set(clean, record);
  return record;
}

export function setAccountPassword(mobile: string, password: string): boolean {
  const clean = mobile.trim();
  const existing = accounts.get(clean);
  if (!existing) {
    return false;
  }
  existing.password = password;
  return true;
}
