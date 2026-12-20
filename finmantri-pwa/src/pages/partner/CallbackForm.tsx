import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockRequestCallback } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import iconSearch from '../../assets/customer/icon-search.svg';

/** P4: Partner Callback Form (Figma 93:872) */
export function CallbackForm() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [category, setCategory] = useState('Loan');
  const [productType, setProductType] = useState('Personal Loan');
  const [subProductType, setSubProductType] = useState('Salaried');
  const [loanAmount, setLoanAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isValid =
    fullName.trim().length > 0 &&
    /^\d{10}$/.test(contactNumber) &&
    /\S+@\S+\.\S+/.test(email) &&
    /^\d{6}$/.test(pincode) &&
    Number(loanAmount) > 0;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await mockRequestCallback({
        fullName: fullName.trim(),
        contactNumber,
        email: email.trim(),
        pincode,
        category,
        productType,
        subProductType,
        loanAmount: Number(loanAmount)
      });
      navigate('/partner/home');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Microsite preview" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack screen-stack--sm">
          <h2 className="screen-heading screen-heading--md">{t('Get a call back from me')}</h2>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-name">{t('Full name')}</label>
            <input id="cb-name" className="input input--rounded" placeholder="Ravi Kumar" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-phone">{t('Contact number')}</label>
            <input
              id="cb-phone"
              inputMode="numeric"
              maxLength={10}
              className="input input--rounded"
              placeholder="+91 98xxxx xxxx"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-email">{t('Email')}</label>
            <input id="cb-email" type="email" className="input input--rounded" placeholder="ravi.k@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-pin">{t('Pincode')}</label>
            <div className="search-wrap">
              <img src={iconSearch} alt="" className="search-icon" width={20} height={20} />
              <input
                id="cb-pin"
                inputMode="numeric"
                maxLength={6}
                className="input input--rounded"
                style={{ paddingLeft: 40 }}
                placeholder={t('Search pincode')}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-cat">{t('Category')}</label>
            <select id="cb-cat" className="input input--rounded" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Loan">{t('Loan')}</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-prod">{t('Product type')}</label>
            <select id="cb-prod" className="input input--rounded" value={productType} onChange={(e) => setProductType(e.target.value)}>
              <option value="Personal Loan">{t('Personal Loan')}</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-sub">{t('Sub-product type')}</label>
            <select id="cb-sub" className="input input--rounded" value={subProductType} onChange={(e) => setSubProductType(e.target.value)}>
              <option value="Salaried">{t('Salaried')}</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cb-amt">{t('Loan amount')}</label>
            <input
              id="cb-amt"
              type="number"
              inputMode="decimal"
              className="input input--rounded"
              placeholder="₹ 0.00"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
            />
          </div>
        </div>
      </form>

      <div className="screen-footer">
        <button type="button" className="btn-primary" disabled={!isValid || submitting} onClick={() => void handleSubmit()}>
          {t('Request callback')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
