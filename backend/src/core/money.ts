import { badRequest } from './errors.js';

export const parsePaise = (value: unknown, field = 'amount'): number => {
  if (typeof value !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(value)) {
    throw badRequest('INVALID_MONEY', `${field} must be a non-negative decimal string with at most two places`);
  }
  const [whole = '0', fraction = ''] = value.split('.');
  const paise = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  if (paise > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw badRequest('INVALID_MONEY', `${field} exceeds the supported range`);
  }
  return Number(paise);
};

export const formatPaise = (paise: number): string => {
  if (!Number.isSafeInteger(paise)) throw new TypeError('Money must be a safe integer number of paise');
  const sign = paise < 0 ? '-' : '';
  const absolute = BigInt(Math.abs(paise));
  const whole = absolute / 100n;
  const fraction = (absolute % 100n).toString().padStart(2, '0');
  return `${sign}${whole}.${fraction}`;
};

export const truncateScaled = (value: bigint, scale: bigint, decimals: number): string => {
  if (scale <= 0n || decimals < 0) throw new RangeError('Invalid decimal scale');
  const factor = 10n ** BigInt(decimals);
  const truncated = value * factor / scale;
  const negative = truncated < 0n;
  const absolute = negative ? -truncated : truncated;
  const whole = absolute / factor;
  const fraction = (absolute % factor).toString().padStart(decimals, '0');
  return `${negative ? '-' : ''}${whole}${decimals === 0 ? '' : `.${fraction}`}`;
};
