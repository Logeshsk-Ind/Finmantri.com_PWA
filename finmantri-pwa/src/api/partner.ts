/**
 * Mock Partner API shapes and helpers.
 * DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
 */
import { formatInr } from '../utils/calculators';
import { getSavedToken } from './auth';
import { API_BASE_URL } from './baseUrl';

// TODO: replace with authenticated partner record from Member 1 API.
export const MOCK_PARTNER_PROFILE = {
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
  mobile: string;
  alternateMobile: string;
  occupation: string;
  experienceYears: string;
};

export type PartnerProfileStatus = 'VERIFIED' | 'ACTION REQUIRED' | 'PENDING VERIFICATION';

export type PartnerProfileState = {
  basic: BasicProfilePayload & { status: PartnerProfileStatus; reason: string };
  address: AddressPayload & { status: PartnerProfileStatus; reason: string };
  avatarAvailable: boolean;
  updatedAt: string | null;
};

const emptyPartnerProfile: PartnerProfileState = {
  basic: {
    fullName: '',
    email: '',
    mobile: '',
    alternateMobile: '',
    occupation: '',
    experienceYears: '',
    status: 'ACTION REQUIRED',
    reason: 'Add your basic profile information'
  },
  address: {
    line1: '',
    area: '',
    city: '',
    state: '',
    pincode: '',
    status: 'ACTION REQUIRED',
    reason: 'Add your pincode'
  },
  avatarAvailable: false,
  updatedAt: null
};

let partnerProfileMemory: PartnerProfileState = {
  ...emptyPartnerProfile,
  basic: { ...emptyPartnerProfile.basic },
  address: { ...emptyPartnerProfile.address }
};

export function getPartnerProfileState(): PartnerProfileState {
  return {
    basic: { ...partnerProfileMemory.basic },
    address: { ...partnerProfileMemory.address },
    avatarAvailable: partnerProfileMemory.avatarAvailable,
    updatedAt: partnerProfileMemory.updatedAt
  };
}

async function partnerProfileRequest(path: string, init?: RequestInit): Promise<PartnerProfileState> {
  const token = getSavedToken();
  const response = await fetch(`${API_BASE_URL}/partner/profile${path}`, {
    ...init,
    headers: {
      ...(init?.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
  const result = await response.json() as {
    data?: PartnerProfileState;
    error?: { message?: string };
  };
  if (!response.ok) {
    throw new Error(result.error?.message || 'Unable to save partner profile changes.');
  }
  if (!result.data) throw new Error('The partner profile service returned an invalid response.');
  partnerProfileMemory = result.data;
  return getPartnerProfileState();
}

export async function fetchPartnerProfile(): Promise<PartnerProfileState> {
  return partnerProfileRequest('');
}

export async function savePartnerBasicProfile(payload: BasicProfilePayload): Promise<{ ok: true }> {
  await partnerProfileRequest('/basic', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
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
export async function savePartnerAddress(payload: AddressPayload): Promise<{ ok: true }> {
  await partnerProfileRequest('/address', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return { ok: true };
}

export async function uploadPartnerAvatar(file: File): Promise<void> {
  if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) {
    throw new Error('Choose a JPEG or PNG image that is 2 MB or smaller.');
  }
  await partnerProfileRequest('/avatar', {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file
  });
}

export async function fetchPartnerAvatar(): Promise<string> {
  const token = getSavedToken();
  const response = await fetch(`${API_BASE_URL}/partner/profile/avatar`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  if (!response.ok) throw new Error('Unable to load your profile image.');
  return URL.createObjectURL(await response.blob());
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
