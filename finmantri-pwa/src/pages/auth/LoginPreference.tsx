import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import {
  getSavedRole,
  mockSaveLoginPreference,
  type LoginPreference as LoginPrefValue
} from '../../api/auth';
import { useI18n } from '../../i18n/I18nContext';
import iconOtp from '../../assets/auth/icon-otp.svg';
import iconLock from '../../assets/auth/icon-lock.svg';
import iconRadioOff from '../../assets/auth/icon-radio-off.svg';
import iconRadioOn from '../../assets/auth/icon-radio-on.svg';

/** A5: Login Preference (Figma 92:64) */
export function LoginPreference() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [preference, setPreference] = useState<LoginPrefValue>('password');
  const [submitting, setSubmitting] = useState(false);

  async function handleContinue() {
    if (submitting) return;
    setSubmitting(true);
    try {
      await mockSaveLoginPreference({ preference });
      if (preference === 'password') {
        navigate('/login/create-password');
      } else {
        navigate(getSavedRole() === 'partner' ? '/partner/home' : '/customer/home');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Login preference" />
      <div className="phone-body screen-surface">
        <div className="screen-stack screen-stack--lg">
          <div className="screen-stack screen-stack--xs">
            <h1 className="screen-heading">{t('How do you want to log in?')}</h1>
            <p className="screen-subheading">
              {t('OTP is used on your first login; password is used for every later login.')}
            </p>
          </div>

          <div className="screen-stack screen-stack--sm" role="radiogroup" aria-label={t('Login preference')}>
            <button
              type="button"
              role="radio"
              aria-checked={preference === 'otp'}
              className={`choice-card choice-card--center${preference === 'otp' ? ' choice-card--selected' : ''}`}
              onClick={() => setPreference('otp')}
            >
              <span className="choice-card__inline">
                <img src={iconOtp} alt="" className="icon-22" width={22} height={22} />
                <span className="choice-card__title">{t('Always log in with OTP')}</span>
              </span>
              <img
                src={preference === 'otp' ? iconRadioOn : iconRadioOff}
                alt=""
                className="choice-card__radio"
                width={22}
                height={22}
              />
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={preference === 'password'}
              className={`choice-card choice-card--center${preference === 'password' ? ' choice-card--selected' : ''}`}
              onClick={() => setPreference('password')}
            >
              <span className="choice-card__inline">
                <img src={iconLock} alt="" className="icon-22" width={22} height={22} />
                <span className="choice-card__title">{t('Log in with password')}</span>
              </span>
              <img
                src={preference === 'password' ? iconRadioOn : iconRadioOff}
                alt=""
                className="choice-card__radio"
                width={22}
                height={22}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" disabled={submitting} onClick={() => void handleContinue()}>
          {t('Continue')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
