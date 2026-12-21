/**
 * Mock Customer API shapes and helpers.
 * DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
 */
import { formatInr } from '../utils/calculators';
import { getSavedToken } from './auth';
import { API_BASE_URL } from './baseUrl';

export type RequestCategory = 'loan' | 'insurance' | 'account';
// Status set choice B (DECISIONS_LOG Q3) — kept in code only, plus saving account submission status.
export type RequestStatus =
  | 'In progress'
  | 'Action required'
  | 'Success / Paid'
  | 'Rejected'
  | 'Submitted, pending verification';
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

function nextCustomerRef(): string {
  return `REF-${String(MOCK_CUSTOMER_REQUESTS.length + 1).padStart(6, '0')}`;
}

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function inferCustomerCategory(label: string): RequestCategory {
  const lower = label.toLowerCase();
  if (lower.includes('insurance') || lower.includes('term life')) return 'insurance';
  if (lower.includes('saving') || lower.includes('visa') || lower.includes('demat')) return 'account';
  return 'loan';
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSubmitLoanRequest(payload: LoanRequestPayload): Promise<{ ok: true; ref: string }> {
  // TODO: call POST /customer/loans/requests (Member 2 API)
  const ref = nextCustomerRef();
  MOCK_CUSTOMER_REQUESTS.unshift({
    id: `req-${MOCK_CUSTOMER_REQUESTS.length + 1}`,
    title: payload.loanType,
    category: inferCustomerCategory(payload.loanType),
    leadSource: 'Self-applied',
    status: 'In progress',
    amount: formatInr(payload.amount),
    date: formatTodayDate(),
    ref
  });
  return { ok: true, ref };
}

export type TermLifePayload = {
  leadType: string;
  fullName: string;
  mobile: string;
  email: string;
  pincode: string;
  consentAccepted: boolean;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockSubmitTermLifeRequest(_payload: TermLifePayload): Promise<{ ok: true; ref: string }> {
  // TODO: call POST /customer/insurance/term-life (Member 2 API)
  const ref = nextCustomerRef();
  MOCK_CUSTOMER_REQUESTS.unshift({
    id: `req-${MOCK_CUSTOMER_REQUESTS.length + 1}`,
    title: 'Term Life Insurance',
    category: 'insurance',
    leadSource: 'Self-applied',
    status: 'In progress',
    amount: '—',
    date: formatTodayDate(),
    ref
  });
  return { ok: true, ref };
}

export type CibilCheckPayload = {
  fullName: string;
  mobile: string;
  email: string;
  pan: string;
  dob: string;
  consentAccepted: boolean;
};

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export async function mockCheckCibil(_payload: CibilCheckPayload): Promise<{ ok: true; pendingResult: true }> {
  // TODO: call POST /customer/cibil/check (Member 2 API). Result UI is open question Q9b.
  return { ok: true, pendingResult: true };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export type ProfileSectionStatus = 'VERIFIED' | 'ACTION REQUIRED' | 'PENDING VERIFICATION';

export type CustomerBasicProfileData = {
  fullName: string;
  email: string;
  mobile: string;
  alternateMobile: string;
  status: ProfileSectionStatus;
  reason: string;
};

export type CustomerAddressData = {
  line1: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  status: ProfileSectionStatus;
  reason: string;
};

export type CustomerProfileState = {
  basic: CustomerBasicProfileData;
  address: CustomerAddressData;
  avatarAvailable: boolean;
  updatedAt: string | null;
};

const emptyCustomerProfile: CustomerProfileState = {
  basic: {
    fullName: '',
    email: '',
    mobile: '',
    alternateMobile: '',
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

let customerProfileMemory: CustomerProfileState = {
  ...emptyCustomerProfile,
  basic: { ...emptyCustomerProfile.basic },
  address: { ...emptyCustomerProfile.address }
};

export function getCustomerProfileState() {
  return {
    basic: { ...customerProfileMemory.basic },
    address: { ...customerProfileMemory.address },
    avatarAvailable: customerProfileMemory.avatarAvailable,
    updatedAt: customerProfileMemory.updatedAt
  };
}

type CustomerProfileResponse = CustomerProfileState;

async function profileRequest(path: string, init?: RequestInit): Promise<CustomerProfileResponse> {
  const token = getSavedToken();
  const response = await fetch(`${API_BASE_URL}/customer/profile${path}`, {
    ...init,
    headers: {
      ...(init?.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
  const result = await response.json() as {
    data?: CustomerProfileResponse;
    error?: { message?: string };
  };
  if (!response.ok) {
    throw new Error(result.error?.message || 'Unable to save profile changes.');
  }
  if (!result.data) throw new Error('The profile service returned an invalid response.');
  customerProfileMemory = result.data;
  return getCustomerProfileState();
}

export async function fetchCustomerProfile(): Promise<CustomerProfileState> {
  return profileRequest('');
}

export async function saveCustomerBasicProfile(payload: {
  fullName: string;
  email: string;
  mobile: string;
  alternateMobile: string;
}): Promise<{ ok: true; message: string }> {
  await profileRequest('/basic', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return { ok: true, message: 'Sent for verification by your Relationship Manager.' };
}

export async function saveCustomerAddress(payload: {
  line1: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
}): Promise<{ ok: true; message: string }> {
  await profileRequest('/address', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return { ok: true, message: 'Sent for verification by your Relationship Manager.' };
}

export async function uploadCustomerAvatar(file: File): Promise<void> {
  if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) {
    throw new Error('Choose a JPEG or PNG image that is 2 MB or smaller.');
  }
  await profileRequest('/avatar', {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file
  });
}

export async function fetchCustomerAvatar(): Promise<string> {
  const token = getSavedToken();
  const response = await fetch(`${API_BASE_URL}/customer/profile/avatar`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  if (!response.ok) throw new Error('Unable to load your profile image.');
  return URL.createObjectURL(await response.blob());
}

export type SavingAccountApplicationPayload = {
  product?: 'saving' | 'demat' | 'visa';
  broker?: string;
  monthlyIncome?: number;
  employmentType?: string;
  cardType?: string;
  fullName: string;
  dob: string;
  mobile: string;
  email: string;
  pincode: string;
  addressLine1: string;
  nomineeName: string;
  nomineeRelationship: string;
  panNumber: string;
  aadhaarFrontName: string;
  aadhaarBackName: string;
  panCardName: string;
  leadSource: 'Self-applied' | 'Applied by partner';
  consentAccepted: boolean;
};

// TODO: Mock API. Shape to be confirmed by the contract from Member 1 / Member 2.
// TODO: Mind map said KYC deferred to first payout. Owner confirmed KYC is required for saving accounts. Update the mind map.
// TODO: Demat specific fields may be needed after owner confirmation.
// Real upload needs a secure design. Do not persist.
export async function mockSubmitSavingAccountApplication(
  payload: SavingAccountApplicationPayload
): Promise<{ ok: true; ref: string }> {
  const ref = '[REF-000000]';
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const idPrefix = payload.product === 'demat' ? 'dm' : payload.product === 'visa' ? 'vc' : 'sa';
  const title =
    payload.product === 'demat'
      ? 'Demat Account'
      : payload.product === 'visa'
        ? 'Visa Card'
        : 'Saving Account';
  MOCK_CUSTOMER_REQUESTS.unshift({
    id: `${idPrefix}-${MOCK_CUSTOMER_REQUESTS.length + 1}`,
    title,
    category: 'account',
    leadSource: payload.leadSource,
    status: 'Submitted, pending verification',
    amount: '—',
    date: formattedDate,
    ref
  });
  return { ok: true, ref };
}

// TODO: Payout rules pending. Real payout depends on owner confirmation and Member 2's wallet API.
export const REFERRAL_REWARD_INR = 50;

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
export type WalletTransactionStatus = 'Pending' | 'Credited' | 'Requested, pending admin approval';

export type WalletTransaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
  status: WalletTransactionStatus;
};

export type CustomerWalletState = {
  balance: number;
  withdrawalAmount: number;
  transactions: WalletTransaction[];
};

// In-memory state only (do not persist in sessionStorage/localStorage).
// TODO: populate from GET /customer/wallet (Member 2 API).
const customerWalletMemory: CustomerWalletState = {
  balance: 0,
  withdrawalAmount: 0,
  transactions: []
};

export function getCustomerWalletState(): CustomerWalletState {
  return {
    balance: customerWalletMemory.balance,
    withdrawalAmount: customerWalletMemory.withdrawalAmount,
    transactions: customerWalletMemory.transactions.map((tx) => ({ ...tx }))
  };
}

// DRAFT. Shape to be confirmed by the contract from Member 1 / Member 2.
// TODO: Payout rules pending. Real payout depends on owner confirmation and Member 2's wallet API.
export async function mockRequestCustomerWithdrawal(
  amount: number
): Promise<{ ok: true; status: WalletTransactionStatus; transaction: WalletTransaction }> {
  const now = new Date();
  const date = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const transaction: WalletTransaction = {
    id: `wd-${customerWalletMemory.transactions.length + 1}`,
    title: 'Withdrawal request',
    amount,
    date,
    status: 'Requested, pending admin approval'
  };
  customerWalletMemory.transactions.unshift(transaction);
  customerWalletMemory.withdrawalAmount += amount;
  return { ok: true, status: transaction.status, transaction };
}

export { calculateEmi, formatInr } from '../utils/calculators';
