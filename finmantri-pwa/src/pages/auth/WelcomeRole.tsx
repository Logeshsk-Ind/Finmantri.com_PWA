import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { LanguageToggle } from '../../components/LanguageToggle';
import { setSavedRole, type UserRole } from '../../api/auth';
import { useI18n } from '../../i18n/I18nContext';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import iconCustomer from '../../assets/auth/icon-customer.svg';
import iconPartner from '../../assets/auth/icon-partner.svg';
import iconRadioOff from '../../assets/auth/icon-radio-off.svg';
import iconRadioOn from '../../assets/auth/icon-radio-on.svg';

/** A1: Welcome & Role Selection (Figma 92:107) */
export function WelcomeRole() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [role, setRole] = useState<UserRole | null>(null);

  function handleContinue() {
    if (!role) return;
    setSavedRole(role);
    navigate('/terms');
  }

  return (
    <PhoneFrame>
      <TopBar title="" showBack={false} right={<LanguageToggle />} />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="screen-logo-wrap">
            <img src={finmantriLogo} alt="Finmantri.com" className="screen-logo" />
          </div>

          <div className="screen-stack screen-stack--xs">
            <h1 className="screen-heading">{t('Choose your account type')}</h1>
            <p className="screen-subheading">
              {t('Select how you want to use Finmantri. You can only register one role per mobile number.')}
            </p>
          </div>

          <div className="screen-stack" role="radiogroup" aria-label={t('Account type')}>
            <button
              type="button"
              role="radio"
              aria-checked={role === 'customer'}
              className={`choice-card${role === 'customer' ? ' choice-card--selected' : ''}`}
              onClick={() => setRole('customer')}
            >
              <span className="choice-card__icon-box">
                <img src={iconCustomer} alt="" className="icon-24" width={24} height={24} />
              </span>
              <span className="choice-card__body">
                <span className="choice-card__row">
                  <span className="choice-card__title">{t('General Customer')}</span>
                  <img
                    src={role === 'customer' ? iconRadioOn : iconRadioOff}
                    alt=""
                    className="choice-card__radio"
                    width={22}
                    height={22}
                  />
                </span>
                <span className="choice-card__desc">
                  {t('Check CIBIL score, use financial calculators, request loans and insurance.')}
                </span>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={role === 'partner'}
              className={`choice-card${role === 'partner' ? ' choice-card--selected' : ''}`}
              onClick={() => setRole('partner')}
            >
              <span className="choice-card__icon-box">
                <img src={iconPartner} alt="" className="icon-24" width={24} height={24} />
              </span>
              <span className="choice-card__body">
                <span className="choice-card__row">
                  <span className="choice-card__title">{t('FinPartner')}</span>
                  <img
                    src={role === 'partner' ? iconRadioOn : iconRadioOff}
                    alt=""
                    className="choice-card__radio"
                    width={22}
                    height={22}
                  />
                </span>
                <span className="choice-card__desc">
                  {t('Submit leads, earn on approved products, check CIBIL, use calculators.')}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" disabled={!role} onClick={handleContinue}>
          {t('Continue')}
        </button>
        <div className="footer-link-row">
          <span>{t('Already have an account?')}</span>
          <Link to="/login">{t('Log in')}</Link>
        </div>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
