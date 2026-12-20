import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockSubmitLoanRequest } from '../../api/customer';
import { useI18n } from '../../i18n/I18nContext';

const LOAN_TYPES = [
  { slug: 'personal-loan', label: 'Personal Loan' },
  { slug: 'car-loan', label: 'Car Loan' },
  { slug: 'home-loan', label: 'Home Loan' },
  { slug: 'business-loan', label: 'Business Loan' },
  { slug: 'education-loan', label: 'Education Loan' },
  { slug: 'gold-loan', label: 'Gold Loan' }
];

const PENDING_OPTION = '[OPTIONS PENDING]';

const PENDING_OPTION_PRODUCTS = new Set([
  'saving-accounts',
  'visa-card',
  'demat-account',
  'home-insurance'
]);

const PRODUCT_TITLE_OVERRIDES: Record<string, string> = {
  'saving-accounts': 'Saving Accounts',
  'visa-card': 'Visa Card',
  'demat-account': 'Demat Account',
  'health-insurance': 'Health Insurance',
  'vehicle-insurance': 'Vehicle Insurance',
  'home-insurance': 'Home Insurance'
};

/** C7: Loan Request Form (Figma 93:147) */
export function LoanRequest() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { product } = useParams();
  const isPendingProduct = Boolean(product && PENDING_OPTION_PRODUCTS.has(product));
  const options = isPendingProduct
    ? [PENDING_OPTION]
    : product === 'health-insurance'
      ? ['Star Health Insurance', 'Care Health Insurance']
      : product === 'vehicle-insurance'
        ? ['Motor Insurance Policy Bazaar']
        : LOAN_TYPES.map((t) => t.label);
  const initialType = isPendingProduct
    ? PENDING_OPTION
    : product === 'health-insurance' || product === 'vehicle-insurance'
      ? options[0]
      : LOAN_TYPES.find((t) => t.slug === product)?.label ?? 'Personal Loan';
  const pageTitle = (product && PRODUCT_TITLE_OVERRIDES[product]) ?? 'Loan request';

  const [loanType, setLoanType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [pincode, setPincode] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isValid =
    Number(amount) > 0 &&
    /^\d{6}$/.test(pincode) &&
    fullName.trim().length > 0 &&
    /^\d{10}$/.test(mobile) &&
    /\S+@\S+\.\S+/.test(email) &&
    consent;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      const res = await mockSubmitLoanRequest({
        loanType,
        amount: Number(amount),
        pincode,
        fullName: fullName.trim(),
        mobile,
        email: email.trim(),
        consentAccepted: consent
      });
      navigate('/customer/dashboard', { state: { submittedRef: res.ref } });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title={pageTitle} />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack screen-stack--sm">
          <div className="field-group">
            <label className="field-label-tight" htmlFor="loan-type">{t('Loan type')}</label>
            <select
              id="loan-type"
              className="input input--rounded"
              value={loanType}
              onChange={(e) => setLoanType(e.target.value)}
            >
              {options.map((label) => (
                <option key={label} value={label}>{label.startsWith('[') ? label : t(label)}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="loan-amount">{t('Amount (₹)')}</label>
            <input
              id="loan-amount"
              type="number"
              inputMode="decimal"
              className="input input--rounded"
              placeholder="₹ 0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="loan-pincode">{t('Pincode')}</label>
            <input
              id="loan-pincode"
              inputMode="numeric"
              maxLength={6}
              className="input input--rounded"
              placeholder="600001"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="loan-name">{t('Full name')}</label>
            <input
              id="loan-name"
              className="input input--rounded"
              placeholder="Ravi Kumar"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="loan-mobile">{t('Mobile')}</label>
            <input
              id="loan-mobile"
              inputMode="numeric"
              maxLength={10}
              className="input input--rounded"
              placeholder="+91 98xxxx xxxx"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="loan-email">{t('Email')}</label>
            <input
              id="loan-email"
              type="email"
              className="input input--rounded"
              placeholder="ravi.k@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <label className="consent-row">
            <input
              type="checkbox"
              className="checkbox-input"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            {/* Internal note: Legal review still required before launch (DECISIONS_LOG Q9). */}
            <span>{t('I agree that Finmantri and its partners can check my credit information for this request.')}</span>
          </label>
        </div>
      </form>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!isValid || submitting}
          onClick={() => void handleSubmit()}
        >
          {t('Submit request')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
