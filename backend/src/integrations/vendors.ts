export interface CibilPullRequest {
  customerId: string;
  consentReference: string;
}

export interface CibilReport {
  status: 'pending' | 'complete';
  score?: number;
  vendorReference?: string;
}

export interface CibilClient {
  pullReport(request: CibilPullRequest): Promise<CibilReport>;
}

export interface KycClient {
  verifyIdentity(customerId: string): Promise<{ status: 'pending' | 'verified' | 'rejected' }>;
  verifyBankAccount(customerId: string): Promise<{ status: 'pending' | 'verified' | 'rejected' }>;
}

export interface PayoutProvider {
  sendWithdrawal(request: {
    withdrawalId: string;
    partnerId: string;
    amountPaise: number;
  }): Promise<{ providerReference: string; status: 'pending' | 'paid' | 'failed' }>;
}
