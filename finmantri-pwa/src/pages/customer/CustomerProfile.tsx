import { Link, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, CUSTOMER_NAV } from '../../components/BottomNav';
import { LanguageToggle } from '../../components/LanguageToggle';
import { DesignNote } from '../../components/DesignNote';
import { mockLogout } from '../../api/auth';
import { getCustomerProfileState, type ProfileSectionStatus } from '../../api/customer';
import { useI18n } from '../../i18n/I18nContext';
import profAvatar from '../../assets/customer/prof-avatar.svg';
import profBasic from '../../assets/customer/prof-basic.svg';
import profVerified from '../../assets/customer/prof-verified.svg';
import profPending from '../../assets/partner/prof-pending.svg';
import profAddress from '../../assets/customer/prof-address.svg';
import profAlert from '../../assets/customer/prof-alert.svg';
import profLock from '../../assets/customer/prof-lock.svg';
import profHelp from '../../assets/customer/prof-help.svg';
import menuWallet from '../../assets/partner/menu-wallet.svg';
import profTerms from '../../assets/customer/prof-terms.svg';
import profLogout from '../../assets/customer/prof-logout.svg';
import calcChevron from '../../assets/customer/calc-chevron.svg';

function statusMeta(status: ProfileSectionStatus) {
  if (status === 'VERIFIED') {
    return {
      barClass: 'profile-accent-bar profile-accent-bar--ok',
      chipClass: 'status-chip status-chip--success',
      icon: profVerified,
      label: 'Verified'
    };
  }
  if (status === 'PENDING VERIFICATION') {
    return {
      barClass: 'profile-accent-bar profile-accent-bar--warn',
      chipClass: 'status-chip status-chip--progress',
      icon: profPending,
      label: 'Pending verification'
    };
  }
  return {
    barClass: 'profile-accent-bar profile-accent-bar--err',
    chipClass: 'status-chip status-chip--action',
    icon: profAlert,
    label: 'Action required'
  };
}

/** C12: Customer Profile (Figma 93:324) */
export function CustomerProfile() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { basic, address } = getCustomerProfileState();

  const basicMeta = statusMeta(basic.status);
  const addressMeta = statusMeta(address.status);

  const basicAriaLabel = [t('Basic profile information'), t(basicMeta.label), basic.reason ? t(basic.reason) : '']
    .filter(Boolean)
    .join(', ');
  const addressAriaLabel = [t('Communication address'), t(addressMeta.label), address.reason ? t(address.reason) : '']
    .filter(Boolean)
    .join(', ');

  async function handleLogout() {
    // TODO: call the logout API (Member 1).
    await mockLogout();
    navigate('/login');
  }

  return (
    <PhoneFrame>
      <TopBar title="My profile" variant="menu" right={<LanguageToggle onBlue />} />
      <div className="header-gradient hero-header-extra">
        <div className="profile-hero">
          <div className="profile-avatar">
            <img src={profAvatar} alt="" className="icon-44" width={44} height={44} />
          </div>
          <h2 className="choice-card__title" style={{ color: 'var(--color-white)' }}>
            {basic.fullName}
          </h2>
          <p className="hero-date">FIN000001 • +91 98xxxx xxxx</p>
        </div>
      </div>

      <div className="phone-body screen-surface">
        <div className="screen-stack screen-stack--sm">
          <p className="proposal-note">
            {t('Details you enter are checked by your Relationship Manager before they are marked verified.')}
          </p>

          <button
            type="button"
            className="profile-accent-card profile-accent-btn"
            aria-label={basicAriaLabel}
            onClick={() => navigate('/customer/profile/basic')}
          >
            <span className={basicMeta.barClass} aria-hidden="true" />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profBasic} alt="" className="icon-22" width={22} height={22} aria-hidden="true" />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('Basic profile information')}</span>
                  <span className={basicMeta.chipClass}>
                    <img src={basicMeta.icon} alt="" className="icon-14" width={14} height={14} aria-hidden="true" />
                    {t(basicMeta.label)}
                  </span>
                  {basic.reason ? (
                    <span className={basic.status === 'ACTION REQUIRED' ? 'profile-hint-err' : 'quick-tile__sub'}>
                      {t(basic.reason)}
                    </span>
                  ) : null}
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            className="profile-accent-card profile-accent-btn"
            aria-label={addressAriaLabel}
            onClick={() => navigate('/customer/profile/address')}
          >
            <span className={addressMeta.barClass} aria-hidden="true" />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profAddress} alt="" className="icon-22" width={22} height={22} aria-hidden="true" />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('Communication address')}</span>
                  <span className={addressMeta.chipClass}>
                    <img src={addressMeta.icon} alt="" className="icon-14" width={14} height={14} aria-hidden="true" />
                    {t(addressMeta.label)}
                  </span>
                  {address.reason ? (
                    <span className={address.status === 'ACTION REQUIRED' ? 'profile-hint-err' : 'quick-tile__sub'}>
                      {t(address.reason)}
                    </span>
                  ) : null}
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
            </span>
          </button>

          <DesignNote
            text="[CONFIRM: KYC and bank for customers. Do not design until confirmed.]"
            kind="confirm"
          />

          <div className="settings-card">
            <Link to="/customer/wallet" className="settings-row">
              <span className="settings-row__left">
                <img src={menuWallet} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
                <span>{t('wallet.rowLabel')}</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
            </Link>
            <Link to="/customer/profile/change-password" className="settings-row">
              <span className="settings-row__left">
                <img src={profLock} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
                <span>{t('Change password')}</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
            </Link>
            <Link to="/customer/help" className="settings-row">
              <span className="settings-row__left">
                <img src={profHelp} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
                <span>{t('Help and support')}</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
            </Link>
            <Link to="/terms" className="settings-row">
              <span className="settings-row__left">
                <img src={profTerms} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
                <span>{t('Terms and conditions')}</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
            </Link>
            <button type="button" className="settings-row settings-row--danger" onClick={handleLogout}>
              <span className="settings-row__left">
                <img src={profLogout} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
                <span>{t('Log out')}</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <BottomNav items={CUSTOMER_NAV} />
    </PhoneFrame>
  );
}
