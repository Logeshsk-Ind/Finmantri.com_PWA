import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CALCULATOR_DEFS,
  calculateEmi,
  formatInr,
  parseMoney,
  truncate2
} from '../src/utils/calculators.ts';

describe('EMI Calculator', () => {
  it('computes truncated EMI 3,997.61 for P=200000, rate=10%, tenure=65 months', () => {
    const result = calculateEmi(200000, 65, 10);
    assert.equal(result.emi, 3997.61);
    assert.equal(formatInr(result.emi), '₹ 3,997.61');
    assert.equal(result.totalPayment, 259845.17);
    assert.equal(result.totalInterest, 59845.17);
  });

  it('returns zeros for invalid inputs', () => {
    assert.deepEqual(calculateEmi(0, 65, 10), { emi: 0, totalInterest: 0, totalPayment: 0 });
    assert.deepEqual(calculateEmi(-1000, 65, 10), { emi: 0, totalInterest: 0, totalPayment: 0 });
    assert.deepEqual(calculateEmi(200000, 0, 10), { emi: 0, totalInterest: 0, totalPayment: 0 });
    assert.deepEqual(calculateEmi(200000, 65, -1), { emi: 0, totalInterest: 0, totalPayment: 0 });
  });

  it('handles 0% interest rate', () => {
    const result = calculateEmi(12000, 12, 0);
    assert.equal(result.emi, 1000);
    assert.equal(result.totalInterest, 0);
    assert.equal(result.totalPayment, 12000);
  });
});

describe('parseMoney and truncate2', () => {
  it('strips rupee symbol, commas, and spaces', () => {
    assert.equal(parseMoney('₹ 2,00,000'), 200000);
    assert.equal(parseMoney('2,00,000.50'), 200000.5);
    assert.equal(parseMoney('  ₹1 50, 000  '), 150000);
  });

  it('returns NaN for empty or invalid strings', () => {
    assert.ok(Number.isNaN(parseMoney('')));
    assert.ok(Number.isNaN(parseMoney('₹  ')));
    assert.ok(Number.isNaN(parseMoney('abc')));
    assert.ok(Number.isNaN(parseMoney('12.3.4')));
  });

  it('truncates instead of rounding', () => {
    assert.equal(truncate2(3997.618106), 3997.61);
    assert.equal(truncate2(10.999), 10.99);
    assert.equal(truncate2(-0), 0);
  });
});

describe('Calculator validation', () => {
  it('requires every input to be valid', () => {
    const emi = CALCULATOR_DEFS.emi;
    assert.equal(emi.validate({ amount: 200000, tenure: 65, rate: 10 }), true);
    assert.equal(emi.validate({ amount: Number.NaN, tenure: 65, rate: 10 }), false);
    assert.equal(emi.validate({ amount: 200000, tenure: 65.5, rate: 10 }), false);
    assert.equal(emi.validate({ amount: 200000, tenure: 0, rate: 10 }), false);

    const retirement = CALCULATOR_DEFS.retirement;
    assert.equal(
      retirement.validate({
        monthlyIncome: 50000,
        currentAge: 30,
        retirementAge: 60,
        lifeExpectancy: 85,
        inflation: 6,
        preRoi: 12,
        postRoi: 8
      }),
      true
    );
    assert.equal(
      retirement.validate({
        monthlyIncome: 50000,
        currentAge: 60,
        retirementAge: 60,
        lifeExpectancy: 85,
        inflation: 6,
        preRoi: 12,
        postRoi: 8
      }),
      false
    );
  });
});
