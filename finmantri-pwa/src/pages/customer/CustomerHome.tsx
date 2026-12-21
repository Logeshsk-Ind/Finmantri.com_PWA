import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { BottomNav, CUSTOMER_NAV } from '../../components/BottomNav';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useI18n } from '../../i18n/I18nContext';
import { fetchCustomerProfile, formatInr, getCustomerProfileState, getCustomerWalletState } from '../../api/customer';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import iconCibil from '../../assets/customer/icon-cibil.svg';
import iconCalculators from '../../assets/customer/icon-calculators.svg';
import iconLoans from '../../assets/customer/icon-loans.svg';
import iconInsurance from '../../assets/customer/icon-insurance.svg';
import iconRefer from '../../assets/customer/icon-refer.svg';
import iconSaving from '../../assets/customer/icon-saving.svg';
import iconChevron from '../../assets/customer/icon-chevron.svg';
import iconEmptyRequests from '../../assets/customer/icon-empty-requests.svg';

/** Format the current device date as "[Weekday], [day] [Mon] [year]". */
function formatDeviceDate(): string {
  const now = new Date();
  const weekday = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const day = now.getDate();
  const month = now.toLocaleDateString('en-GB', { month: 'short' });
  const year = now.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

/** C1: Customer Home (Proposed) (Figma 92:158) */
export function CustomerHome() {
  const { t } = useI18n();
  const todayLabel = formatDeviceDate();
  const wallet = getCustomerWalletState();
  const [customerName, setCustomerName] = useState(getCustomerProfileState().basic.fullName);
  useEffect(() => {
    let active = true;
    fetchCustomerProfile().then((profile) => {
      if (active) setCustomerName(profile.basic.fullName);
    }).catch(() => {
      if (active) setCustomerName(getCustomerProfileState().basic.fullName);
    });
    return () => { active = false; };
  }, []);
  const firstName = customerName.trim().split(/\s+/)[0];
  return (
    <PhoneFrame>
      <header className="header-gradient hero-header-extra">
        <div className="hero-top-row hero-top-row--pad">
          <div className="hero-logo-box">
            <img src={finmantriLogo} alt="Finmantri.com" className="hero-logo-img" />
          </div>
          <LanguageToggle onBlue />
        </div>
        <div className="screen-stack screen-stack--xs">
          <div className="hero-greeting-row">
            <h1 className="hero-greeting">
              {firstName ? t('Hello, {name}').replace('{name}', firstName) : t('Hello')}
            </h1>
          </div>
          <p className="hero-date">{todayLabel}</p>
        </div>
      </header>

      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <article className="surface-card" style={{ padding: 'var(--space-3)', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
              <span className="choice-card__title">{t('wallet.balance')}</span>
              <span className="choice-card__title">{formatInr(wallet.balance)}</span>
            </div>
            <Link to="/customer/wallet" className="btn-link-primary">
              {t('wallet.view')}
            </Link>
          </article>

          <article className="surface-card">
            <div className="cibil-card__header">
              <div className="screen-stack screen-stack--xs">
                <h2 className="choice-card__title">{t('Check your CIBIL score')}</h2>
                <p className="cibil-card__subtitle">{t('Quick PAN-based credit health check')}</p>
              </div>
              <div className="icon-tile">
                <img src={iconCibil} alt="" className="icon-22" width={22} height={22} />
              </div>
            </div>
            <Link to="/customer/cibil" className="btn-link-primary">
              {t('Check CIBIL score')}
            </Link>
          </article>

          <section className="screen-stack screen-stack--xs">
            <h2 className="section-title">{t('Quick actions')}</h2>
            <div className="quick-grid">
              <Link to="/customer/calculators" className="quick-tile">
                <span className="icon-tile">
                  <img src={iconCalculators} alt="" className="icon-22" width={22} height={22} />
                </span>
                <div>
                  <h3 className="quick-tile__title">{t('Calculators')}</h3>
                  <p className="quick-tile__sub">{t('12 financial tools')}</p>
                </div>
              </Link>

              <Link to="/customer/loans" className="quick-tile">
                <span className="icon-tile">
                  <img src={iconLoans} alt="" className="icon-22" width={22} height={22} />
                </span>
                <div>
                  <h3 className="quick-tile__title">{t('Loans')}</h3>
                  <p className="quick-tile__sub">{t('Personal, Home, Car')}</p>
                </div>
              </Link>

              <Link to="/customer/insurance" className="quick-tile">
                <span className="icon-tile">
                  <img src={iconInsurance} alt="" className="icon-22" width={22} height={22} />
                </span>
                <div>
                  <h3 className="quick-tile__title">{t('Insurance')}</h3>
                  <p className="quick-tile__sub">{t('Health, Vehicle, Term')}</p>
                </div>
              </Link>

              <Link to="/customer/refer" className="quick-tile">
                <span className="icon-tile icon-tile--success">
                  <img src={iconRefer} alt="" className="icon-22" width={22} height={22} />
                </span>
                <div>
                  <h3 className="quick-tile__title">{t('Refer and Earn')}</h3>
                  <p className="quick-tile__sub quick-tile__sub--success">{t('Get ₹50 cash')}</p>
                </div>
              </Link>
            </div>
          </section>

          <section className="screen-stack screen-stack--xs">
            <h2 className="section-title">{t('Saving account')}</h2>
            <Link to="/products/saving-accounts" className="list-card">
              <span className="icon-tile">
                <img src={iconSaving} alt="" className="icon-22" width={22} height={22} />
              </span>
              <span className="list-card__body">
                <span className="quick-tile__title">{t('Open a saving account')}</span>
                <span className="quick-tile__sub">{t('Zero-balance and digital accounts')}</span>
              </span>
              <img src={iconChevron} alt="" className="icon-20" width={20} height={20} />
            </Link>
          </section>

          <section className="screen-stack screen-stack--xs">
            <h2 className="section-title">{t('Your requests')}</h2>
            <div className="empty-card">
              <div className="icon-tile icon-tile--round">
                <img src={iconEmptyRequests} alt="" className="icon-22" width={22} height={22} />
              </div>
              <p className="screen-subheading">
                {t('No requests yet. Apply for a loan or insurance to start.')}
              </p>
            </div>
          </section>
        </div>
      </div>

      <BottomNav items={CUSTOMER_NAV} />
    </PhoneFrame>
  );
}
