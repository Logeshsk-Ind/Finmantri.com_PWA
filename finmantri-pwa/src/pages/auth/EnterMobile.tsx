import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { getSavedRole, mockSendOtp } from '../../api/auth';
import { useI18n } from '../../i18n/I18nContext';

/** A3: Enter Mobile Number (Figma 92:2) */
export function EnterMobile() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [mobile, setMobile] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isValid = /^\d{10}$/.test(mobile);

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      const res = await mockSendOtp({ mobile, role: getSavedRole() });
      navigate('/login/otp', { state: { mobile, maskedMobile: res.maskedMobile } });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Verify mobile" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack screen-stack--lg">
          <div className="screen-stack screen-stack--xs">
            <h1 className="screen-heading">{t('Enter your mobile number')}</h1>
            <p className="screen-subheading">{t('We will send a 4-digit verification code via SMS.')}</p>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="mobile-number">{t('Mobile number')}</label>
            <div className="mobile-row">
              <span className="mobile-prefix">+91</span>
              <input
                id="mobile-number"
                className="input input--rounded"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder={t('98xxxx xxxx')}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </div>
          </div>
        </div>
      </form>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!isValid || submitting}
          onClick={() => void handleSubmit()}
        >
          {t('Send OTP')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
