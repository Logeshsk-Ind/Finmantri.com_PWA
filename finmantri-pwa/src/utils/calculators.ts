export type CalcFieldKind = 'money' | 'integer' | 'decimal';

export type CalcFieldDef = {
  key: string;
  label: string;
  placeholder: string;
  kind: CalcFieldKind;
  prefix?: string;
  suffix?: string;
  allowZero?: boolean;
};

export type CalcKvRow = {
  label: string;
  value: string;
};

export type AmortizationRow = {
  month: number;
  principal: number;
  interest: number;
  balance: number;
};

export type CalcResultView = {
  inputsSummary: CalcKvRow[];
  resultRows: CalcKvRow[];
  highlightLabel: string;
  highlightValue: string;
  pendingBadge?: string;
  secondaryCard?: {
    title: string;
    rows: CalcKvRow[];
  };
  schedule?: AmortizationRow[];
  shareText: string;
};

export type CalculatorDef = {
  slug: string;
  title: string;
  fields: CalcFieldDef[];
  validate: (values: Record<string, number>) => boolean;
  compute: (values: Record<string, number>) => CalcResultView;
};

/**
 * Strip ₹ symbol, commas, and all whitespace, then parse as a finite number.
 * Returns NaN for empty or malformed inputs.
 */
export function parseMoney(raw: string): number {
  const cleaned = raw.replace(/[₹,\s]/g, '');
  if (cleaned === '' || !/^-?\d+(\.\d+)?$/.test(cleaned)) return Number.NaN;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : Number.NaN;
}

/**
 * Parse a numeric input (integer or decimal), stripping commas, spaces, and %.
 */
export function parseNumber(raw: string): number {
  const cleaned = raw.replace(/[%,\s]/g, '');
  if (cleaned === '' || !/^-?\d+(\.\d+)?$/.test(cleaned)) return Number.NaN;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : Number.NaN;
}

/** Truncate (do not round) a number to 2 decimal places. */
export function truncate2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const truncated = Math.trunc(value * 100) / 100;
  return Object.is(truncated, -0) ? 0 : truncated;
}

