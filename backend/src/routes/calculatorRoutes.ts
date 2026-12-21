import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { defineRoute } from '../core/defineRoute.js';
import { featureNotConfigured } from '../core/errors.js';
import { requireFeatureEnabled } from '../core/features.js';
import { parsePaise, truncateScaled } from '../core/money.js';
import { parseInput } from '../core/validation.js';

const emiSchema = z.object({
  principal: z.string().regex(/^\d+(?:\.\d{1,2})?$/),
  annualRateBps: z.number().int().min(0).max(100_000),
  tenureMonths: z.number().int().min(1).max(600)
});

const decimalPaise = (paise: bigint): string => truncateScaled(paise, 100n, 2);

const powFixed = (base: bigint, exponent: number, scale: bigint): bigint => {
  let result = scale;
  let current = base;
  let remaining = exponent;
  while (remaining > 0) {
    if (remaining % 2 === 1) result = result * current / scale;
    current = current * current / scale;
    remaining = Math.floor(remaining / 2);
  }
  return result;
};

export const calculateEmiPaise = (principalPaise: number, annualRateBps: number, tenureMonths: number): bigint => {
  if (!Number.isSafeInteger(principalPaise) || principalPaise <= 0) throw new RangeError('Principal must be positive integer paise');
  if (!Number.isInteger(annualRateBps) || annualRateBps < 0 || !Number.isInteger(tenureMonths) || tenureMonths < 1) {
    throw new RangeError('Rate and tenure must be non-negative integers');
  }
  const principal = BigInt(principalPaise);
  const months = BigInt(tenureMonths);
  if (annualRateBps === 0) return principal / months;

  const scale = 10n ** 18n;
  const monthlyRate = BigInt(annualRateBps) * scale / (10_000n * 12n);
  const growth = powFixed(scale + monthlyRate, tenureMonths, scale);
  return principal * monthlyRate * growth / (scale * (growth - scale));
};

export const createCalculatorRouter = (): Router => {
  const router = Router();
  router.post('/emi', defineRoute(ctx => {
    requireFeatureEnabled('emi_calculator');
    const input = parseInput(emiSchema, ctx.req.body);
    const principalPaise = parsePaise(input.principal, 'principal');
    const emiPaise = calculateEmiPaise(principalPaise, input.annualRateBps, input.tenureMonths);
    return {
      monthlyEmi: decimalPaise(emiPaise),
      currency: 'INR',
      rounding: 'truncate-to-paise'
    };
  }));
  router.post('/:calculator', defineRoute(ctx => {
    requireFeatureEnabled('other_calculators');
    throw featureNotConfigured('other_calculators');
  }));
  return router;
};
