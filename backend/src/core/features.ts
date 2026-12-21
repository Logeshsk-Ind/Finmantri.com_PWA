import { config } from '../config.js';
import { featureNotConfigured, featureNotEnabled } from './errors.js';

export type Feature =
  | 'referral_rewards'
  | 'commission_rules'
  | 'tds'
  | 'payouts'
  | 'payout_provider'
  | 'cibil'
  | 'kyc'
  | 'emi_calculator'
  | 'other_calculators';

const isEnabled = (feature: Feature): boolean => {
  switch (feature) {
    case 'referral_rewards': return config.referralRewardsEnabled;
    case 'commission_rules': return config.commissionRulesEnabled;
    case 'tds': return config.tdsEnabled;
    case 'payouts': return config.payoutsEnabled;
    case 'payout_provider': return config.payoutProviderEnabled;
    case 'cibil': return config.cibilEnabled;
    case 'kyc': return config.kycEnabled;
    case 'emi_calculator': return config.enableEmiCalculator;
    case 'other_calculators': return config.enableOtherCalculators;
  }
};

const isConfigured = (feature: Feature): boolean => {
  switch (feature) {
    case 'referral_rewards': return Boolean(config.referralRewardPolicyId);
    case 'commission_rules': return Boolean(config.commissionRulesId);
    case 'tds': return Boolean(config.tdsPolicyId);
    case 'payouts': return true;
    case 'payout_provider':
    case 'cibil':
    case 'kyc':
      return false;
    case 'emi_calculator': return true;
    case 'other_calculators': return false;
  }
};

export const requireFeatureEnabled = (feature: Feature): void => {
  if (!isEnabled(feature)) throw featureNotEnabled(feature);
};

export const requireFeatureConfigured = (feature: Feature): void => {
  requireFeatureEnabled(feature);
  if (!isConfigured(feature)) throw featureNotConfigured(feature);
};
