/**
 * Mock Auth API and client-side session state.
 * Matches the Member 1 API endpoint style referenced in ForgotPassword.tsx.
 * TODO: replace every mock function with real Member 1 API calls once the team briefs/endpoints are provided.
 */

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

const STORAGE_ROLE = 'finmantri_role';
const STORAGE_MOBILE = 'finmantri_mobile';
const STORAGE_LANG = 'finmantri_lang';
const STORAGE_MOCK_PASSWORD = 'finmantri_mock_password';

/** Temporary mock password until Member 1's auth API is connected. */
export const MOCK_TEST_PASSWORD = 'Password@123';

export function getSavedRole(): UserRole {
  const val = sessionStorage.getItem(STORAGE_ROLE);
  return val === 'partner' ? 'partner' : 'customer';
}

export function setSavedRole(role: UserRole): void {
  sessionStorage.setItem(STORAGE_ROLE, role);
}

export function getSavedMobile(): string {
  return sessionStorage.getItem(STORAGE_MOBILE) ?? '';
}

export function setSavedMobile(mobile: string): void {
  sessionStorage.setItem(STORAGE_MOBILE, mobile);
}

export function getSavedLanguage(): AppLanguage {
  return sessionStorage.getItem(STORAGE_LANG) === 'ta' ? 'ta' : 'en';
}

export function setSavedLanguage(lang: AppLanguage): void {
  sessionStorage.setItem(STORAGE_LANG, lang);
}

export function maskMobile(mobile: string): string {
  if (!/^\d{10}$/.test(mobile)) return '98xxxx xxxx';
  return `${mobile.slice(0, 2)}xxxx ${mobile.slice(6)}`;
}

export async function mockSendOtp(req: SendOtpRequest): Promise<SendOtpResponse> {
  // TODO: call POST /auth/send-otp (Member 1 API)
  setSavedMobile(req.mobile);
  return { ok: true, expiresInSeconds: 30, maskedMobile: maskMobile(req.mobile) };
}

export async function mockVerifyOtp(_req: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  // TODO: call POST /auth/verify-otp (Member 1 API)
  return { ok: true, token: 'mock-session-token', isNewUser: true };
}

export async function mockSaveLoginPreference(req: LoginPreferenceRequest): Promise<LoginPreferenceResponse> {
  // TODO: call POST /auth/login-preference (Member 1 API)
  return { ok: true, preference: req.preference };
}

export async function mockCreatePassword(req: CreatePasswordRequest): Promise<CreatePasswordResponse> {
  // TODO: call POST /auth/create-password (Member 1 API)
  sessionStorage.setItem(STORAGE_MOCK_PASSWORD, req.password);
  return { ok: true };
}

export async function mockLoginWithPassword(req: LoginRequest): Promise<LoginResponse> {
  // TODO: call POST /auth/login (Member 1 API) to verify credentials server-side.
  const expectedPassword = sessionStorage.getItem(STORAGE_MOCK_PASSWORD) ?? MOCK_TEST_PASSWORD;
  if (req.password !== expectedPassword) {
    return { ok: false, error: 'Incorrect mobile number or password' };
  }
  return { ok: true, token: 'mock-session-token', role: getSavedRole() };
}
