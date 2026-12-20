import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { getSavedRole, mockCreatePassword } from '../../api/auth';
import { useI18n } from '../../i18n/I18nContext';
import iconEyeOff from '../../assets/auth/icon-eye-off.svg';

/** A6: Create Password (Figma 92:284) */
export function CreatePassword() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const meetsPolicy = password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
  const isValid = meetsPolicy && password === confirm;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await mockCreatePassword({ password });
      navigate(getSavedRole() === 'partner' ? '/partner/home' : '/customer/home');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Create password" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack">
          <div className="screen-stack screen-stack--xs">
            <h1 className="screen-heading">{t('Set your password')}</h1>
            <p className="screen-subheading">{t('Use this password for your future logins to Finmantri.')}</p>
          </div>

          <div className="screen-stack screen-stack--sm">
            <div className="field-group">
              <label className="field-label-tight" htmlFor="new-password">{t('New password')}</label>
              <div className="password-wrap">
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input input--rounded input--with-icon"
                  placeholder={t('Enter password')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? t('Hide password') : t('Show password')}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  <img src={iconEyeOff} alt="" className="icon-20" width={20} height={20} />
                </button>
              </div>
              <p className="field-helper">{t('Use at least 8 characters with a mix of letters and numbers.')}</p>
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="confirm-password">{t('Confirm password')}</label>
              <div className="password-wrap">
                <input
                  id="confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  className="input input--rounded input--with-icon"
                  placeholder={t('Re-enter password')}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showConfirm ? t('Hide confirm password') : t('Show confirm password')}
                  onClick={() => setShowConfirm((v) => !v)}
                >
                  <img src={iconEyeOff} alt="" className="icon-20" width={20} height={20} />
                </button>
              </div>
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
          {t('Save password')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
