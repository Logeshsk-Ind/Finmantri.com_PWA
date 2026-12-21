/**
 * Mock Auth API and in-memory session state.
 * DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
 * Matches the Member 1 API endpoint style referenced in ForgotPassword.tsx.
 */
import { createAccountIfMissing, findAccount, setAccountPassword } from '../store/accountStore';

export type UserRole = 'customer' | 'partner';
export type LoginPreference = 'otp' | 'password';
export type AppLanguage = 'en' | 'ta';

export type SendOtpRequest = { mobile: string; role?: UserRole };
export type SendOtpResponse = { ok: true; expiresInSeconds: number; maskedMobile: string };

export type VerifyOtpRequest = { mobile: string; otp: string };
export type VerifyOtpResponse = { ok: true; token: string; isNewUser: boolean };

export type LoginPreferenceRequest = { preference: LoginPreference };
export type LoginPreferenceResponse = { ok: true; preference: LoginPreference };

export type CreatePasswordRequest = { password: string };
export type CreatePasswordResponse = { ok: true };

export type LoginRequest = { mobile: string; password: string };
export type LoginResponse =
  | { ok: true; token: string; role: UserRole }
  | { ok: false; error: string };

/** Temporary mock password until Member 1's auth API is connected. */
export const MOCK_TEST_PASSWORD = 'Password@123';

// In-memory session state only (do not persist in sessionStorage/localStorage).
const memorySession: {
  role: UserRole;
  mobile: string;
  lang: AppLanguage;
  token: string | null;
  mockPassword: string | null;
} = {
  role: 'customer',
  mobile: '',
  lang: 'en',
  token: null,
  mockPassword: null
};

function createMockSessionToken(): string {
  return memorySession.role === 'partner'
    ? 'mock-session-token-partner'
    : 'mock-session-token';
}

export function getSavedRole(): UserRole {
  return memorySession.role;
}

export function setSavedRole(role: UserRole): void {
  memorySession.role = role;
}

export function getSavedMobile(): string {
  return memorySession.mobile;
}

export function getSavedToken(): string | null {
  return memorySession.token;
}

export function setSavedMobile(mobile: string): void {
  memorySession.mobile = mobile;
}

export function getSavedLanguage(): AppLanguage {
  return memorySession.lang;
}

export function setSavedLanguage(lang: AppLanguage): void {
  memorySession.lang = lang;
}

export function maskMobile(mobile: string): string {
  if (!/^\d{10}$/.test(mobile)) return '98xxxx xxxx';
  return `${mobile.slice(0, 2)}xxxx ${mobile.slice(6)}`;
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSendOtp(req: SendOtpRequest): Promise<SendOtpResponse> {
  // TODO: call POST /auth/send-otp (Member 1 API)
  setSavedMobile(req.mobile);
  return { ok: true, expiresInSeconds: 30, maskedMobile: maskMobile(req.mobile) };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockVerifyOtp(req: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  // TODO: call POST /auth/verify-otp (Member 1 API)
  const existing = findAccount(req.mobile);
  createAccountIfMissing(req.mobile, getSavedRole());
  setSavedMobile(req.mobile);
  memorySession.token = createMockSessionToken();
  return { ok: true, token: memorySession.token, isNewUser: !existing };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSaveLoginPreference(req: LoginPreferenceRequest): Promise<LoginPreferenceResponse> {
  // TODO: call POST /auth/login-preference (Member 1 API)
  return { ok: true, preference: req.preference };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockCreatePassword(req: CreatePasswordRequest): Promise<CreatePasswordResponse> {
  // TODO: call POST /auth/create-password (Member 1 API)
  if (memorySession.mobile) {
    createAccountIfMissing(memorySession.mobile, getSavedRole());
    setAccountPassword(memorySession.mobile, req.password);
  }
  memorySession.mockPassword = req.password;
  return { ok: true };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockLoginWithPassword(req: LoginRequest): Promise<LoginResponse> {
  // TODO: Mock store. Member 1's auth API must check mobile and password on the server. Shape to be confirmed by the contract from Member 1.
  const account = findAccount(req.mobile);
  if (!account) {
    return { ok: false, error: 'This mobile number is not registered. Create an account.' };
  }
  if (account.password !== req.password) {
    return { ok: false, error: 'Incorrect mobile number or password.' };
  }
  setSavedMobile(account.mobile);
  setSavedRole(account.role);
  memorySession.token = createMockSessionToken();
  return { ok: true, token: memorySession.token, role: account.role };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockChangePassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  // TODO: call POST /auth/change-password (Member 1 API) to verify current password and update server-side.
  const account = memorySession.mobile ? findAccount(memorySession.mobile) : undefined;
  const expectedPassword = account?.password ?? memorySession.mockPassword ?? MOCK_TEST_PASSWORD;
  if (currentPassword !== expectedPassword) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  if (account) {
    setAccountPassword(account.mobile, newPassword);
  }
  memorySession.mockPassword = newPassword;
  return { ok: true };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockLogout(): Promise<{ ok: true }> {
  // TODO: call the logout API (Member 1).
  memorySession.role = 'customer';
  memorySession.mobile = '';
  memorySession.token = null;
  memorySession.mockPassword = null;
  return { ok: true };
}
