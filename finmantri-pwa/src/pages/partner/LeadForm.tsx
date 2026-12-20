import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockSubmitPartnerLead } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';

type ProductLeadConfig = {
  title: string;
  leadTypes: string[];
  showAmount?: boolean;
};

const PRODUCT_LEAD_CONFIG: Record<string, ProductLeadConfig> = {
  'personal-loan': { title: 'Personal Loan', leadTypes: ['New Personal Loan'], showAmount: true },
  'car-loan': { title: 'Car Loan', leadTypes: [], showAmount: true },
  'home-loan': { title: 'Home Loan', leadTypes: [], showAmount: true },
  'business-loan': { title: 'Business Loan', leadTypes: [], showAmount: true },
  'education-loan': { title: 'Education Loan', leadTypes: [], showAmount: true },
  'gold-loan': { title: 'Gold Loan', leadTypes: [], showAmount: true },
  'saving-accounts': { title: 'Saving Accounts', leadTypes: ['[OPTIONS PENDING]'], showAmount: true },
  'visa-card': { title: 'Visa Card', leadTypes: ['[OPTIONS PENDING]'], showAmount: true },
  'demat-account': { title: 'Demat Account', leadTypes: [], showAmount: true },
  'health-insurance': {
    title: 'Health Insurance',
    leadTypes: ['Star Health Insurance', 'Care Health Insurance'],
    showAmount: true
  },
  'vehicle-insurance': {
    title: 'Vehicle Insurance',
    leadTypes: ['Motor Insurance Policy Bazaar'],
    showAmount: true
  },
  'home-insurance': {
    // No Home Insurance lead type options exist in Figma; do not invent any.
    title: 'Home Insurance',
    leadTypes: [],
    showAmount: true
  },
  'term-life-insurance': {
    // Exact Figma option from 93:267.
    title: 'Term Life Insurance',
    leadTypes: ['Term Life — Individual'],
    showAmount: false
  }
};

/** P3: Lead Form (Partner) (Figma 93:534) */
export function LeadForm() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productSlug = searchParams.get('product') ?? 'personal-loan';
  const config = PRODUCT_LEAD_CONFIG[productSlug] ?? PRODUCT_LEAD_CONFIG['personal-loan'];

  const [leadType, setLeadType] = useState(config.leadTypes[0] ?? '');
  const [amount, setAmount] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const amountValid = config.showAmount === false || Number(amount) > 0;
  const leadTypeValid = config.leadTypes.length === 0 || leadType.length > 0;
  const isValid =
    leadTypeValid &&
    amountValid &&
    customerName.trim().length > 0 &&
    /^\d{10}$/.test(mobile) &&
    /\S+@\S+\.\S+/.test(email) &&
    /^\d{6}$/.test(pincode);

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      const res = await mockSubmitPartnerLead({
        leadType,
        productTitle: config.title,
        amount: config.showAmount === false ? 0 : Number(amount),
        customerName: customerName.trim(),
        mobile,
        email: email.trim(),
        pincode
      });
      navigate('/partner/dashboard', { state: { submittedRef: res.ref } });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title={config.title} />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack screen-stack--sm">
          <div className="field-group">
            <label className="field-label-tight" htmlFor="p-lead-type">{t('Lead type')}</label>
            <select
              id="p-lead-type"
              className="input input--rounded"
              value={leadType}
              disabled={config.leadTypes.length === 0}
              onChange={(e) => setLeadType(e.target.value)}
            >
              {config.leadTypes.length === 0 ? (
                <option value="">[CONTENT PENDING]</option>
              ) : (
                config.leadTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))
              )}
            </select>
          </div>

          {config.showAmount !== false ? (
            <div className="field-group">
              <label className="field-label-tight" htmlFor="p-amount">{t('Amount (₹)')}</label>
              <input
                id="p-amount"
                type="number"
                inputMode="decimal"
                className="input input--rounded"
                placeholder="₹ 0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          ) : null}

          <div className="field-group">
            <label className="field-label-tight" htmlFor="p-name">{t('Customer full name')}</label>
            <input
              id="p-name"
              className="input input--rounded"
              placeholder="Ravi Kumar"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="p-mobile">{t('Mobile')}</label>
            <input
              id="p-mobile"
              inputMode="numeric"
              maxLength={10}
              className="input input--rounded"
              placeholder="+91 98xxxx xxxx"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="p-email">{t('Email')}</label>
            <input
              id="p-email"
              type="email"
              className="input input--rounded"
              placeholder="ravi.k@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="p-pincode">{t('Pincode')}</label>
            <input
              id="p-pincode"
              inputMode="numeric"
              maxLength={6}
              className="input input--rounded"
              placeholder="600001"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
          </div>
        </div>
      </form>

      <div className="screen-footer">
        <button type="button" className="btn-primary" disabled={!isValid || submitting} onClick={() => void handleSubmit()}>
          {t('Submit lead')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
