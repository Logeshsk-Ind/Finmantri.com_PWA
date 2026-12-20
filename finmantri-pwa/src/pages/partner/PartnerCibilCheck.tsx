import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { mockCheckCibil } from '../../api/customer';
import { useI18n } from '../../i18n/I18nContext';
import emptyCibil from '../../assets/partner/empty-cibil.svg';

/** P13: CIBIL Check (Partner) (Figma 95:1636) */
export function PartnerCibilCheck() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [pan, setPan] = useState('');
  const [dob, setDob] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isValid =
    fullName.trim().length > 0 &&
    /^\d{10}$/.test(mobile) &&
    /\S+@\S+\.\S+/.test(email) &&
    /^[A-Z]{5}\d{4}[A-Z]$/.test(pan.toUpperCase()) &&
    dob.trim().length > 0 &&
    consent;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await mockCheckCibil({
        fullName: fullName.trim(),
        mobile,
        email: email.trim(),
        pan: pan.toUpperCase(),
        dob,
        consentAccepted: consent
      });
      navigate('/customer/cibil/result');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="CIBIL score check" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack">
          <div className="screen-stack screen-stack--sm">
            <div className="field-group">
              <label className="field-label-tight" htmlFor="pc-name">{t('Full name as per PAN')}</label>
              <input id="pc-name" className="input input--rounded" placeholder="Ravi Kumar" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="pc-mobile">{t('Mobile')}</label>
              <input
                id="pc-mobile"
                inputMode="numeric"
                maxLength={10}
                className="input input--rounded"
                placeholder="+91 98xxxx xxxx"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="pc-email">{t('Email')}</label>
              <input id="pc-email" type="email" className="input input--rounded" placeholder="ravi.k@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="pc-pan">{t('PAN number')}</label>
              <input
                id="pc-pan"
                maxLength={10}
                className="input input--rounded input--mono"
                placeholder="ABCDE1234F"
                value={pan}
                onChange={(e) => setPan(e.target.value.toUpperCase().slice(0, 10))}
              />
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="pc-dob">{t('Date of birth')}</label>
              <input id="pc-dob" type="date" className="input input--rounded" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>

            <label className="consent-row">
              <input type="checkbox" className="checkbox-input" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>
                {t('I agree that Finmantri and its partners can check my credit information for this request.')}
                <br />
                <DesignNote text="Legal review pending." kind="pending" />
              </span>
            </label>

            <button type="submit" className="btn-primary" disabled={!isValid || submitting}>
              {t('Check CIBIL score')}
            </button>
          </div>

          <section className="terms-section">
            <h2 className="section-title">{t('Recent checks')}</h2>
            <div className="empty-card">
              <img src={emptyCibil} alt="" className="icon-24" width={24} height={24} />
              <p className="screen-subheading">{t('No recent CIBIL checks yet.')}</p>
            </div>
          </section>
        </div>
      </form>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
