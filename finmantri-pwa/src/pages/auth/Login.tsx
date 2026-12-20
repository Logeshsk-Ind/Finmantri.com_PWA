import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { LanguageToggle } from '../../components/LanguageToggle';
import { DesignNote } from '../../components/DesignNote';
import { mockLoginWithPassword } from '../../api/auth';
import { useI18n } from '../../i18n/I18nContext';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import iconEyeOff from '../../assets/auth/icon-eye-off.svg';

/** A7: Log In (Returning User) (Figma 92:328) */
export function Login() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isValid = /^\d{10}$/.test(mobile) && password.trim().length > 0;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setError('');
    setSubmitting(true);
    try {
      // TODO: Mock store. Member 1's auth API must check mobile and password on the server. Shape to be confirmed by the contract from Member 1.
      const res = await mockLoginWithPassword({ mobile, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate(res.role === 'partner' ? '/partner/home' : '/customer/home');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="" showBack={false} right={<LanguageToggle />} />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack">
          <div className="screen-logo-wrap">
            <img src={finmantriLogo} alt="Finmantri.com" className="screen-logo" />
          </div>

          <div className="screen-stack screen-stack--xs">
            <h1 className="screen-heading">{t('Welcome back')}</h1>
            <p className="screen-subheading">{t('Log in with your registered mobile number and password.')}</p>
          </div>

          <div className="screen-stack screen-stack--sm">
            <div className="field-group">
              <label className="field-label-tight" htmlFor="login-mobile">{t('Mobile number')}</label>
              <div className="mobile-row">
                <span className="mobile-prefix">+91</span>
                <input
                  id="login-mobile"
                  className="input input--rounded"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  placeholder={t('98xxxx xxxx')}
                  value={mobile}
                  onChange={(e) => {
                    setError('');
                    setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                  }}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="login-password">{t('Password')}</label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input input--rounded input--with-icon"
                  placeholder={t('Enter your password')}
                  value={password}
                  onChange={(e) => {
                    setError('');
                    setPassword(e.target.value);
                  }}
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
            </div>

            {error ? (
              <p className="field-error" role="alert">
                {t(error)}
              </p>
            ) : null}

            <div>
              <Link to="/forgot-password" className="text-link-btn">
                {t('Forgot password?')}
              </Link>
            </div>
            <div>
              <DesignNote text="Test account, remove before release." kind="pending" />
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
          {t('Log in')}
        </button>
        <div className="footer-link-row">
          <span>{t('New to Finmantri?')}</span>
          <Link to="/">{t('Create account')}</Link>
        </div>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
