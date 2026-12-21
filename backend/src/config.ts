const flag = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true';
};

export const config = {
  environment: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '3000', 10),
  databasePath: process.env.DATABASE_PATH || './data/finmantri.sqlite',
  profileImageDirectory: process.env.PROFILE_IMAGE_DIRECTORY || './data/profile-images',
  leadStatusSet: process.env.LEAD_STATUS_SET || '',
  get member1AuthUrl(): string {
    return process.env.MEMBER1_AUTH_URL || '';
  },
  get member1AuditUrl(): string {
    return process.env.MEMBER1_AUDIT_URL || '';
  },
  get member1AuditToken(): string {
    return process.env.MEMBER1_AUDIT_TOKEN || '';
  },
  member1RequestTimeoutMs: Number.parseInt(process.env.MEMBER1_REQUEST_TIMEOUT_MS || '5000', 10),
  get referralRewardPolicyId(): string {
    return process.env.REFERRAL_REWARD_POLICY_ID || '';
  },
  get commissionRulesId(): string {
    return process.env.COMMISSION_RULES_ID || '';
  },
  get tdsPolicyId(): string {
    return process.env.TDS_POLICY_ID || '';
  },
  publicAppBaseUrl: process.env.PUBLIC_APP_BASE_URL || '',
  get localProfileDemoEnabled(): boolean {
    return (process.env.NODE_ENV || 'development') === 'development'
      && flag(process.env.ENABLE_LOCAL_PROFILE_DEMO, true);
  },
  get referralRewardsEnabled(): boolean {
    return flag(process.env.ENABLE_REFERRAL_REWARDS ?? process.env.REFERRAL_REWARDS_ENABLED, false);
  },
  get commissionRulesEnabled(): boolean {
    return flag(process.env.ENABLE_COMMISSION_RULES, false);
  },
  get tdsEnabled(): boolean {
    return flag(process.env.ENABLE_TDS, false);
  },
  get payoutsEnabled(): boolean {
    return flag(process.env.ENABLE_PAYOUTS, false);
  },
  get payoutProviderEnabled(): boolean {
    return flag(process.env.ENABLE_PAYOUT_PROVIDER, false);
  },
  get cibilEnabled(): boolean {
    return flag(process.env.ENABLE_CIBIL, false);
  },
  get kycEnabled(): boolean {
    return flag(process.env.ENABLE_KYC, false);
  },
  get enableEmiCalculator(): boolean {
    return flag(process.env.ENABLE_EMI_CALCULATOR, true);
  },
  get enableOtherCalculators(): boolean {
    return flag(process.env.ENABLE_OTHER_CALCULATORS, false);
  }
} as const;
