/**
 * Mock Partner API shapes and helpers.
 * TODO: replace every mock call with real Member 1 / Member 2 endpoints once team briefs are supplied.
 */

// TODO: replace with authenticated partner record from Member 1 API.
export const MOCK_PARTNER_PROFILE = {
  name: 'Ravi Kumar',
  code: 'FIN000001',
  referralLink: 'https://finmantri.com/r/FIN000001',
  websiteUrl: 'https://finmantri.com/p/FIN000001'
} as const;

export type PartnerLeadPayload = {
  leadType: string;
  amount: number;
  customerName: string;
  mobile: string;
  email: string;
  pincode: string;
};

export async function mockSubmitPartnerLead(_payload: PartnerLeadPayload): Promise<{ ok: true; ref: string }> {
  // TODO: call POST /partner/leads (Member 2 API)
  return { ok: true, ref: '[REF-000000]' };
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

export async function mockSaveAddress(_payload: AddressPayload): Promise<{ ok: true }> {
  // TODO: call PUT /partner/profile/address (Member 1 API). Backend must run the same validation rules before saving.
  return { ok: true };
}

export type KycUploadPayload = {
  aadhaarFrontName: string;
  aadhaarBackName: string;
  panCardName: string;
};

export async function mockUploadKyc(_payload: KycUploadPayload): Promise<{ ok: true }> {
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

export async function mockSubmitPartnerEnquiry(_payload: PartnerEnquiryPayload): Promise<{ ok: true }> {
  // TODO: call POST /public/partners/:code/callback (Member 2 API)
  return { ok: true };
}
