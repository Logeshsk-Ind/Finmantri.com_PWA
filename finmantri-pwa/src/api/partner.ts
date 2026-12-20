/**
 * Mock Partner API shapes and helpers.
 * DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
 */
import { formatInr } from '../utils/calculators';

// TODO: replace with authenticated partner record from Member 1 API.
export const MOCK_PARTNER_PROFILE = {
  name: 'Ravi Kumar',
  code: 'FIN000001',
  referralLink: 'https://finmantri.com/r/FIN000001',
  websiteUrl: 'https://finmantri.com/p/FIN000001'
} as const;

export type PartnerLeadCategory = 'Loan' | 'Insurance' | 'Cards' | 'Accounts' | 'Demat';
export type PartnerLeadStatus = 'Ongoing' | 'Completed' | 'Rejected';

export type PartnerLeadItem = {
  id: string;
  title: string;
  category: PartnerLeadCategory;
  customerName: string;
  status: PartnerLeadStatus;
  amount: string;
  date: string;
  ref: string;
};

// In-memory store only (do not persist in sessionStorage/localStorage).
// TODO: populate from GET /partner/leads (Member 2 API).
export const MOCK_PARTNER_LEADS: PartnerLeadItem[] = [];

export type PartnerLeadPayload = {
  leadType: string;
  productTitle?: string;
  category?: PartnerLeadCategory;
  amount: number;
  customerName: string;
  mobile: string;
  email: string;
  pincode: string;
};

function inferPartnerCategory(label: string): PartnerLeadCategory {
  const lower = label.toLowerCase();
  if (lower.includes('insurance') || lower.includes('term life')) return 'Insurance';
  if (lower.includes('visa') || lower.includes('card')) return 'Cards';
  if (lower.includes('saving') || lower.includes('account')) return 'Accounts';
  if (lower.includes('demat')) return 'Demat';
  return 'Loan';
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSubmitPartnerLead(payload: PartnerLeadPayload): Promise<{ ok: true; ref: string }> {
  // TODO: call POST /partner/leads (Member 2 API)
  const ref = `REF-${String(MOCK_PARTNER_LEADS.length + 1).padStart(6, '0')}`;
  const title = payload.productTitle || payload.leadType || 'Lead';
  const date = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  MOCK_PARTNER_LEADS.unshift({
    id: `pl-${MOCK_PARTNER_LEADS.length + 1}`,
    title,
    category: payload.category ?? inferPartnerCategory(title),
    customerName: payload.customerName,
    status: 'Ongoing',
    amount: payload.amount > 0 ? formatInr(payload.amount) : '—',
    date,
    ref
  });
  return { ok: true, ref };
}

export type CallbackPayload = {
  fullName: string;
  contactNumber: string;
  email: string;
  pincode: string;
  category: string;
  productType: string;
  subProductType: string;
  loanAmount: number;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockRequestCallback(_payload: CallbackPayload): Promise<{ ok: true }> {
  // TODO: call POST /partner/callback (Member 2 API)
  return { ok: true };
}

export type BasicProfilePayload = {
  fullName: string;
  email: string;
  alternateMobile: string;
  occupation: string;
  experienceYears: string;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSaveBasicProfile(_payload: BasicProfilePayload): Promise<{ ok: true }> {
  // TODO: call PUT /partner/profile/basic (Member 1 API). Backend must run the same validation rules before saving.
  return { ok: true };
}

export type AddressPayload = {
  line1: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSaveAddress(_payload: AddressPayload): Promise<{ ok: true }> {
  // TODO: call PUT /partner/profile/address (Member 1 API). Backend must run the same validation rules before saving.
  return { ok: true };
}

export type KycUploadPayload = {
  aadhaarFrontName: string;
  aadhaarBackName: string;
  panCardName: string;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockUploadKyc(_payload: KycUploadPayload): Promise<{ ok: true }> {
  // Real upload needs a secure design. Do not persist.
  // TODO: call POST /partner/profile/kyc (Member 1 API — multipart upload). Backend must run the same validation rules before saving.
  return { ok: true };
}

export type BankDetailsPayload = {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  panNumber: string;
  chequeLeafName: string;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockVerifyBankDetails(_payload: BankDetailsPayload): Promise<{ ok: true }> {
  // TODO: call POST /partner/profile/bank/verify (Member 1 API — penny drop / multipart upload). Backend must run the same validation rules before saving.
  return { ok: true };
}

export type PartnerEnquiryPayload = {
  partnerCode: string;
  fullName: string;
  contactNumber: string;
  email: string;
  pincode: string;
  category: string;
  productType: string;
  subProductType: string;
  loanAmount: number;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSubmitPartnerEnquiry(_payload: PartnerEnquiryPayload): Promise<{ ok: true }> {
  // TODO: call POST /public/partners/:code/callback (Member 2 API)
  return { ok: true };
}
