import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockSubmitTermLifeRequest } from '../../api/customer';
import { useI18n } from '../../i18n/I18nContext';

/** C9: Insurance Request (Term Life) (Figma 93:267) */
export function TermLifeRequest() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [leadType, setLeadType] = useState('[OPTIONS PENDING]');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isValid =
    fullName.trim().length > 0 &&
    /^\d{10}$/.test(mobile) &&
    /\S+@\S+\.\S+/.test(email) &&
    /^\d{6}$/.test(pincode) &&
    consent;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      const res = await mockSubmitTermLifeRequest({
        leadType,
        fullName: fullName.trim(),
        mobile,
        email: email.trim(),
        pincode,
        consentAccepted: consent
      });
      navigate('/customer/dashboard', { state: { submittedRef: res.ref } });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="INSURANCE" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack screen-stack--sm">
          <h2 className="screen-heading screen-heading--md">{t('Enter insurance details')}</h2>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-lead-type">{t('Lead type')}</label>
            <select
              id="ins-lead-type"
              className="input input--rounded"
              value={leadType}
              onChange={(e) => setLeadType(e.target.value)}
            >
              <option value="[OPTIONS PENDING]">[OPTIONS PENDING]</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-name">{t('Full name')}</label>
            <input
              id="ins-name"
              className="input input--rounded"
              placeholder="Ravi Kumar"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-mobile">{t('Mobile')}</label>
            <input
              id="ins-mobile"
              inputMode="numeric"
              maxLength={10}
              className="input input--rounded"
              placeholder="+91 98xxxx xxxx"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-email">{t('Email')}</label>
            <input
              id="ins-email"
              type="email"
              className="input input--rounded"
              placeholder="ravi.k@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-pincode">{t('Pincode')}</label>
            <input
              id="ins-pincode"
              inputMode="numeric"
              maxLength={6}
              className="input input--rounded"
              placeholder="600001"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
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
