/**
 * Mock Customer API shapes and helpers.
 * TODO: replace every mock call with real Member 1 / Member 2 endpoints once team briefs are supplied.
 */

export type RequestCategory = 'loan' | 'insurance';
// Status set choice B (DECISIONS_LOG Q3) — kept in code only.
export type RequestStatus = 'In progress' | 'Action required' | 'Success / Paid' | 'Rejected';
export const REQUEST_STATUSES: readonly RequestStatus[] = [
  'In progress',
  'Action required',
  'Success / Paid',
  'Rejected'
];

export type CustomerRequestItem = {
  id: string;
  title: string;
  category: RequestCategory;
  leadSource: 'Self-applied' | 'Applied by partner';
  status: RequestStatus;
  amount: string;
  date: string;
  ref: string;
};

// TODO: populate from GET /customer/requests (Member 2 API). Kept empty until connected to real backend data.
export const MOCK_CUSTOMER_REQUESTS: CustomerRequestItem[] = [];

export type LoanRequestPayload = {
  loanType: string;
  amount: number;
  pincode: string;
  fullName: string;
  mobile: string;
  email: string;
  consentAccepted: boolean;
};

export async function mockSubmitLoanRequest(_payload: LoanRequestPayload): Promise<{ ok: true; ref: string }> {
  // TODO: call POST /customer/loans/requests (Member 2 API)
  return { ok: true, ref: '[REF-000000]' };
}

export type TermLifePayload = {
  leadType: string;
  fullName: string;
  mobile: string;
  email: string;
  pincode: string;
  consentAccepted: boolean;
};

export async function mockSubmitTermLifeRequest(_payload: TermLifePayload): Promise<{ ok: true; ref: string }> {
  // TODO: call POST /customer/insurance/term-life (Member 2 API)
  return { ok: true, ref: '[REF-000000]' };
}

export type CibilCheckPayload = {
  fullName: string;
  mobile: string;
  email: string;
  pan: string;
  dob: string;
  consentAccepted: boolean;
};

export async function mockCheckCibil(_payload: CibilCheckPayload): Promise<{ ok: true; pendingResult: true }> {
  // TODO: call POST /customer/cibil/check (Member 2 API). Result UI is open question Q9b.
  return { ok: true, pendingResult: true };
}

export { calculateEmi, formatInr } from '../utils/calculators';