export function formatInr(amount: number): string {
  const value = truncate2(amount);
  return `₹ ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPct(value: number): string {
  const num = truncate2(value);
  return `${num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}%`;
}

export function parseFieldValue(raw: string, kind: CalcFieldKind): number {
  return kind === 'money' ? parseMoney(raw) : parseNumber(raw);
}

export function calculateEmi(principal: number, tenureMonths: number, annualRate: number) {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(tenureMonths) ||
    !Number.isFinite(annualRate) ||
    principal <= 0 ||
    tenureMonths <= 0 ||
    annualRate < 0
  ) {
    return { emi: 0, totalInterest: 0, totalPayment: 0 };
  }
  const monthlyRate = annualRate / 12 / 100;
  const rawEmi =
    monthlyRate === 0
      ? principal / tenureMonths
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  const rawTotalPayment = rawEmi * tenureMonths;
  const rawTotalInterest = rawTotalPayment - principal;
  return {
    emi: truncate2(rawEmi),
    totalInterest: truncate2(rawTotalInterest),
    totalPayment: truncate2(rawTotalPayment)
  };
}

export function calculateLoanAmortization(principal: number, tenureMonths: number, annualRate: number) {
  const summary = calculateEmi(principal, tenureMonths, annualRate);
  if (summary.emi <= 0) {
    return { ...summary, schedule: [] as AmortizationRow[] };
  }
  const monthlyRate = annualRate / 12 / 100;
  const rawEmi =
    monthlyRate === 0
      ? principal / tenureMonths
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  const schedule: AmortizationRow[] = [];
  let balance = principal;
  for (let month = 1; month <= Math.round(tenureMonths); month++) {
    const interest = balance * monthlyRate;
    const principalPart = Math.min(balance, rawEmi - interest);
    balance = Math.max(0, balance - principalPart);
    schedule.push({
      month,
      principal: truncate2(principalPart),
      interest: truncate2(interest),
      balance: truncate2(balance)
    });
  }
  return { ...summary, schedule };
}

export function calculateFlatVsReduced(principal: number, months: number, flatRatePercent: number) {
  const years = months / 12;
  const rawTotalInterest = (principal * flatRatePercent * years) / 100;
  const rawTotalPayment = principal + rawTotalInterest;
  const rawEmi = rawTotalPayment / months;

  // Solve for equivalent monthly reducing rate via bisection so EMI matches rawEmi.
  let equivalentAnnualRate = 0;
  if (flatRatePercent > 0 && months > 0) {
    let low = 0;
    let high = Math.max(flatRatePercent / 12 / 100 * 5, 1);
    for (let i = 0; i < 80; i++) {
      const mid = (low + high) / 2;
      const factor = Math.pow(1 + mid, months);
      const emiAtMid = (principal * mid * factor) / (factor - 1);
      if (emiAtMid > rawEmi) {
        high = mid;
      } else {
        low = mid;
      }
    }
    equivalentAnnualRate = ((low + high) / 2) * 12 * 100;
  }

  return {
    totalInterest: truncate2(rawTotalInterest),
    totalPayment: truncate2(rawTotalPayment),
    emi: truncate2(rawEmi),
    reducingRate: truncate2(equivalentAnnualRate),
    reducingEmi: truncate2(rawEmi)
  };
}

export function calculateSimpleInterest(principal: number, annualRate: number, months: number) {
  const rawInterest = (principal * annualRate * (months / 12)) / 100;
  const rawTotal = principal + rawInterest;
  return {
    totalInterest: truncate2(rawInterest),
    totalPayment: truncate2(rawTotal)
  };
}

export function calculateInflationFutureValue(currentCost: number, months: number, inflationRate: number) {
  const rawFuture = currentCost * Math.pow(1 + inflationRate / 100, months / 12);
  return { futureAmount: truncate2(rawFuture) };
}

export function calculateFixedDeposit(amount: number, months: number, annualRate: number) {
  // Quarterly compounding standard for Indian FDs.
  const years = months / 12;
  const rawCorpus = amount * Math.pow(1 + annualRate / 400, 4 * years);
  const rawInterest = rawCorpus - amount;
  return {
    totalPayment: truncate2(amount),
    totalInterest: truncate2(rawInterest),
    totalCorpus: truncate2(rawCorpus)
  };
}

export function calculateSip(monthlyAmount: number, months: number, annualRate: number) {
  const monthlyRate = annualRate / 12 / 100;
  const rawInvested = monthlyAmount * months;
  const rawFuture =
    monthlyRate === 0
      ? rawInvested
      : monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  const rawReturns = rawFuture - rawInvested;
  return {
    totalInvested: truncate2(rawInvested),
    totalReturns: truncate2(rawReturns),
    futureValue: truncate2(rawFuture)
  };
}

export function calculateRecurringDeposit(monthlyDeposit: number, years: number, annualRate: number) {
  // Monthly deposits compounded quarterly over total months.
  const totalMonths = Math.round(years * 12);
  const quarterlyRate = annualRate / 400;
  let rawMaturity = 0;
  for (let m = 1; m <= totalMonths; m++) {
    const remainingQuarters = (totalMonths - m + 1) / 3;
    rawMaturity += monthlyDeposit * Math.pow(1 + quarterlyRate, remainingQuarters);
  }
  const rawDeposit = monthlyDeposit * totalMonths;
  const rawInterest = rawMaturity - rawDeposit;
  return {
    totalDeposit: truncate2(rawDeposit),
    totalInterest: truncate2(rawInterest),
    maturityValue: truncate2(rawMaturity)
  };
}

export function calculateFutureWealth(amount: number, months: number, annualRate: number) {
  const rawFuture = amount * Math.pow(1 + annualRate / 100, months / 12);
  return {
    totalGain: truncate2(rawFuture - amount),
    futureWealth: truncate2(rawFuture)
  };
}

export function calculateRetirement(
  monthlyIncome: number,
  currentAge: number,
  retirementAge: number,
  lifeExpectancy: number,
  inflation: number,
  preRoi: number,
  postRoi: number
) {
  const yearsToRetire = retirementAge - currentAge;
  const retirementYears = lifeExpectancy - retirementAge;
  const annualIncomeAtRetirement = monthlyIncome * 12 * Math.pow(1 + inflation / 100, yearsToRetire);
  const monthlyIncomeAtRetirement = annualIncomeAtRetirement / 12;

  const realRate = (1 + postRoi / 100) / (1 + inflation / 100) - 1;
  const corpus =
    Math.abs(realRate) < 1e-9
      ? annualIncomeAtRetirement * retirementYears
      : annualIncomeAtRetirement * ((1 - Math.pow(1 + realRate, -retirementYears)) / realRate);

  const monthsToRetire = yearsToRetire * 12;
  const preMonthly = preRoi / 12 / 100;
  const sipRequired =
    preMonthly === 0
      ? corpus / monthsToRetire
      : (corpus * preMonthly) / ((Math.pow(1 + preMonthly, monthsToRetire) - 1) * (1 + preMonthly));

  return {
    monthlyIncomeAtRetirement: truncate2(monthlyIncomeAtRetirement),
    retirementCorpus: truncate2(corpus),
    monthlySipRequired: truncate2(sipRequired)
  };
}

export function calculateCrorepati(monthlyAmount: number, months: number, annualRate: number) {
  const target = 10000000;
  const sip = calculateSip(monthlyAmount, months, annualRate);
  return {
    targetCorpus: target,
    totalInvested: sip.totalInvested,
    estimatedReturns: sip.totalReturns,
    projectedValue: sip.futureValue
  };
}

function allPositiveValid(fields: CalcFieldDef[], values: Record<string, number>): boolean {
  return fields.every((f) => {
    const v = values[f.key];
    if (!Number.isFinite(v)) return false;
    if (f.kind === 'integer' && !Number.isInteger(v)) return false;
    return f.allowZero ? v >= 0 : v > 0;
  });
}

const EMI_FIELDS: CalcFieldDef[] = [
  { key: 'amount', label: 'Loan amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'tenure', label: 'Tenure', placeholder: 'Enter tenure', kind: 'integer', suffix: 'months' },
  { key: 'rate', label: 'Interest rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '%', allowZero: true }
];

const FLAT_FIELDS: CalcFieldDef[] = [
  { key: 'amount', label: 'Loan amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'term', label: 'Term', placeholder: 'Enter term', kind: 'integer', suffix: 'months' },
  { key: 'flatRate', label: 'Flat rate', placeholder: 'Enter flat rate', kind: 'decimal', suffix: '%', allowZero: true }
];

const AMORT_FIELDS: CalcFieldDef[] = [
  { key: 'amount', label: 'Loan amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'tenure', label: 'Tenure', placeholder: 'Enter tenure', kind: 'integer', suffix: 'months' },
  { key: 'rate', label: 'Interest rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '%', allowZero: true }
];

const SI_FIELDS: CalcFieldDef[] = [
  { key: 'principal', label: 'Principal', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'rate', label: 'Rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true },
  { key: 'tenure', label: 'Tenure', placeholder: 'Enter tenure', kind: 'integer', suffix: 'months' }
];

const INFLATION_FIELDS: CalcFieldDef[] = [
  { key: 'currentCost', label: 'Current cost', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'months', label: 'Months', placeholder: 'Enter months', kind: 'integer', suffix: 'months' },
  { key: 'inflation', label: 'Inflation', placeholder: 'Enter inflation rate', kind: 'decimal', suffix: '%', allowZero: true }
];

const FD_FIELDS: CalcFieldDef[] = [
  { key: 'amount', label: 'Investment amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'period', label: 'Period', placeholder: 'Enter period', kind: 'integer', suffix: 'months' },
  { key: 'rate', label: 'Rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '%', allowZero: true }
];

const SIP_FIELDS: CalcFieldDef[] = [
  { key: 'monthlyAmount', label: 'Monthly amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'period', label: 'Period', placeholder: 'Enter period', kind: 'integer', suffix: 'months' },
  { key: 'rate', label: 'Rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true }
];

const RD_FIELDS: CalcFieldDef[] = [
  { key: 'monthlyDeposit', label: 'Monthly deposit', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'period', label: 'Period', placeholder: 'Enter period', kind: 'integer', suffix: 'years' },
  { key: 'rate', label: 'Rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true }
];

const FUTURE_WEALTH_FIELDS: CalcFieldDef[] = [
  { key: 'amount', label: 'Amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'tenure', label: 'Tenure', placeholder: 'Enter tenure', kind: 'integer', suffix: 'months' },
  { key: 'rate', label: 'Rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true }
];

const RETIREMENT_FIELDS: CalcFieldDef[] = [
  { key: 'monthlyIncome', label: 'Monthly income', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'currentAge', label: 'Current age', placeholder: 'Enter age', kind: 'integer', suffix: 'years' },
  { key: 'retirementAge', label: 'Retirement age', placeholder: 'Enter age', kind: 'integer', suffix: 'years' },
  { key: 'lifeExpectancy', label: 'Life expectancy', placeholder: 'Enter age', kind: 'integer', suffix: 'years' },
  { key: 'inflation', label: 'Inflation', placeholder: 'Enter inflation rate', kind: 'decimal', suffix: '% p.a.', allowZero: true },
  { key: 'preRoi', label: 'Pre ROI', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true },
  { key: 'postRoi', label: 'Post ROI', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true }
];

const CROREPATI_FIELDS: CalcFieldDef[] = [
  { key: 'monthlyAmount', label: 'Monthly amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'period', label: 'Period', placeholder: 'Enter period', kind: 'integer', suffix: 'months' },
  { key: 'rate', label: 'Rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true }
];

const CC_EMI_FIELDS: CalcFieldDef[] = [
  { key: 'amount', label: 'Amount', placeholder: '0.00', kind: 'money', prefix: '₹' },
  { key: 'tenure', label: 'Tenure', placeholder: 'Enter tenure', kind: 'integer', suffix: 'months' },
  { key: 'rate', label: 'Rate', placeholder: 'Enter rate', kind: 'decimal', suffix: '% p.a.', allowZero: true }
];

export const CALCULATOR_DEFS: Record<string, CalculatorDef> = {
  emi: {
    slug: 'emi',
    title: 'EMI Calculator',
    fields: EMI_FIELDS,
    validate: (v) => allPositiveValid(EMI_FIELDS, v),
    compute: (v) => {
      const res = calculateEmi(v.amount, v.tenure, v.rate);
      return {
        inputsSummary: [
          { label: 'Loan Amount', value: formatInr(v.amount) },
          { label: 'Loan Tenure (Months)', value: String(v.tenure) },
          { label: 'Interest Rate (%)', value: formatPct(v.rate) }
        ],
        resultRows: [
          { label: 'Total Interest Payable', value: formatInr(res.totalInterest) },
          { label: 'Total Payment (Principal + Interest)', value: formatInr(res.totalPayment) }
        ],
        highlightLabel: 'Loan EMI',
        highlightValue: formatInr(res.emi),
        shareText: `EMI Calculator — Loan Amount: ${formatInr(v.amount)}, Tenure: ${v.tenure} months, Rate: ${formatPct(v.rate)}, Loan EMI: ${formatInr(res.emi)}`
      };
    }
  },
  'flat-vs-reduced-rate': {
    slug: 'flat-vs-reduced-rate',
    title: 'Flat vs Reduced Rate',
    fields: FLAT_FIELDS,
    validate: (v) => allPositiveValid(FLAT_FIELDS, v),
    compute: (v) => {
      const res = calculateFlatVsReduced(v.amount, v.term, v.flatRate);
      return {
        inputsSummary: [
          { label: 'Loan amount', value: formatInr(v.amount) },
          { label: 'Term (months)', value: String(v.term) },
          { label: 'Flat rate (%)', value: formatPct(v.flatRate) }
        ],
        resultRows: [
          { label: 'Total Interest', value: formatInr(res.totalInterest) },
          { label: 'Total Payment', value: formatInr(res.totalPayment) }
        ],
        highlightLabel: 'EMI',
        highlightValue: formatInr(res.emi),
        secondaryCard: {
          title: 'Equivalent reducing rate',
          rows: [
            { label: 'Reducing rate (%)', value: formatPct(res.reducingRate) },
            { label: 'Reducing EMI', value: formatInr(res.reducingEmi) }
          ]
        },
        shareText: `Flat vs Reduced Rate — Loan amount: ${formatInr(v.amount)}, Term: ${v.term} months, Flat rate: ${formatPct(v.flatRate)}, EMI: ${formatInr(res.emi)}, Equivalent reducing rate: ${formatPct(res.reducingRate)}`
      };
    }
  },
  'loan-amortization': {
    slug: 'loan-amortization',
    title: 'Loan Amortization',
    fields: AMORT_FIELDS,
    validate: (v) => allPositiveValid(AMORT_FIELDS, v),
    compute: (v) => {
      const res = calculateLoanAmortization(v.amount, v.tenure, v.rate);
      return {
        inputsSummary: [
          { label: 'Loan amount', value: formatInr(v.amount) },
          { label: 'Tenure (months)', value: String(v.tenure) },
          { label: 'Interest rate (%)', value: formatPct(v.rate) }
        ],
        resultRows: [
          { label: 'Total Interest Payable', value: formatInr(res.totalInterest) },
          { label: 'Total Payment (Principal + Interest)', value: formatInr(res.totalPayment) }
        ],
        highlightLabel: 'Loan EMI',
        highlightValue: formatInr(res.emi),
        schedule: res.schedule,
        shareText: `Loan Amortization — Loan amount: ${formatInr(v.amount)}, Tenure: ${v.tenure} months, Interest rate: ${formatPct(v.rate)}, Loan EMI: ${formatInr(res.emi)}`
      };
    }
  },
  'simple-interest': {
    slug: 'simple-interest',
    title: 'Simple Interest',
    fields: SI_FIELDS,
    validate: (v) => allPositiveValid(SI_FIELDS, v),
    compute: (v) => {
      const res = calculateSimpleInterest(v.principal, v.rate, v.tenure);
      return {
        inputsSummary: [
          { label: 'Principal', value: formatInr(v.principal) },
          { label: 'Rate (% p.a.)', value: formatPct(v.rate) },
          { label: 'Tenure (months)', value: String(v.tenure) }
        ],
        resultRows: [{ label: 'Total Interest', value: formatInr(res.totalInterest) }],
        highlightLabel: 'Total Payment (Principal + Interest)',
        highlightValue: formatInr(res.totalPayment),
        shareText: `Simple Interest — Principal: ${formatInr(v.principal)}, Rate: ${formatPct(v.rate)} p.a., Tenure: ${v.tenure} months, Total Payment: ${formatInr(res.totalPayment)}`
      };
    }
  },
  'inflation-future-value': {
    slug: 'inflation-future-value',
    title: 'Inflation Future Value',
    fields: INFLATION_FIELDS,
    validate: (v) => allPositiveValid(INFLATION_FIELDS, v),
    compute: (v) => {
      const res = calculateInflationFutureValue(v.currentCost, v.months, v.inflation);
      return {
        inputsSummary: [
          { label: 'Current cost', value: formatInr(v.currentCost) },
          { label: 'Months', value: String(v.months) },
          { label: 'Inflation (%)', value: formatPct(v.inflation) }
        ],
        resultRows: [],
        pendingBadge: '[FORMULA PENDING]',
        highlightLabel: 'Future Amount',
        highlightValue: formatInr(res.futureAmount),
        shareText: `Inflation Future Value — Current cost: ${formatInr(v.currentCost)}, Months: ${v.months}, Inflation: ${formatPct(v.inflation)}, Future Amount: ${formatInr(res.futureAmount)}`
      };
    }
  },
  'fixed-deposit': {
    slug: 'fixed-deposit',
    title: 'Fixed Deposit',
    fields: FD_FIELDS,
    validate: (v) => allPositiveValid(FD_FIELDS, v),
    compute: (v) => {
      const res = calculateFixedDeposit(v.amount, v.period, v.rate);
      return {
        inputsSummary: [
          { label: 'Investment amount', value: formatInr(v.amount) },
          { label: 'Period (months)', value: String(v.period) },
          { label: 'Rate (%)', value: formatPct(v.rate) }
        ],
        resultRows: [
          { label: 'Total Payment', value: formatInr(res.totalPayment) },
          { label: 'Total Interest', value: formatInr(res.totalInterest) }
        ],
        highlightLabel: 'Total Corpus',
        highlightValue: formatInr(res.totalCorpus),
        shareText: `Fixed Deposit — Investment amount: ${formatInr(v.amount)}, Period: ${v.period} months, Rate: ${formatPct(v.rate)}, Total Corpus: ${formatInr(res.totalCorpus)}`
      };
    }
  },
  sip: {
    slug: 'sip',
    title: 'SIP Calculator',
    fields: SIP_FIELDS,
    validate: (v) => allPositiveValid(SIP_FIELDS, v),
    compute: (v) => {
      const res = calculateSip(v.monthlyAmount, v.period, v.rate);
      return {
        inputsSummary: [
          { label: 'Monthly amount', value: formatInr(v.monthlyAmount) },
          { label: 'Period (months)', value: String(v.period) },
          { label: 'Rate (% p.a.)', value: formatPct(v.rate) }
        ],
        resultRows: [
          { label: 'Total Investment', value: formatInr(res.totalInvested) },
          { label: 'Total Returns', value: formatInr(res.totalReturns) }
        ],
        highlightLabel: 'Future Value',
        highlightValue: formatInr(res.futureValue),
        shareText: `SIP Calculator — Monthly amount: ${formatInr(v.monthlyAmount)}, Period: ${v.period} months, Rate: ${formatPct(v.rate)}, Future Value: ${formatInr(res.futureValue)}`
      };
    }
  },
  'recurring-deposit': {
    slug: 'recurring-deposit',
    title: 'Recurring Deposit',
    fields: RD_FIELDS,
    validate: (v) => allPositiveValid(RD_FIELDS, v),
    compute: (v) => {
      const res = calculateRecurringDeposit(v.monthlyDeposit, v.period, v.rate);
      return {
        inputsSummary: [
          { label: 'Monthly deposit', value: formatInr(v.monthlyDeposit) },
          { label: 'Period (years)', value: String(v.period) },
          { label: 'Rate (% p.a.)', value: formatPct(v.rate) }
        ],
        resultRows: [
          { label: 'Total Deposit', value: formatInr(res.totalDeposit) },
          { label: 'Total Interest', value: formatInr(res.totalInterest) }
        ],
        highlightLabel: 'Maturity Value',
        highlightValue: formatInr(res.maturityValue),
        shareText: `Recurring Deposit — Monthly deposit: ${formatInr(v.monthlyDeposit)}, Period: ${v.period} years, Rate: ${formatPct(v.rate)}, Maturity Value: ${formatInr(res.maturityValue)}`
      };
    }
  },
  'future-wealth': {
    slug: 'future-wealth',
    title: 'Future Wealth',
    fields: FUTURE_WEALTH_FIELDS,
    validate: (v) => allPositiveValid(FUTURE_WEALTH_FIELDS, v),
    compute: (v) => {
      const res = calculateFutureWealth(v.amount, v.tenure, v.rate);
      return {
        inputsSummary: [
          { label: 'Amount', value: formatInr(v.amount) },
          { label: 'Tenure (months)', value: String(v.tenure) },
          { label: 'Rate (% p.a.)', value: formatPct(v.rate) }
        ],
        resultRows: [{ label: 'Total Gain', value: formatInr(res.totalGain) }],
        highlightLabel: 'Future Wealth',
        highlightValue: formatInr(res.futureWealth),
        shareText: `Future Wealth — Amount: ${formatInr(v.amount)}, Tenure: ${v.tenure} months, Rate: ${formatPct(v.rate)}, Future Wealth: ${formatInr(res.futureWealth)}`
      };
    }
  },
  retirement: {
    slug: 'retirement',
    title: 'Retirement Calculator',
    fields: RETIREMENT_FIELDS,
    validate: (v) =>
      allPositiveValid(RETIREMENT_FIELDS, v) &&
      v.currentAge < v.retirementAge &&
      v.retirementAge < v.lifeExpectancy,
    compute: (v) => {
      const res = calculateRetirement(
        v.monthlyIncome,
        v.currentAge,
        v.retirementAge,
        v.lifeExpectancy,
        v.inflation,
        v.preRoi,
        v.postRoi
      );
      return {
        inputsSummary: [
          { label: 'Monthly income', value: formatInr(v.monthlyIncome) },
          { label: 'Current age (years)', value: String(v.currentAge) },
          { label: 'Retirement age (years)', value: String(v.retirementAge) },
          { label: 'Life expectancy (years)', value: String(v.lifeExpectancy) },
          { label: 'Inflation (% p.a.)', value: formatPct(v.inflation) },
          { label: 'Pre ROI (% p.a.)', value: formatPct(v.preRoi) },
          { label: 'Post ROI (% p.a.)', value: formatPct(v.postRoi) }
        ],
        resultRows: [
          { label: 'Monthly Income at Retirement', value: formatInr(res.monthlyIncomeAtRetirement) },
          { label: 'Retirement Corpus', value: formatInr(res.retirementCorpus) }
        ],
        highlightLabel: 'Monthly SIP Required',
        highlightValue: formatInr(res.monthlySipRequired),
        shareText: `Retirement Calculator — Retirement Corpus: ${formatInr(res.retirementCorpus)}, Monthly SIP Required: ${formatInr(res.monthlySipRequired)}`
      };
    }
  },
  crorepati: {
    slug: 'crorepati',
    title: 'Crorepati Calculator',
    fields: CROREPATI_FIELDS,
    validate: (v) => allPositiveValid(CROREPATI_FIELDS, v),
    compute: (v) => {
      const res = calculateCrorepati(v.monthlyAmount, v.period, v.rate);
      return {
        inputsSummary: [
          { label: 'Monthly amount', value: formatInr(v.monthlyAmount) },
          { label: 'Period (months)', value: String(v.period) },
          { label: 'Rate (% p.a.)', value: formatPct(v.rate) }
        ],
        resultRows: [
          { label: 'Target Corpus', value: formatInr(res.targetCorpus) },
          { label: 'Total Investment', value: formatInr(res.totalInvested) },
          { label: 'Estimated Returns', value: formatInr(res.estimatedReturns) }
        ],
        highlightLabel: 'Projected Value',
        highlightValue: formatInr(res.projectedValue),
        shareText: `Crorepati Calculator — Monthly amount: ${formatInr(v.monthlyAmount)}, Period: ${v.period} months, Rate: ${formatPct(v.rate)}, Projected Value: ${formatInr(res.projectedValue)}`
      };
    }
  },
  'credit-card-emi': {
    slug: 'credit-card-emi',
    title: 'Credit Card EMI',
    fields: CC_EMI_FIELDS,
    validate: (v) => allPositiveValid(CC_EMI_FIELDS, v),
    compute: (v) => {
      const res = calculateEmi(v.amount, v.tenure, v.rate);
      return {
        inputsSummary: [
          { label: 'Amount', value: formatInr(v.amount) },
          { label: 'Tenure (months)', value: String(v.tenure) },
          { label: 'Rate (% p.a.)', value: formatPct(v.rate) }
        ],
        resultRows: [
          { label: 'Total Interest Payable', value: formatInr(res.totalInterest) },
          { label: 'Total Payment (Principal + Interest)', value: formatInr(res.totalPayment) }
        ],
        highlightLabel: 'Monthly EMI',
        highlightValue: formatInr(res.emi),
        shareText: `Credit Card EMI — Amount: ${formatInr(v.amount)}, Tenure: ${v.tenure} months, Rate: ${formatPct(v.rate)}, Monthly EMI: ${formatInr(res.emi)}`
      };
    }
  }
};

function calcStorageKey(slug: string): string {
  return `finmantri_calc_result_${slug}`;
}

export function saveStoredCalcInputs(slug: string, values: Record<string, number>): void {
  try {
    sessionStorage.setItem(calcStorageKey(slug), JSON.stringify(values));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

export function getStoredCalcInputs(slug: string): Record<string, number> | null {
  try {
    const raw = sessionStorage.getItem(calcStorageKey(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : null;
  } catch {
    return null;
  }
}

export function clearStoredCalcInputs(slug: string): void {
  try {
    sessionStorage.removeItem(calcStorageKey(slug));
  } catch {
    // Ignore storage errors.
  }
}
