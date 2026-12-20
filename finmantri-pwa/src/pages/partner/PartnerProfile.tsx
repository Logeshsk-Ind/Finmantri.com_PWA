import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useI18n } from '../../i18n/I18nContext';
import profAvatar from '../../assets/customer/prof-avatar.svg';
import profBasic from '../../assets/customer/prof-basic.svg';
import profPending from '../../assets/partner/prof-pending.svg';
import profAddress from '../../assets/customer/prof-address.svg';
import profAlert from '../../assets/customer/prof-alert.svg';
import profKyc from '../../assets/partner/prof-kyc.svg';
import profBank from '../../assets/partner/prof-bank.svg';
import profStore from '../../assets/partner/prof-store.svg';
import calcChevron from '../../assets/customer/calc-chevron.svg';

/** P14: My Profile (Partner) (Figma 95:1703) */
export function PartnerProfile() {
  const { t } = useI18n();
  return (
    <PhoneFrame>
      <TopBar title="My profile" variant="menu" right={<LanguageToggle onBlue />} />
      <div className="header-gradient hero-header-extra">
        <div className="profile-hero">
          <div className="profile-avatar">
            <img src={profAvatar} alt="" className="icon-44" width={44} height={44} />
          </div>
          <h2 className="choice-card__title" style={{ color: 'var(--color-white)' }}>Ravi Kumar</h2>
          <p className="hero-date">FIN000001 • +91 98xxxx xxxx</p>
        </div>
      </div>

      <div className="phone-body screen-surface">
        <div className="screen-stack screen-stack--sm">
          <p className="proposal-note">
            {t('Details you enter are checked by your Relationship Manager before they are marked verified.')}
          </p>

          <Link to="/partner/profile/basic" className="profile-accent-card">
            <span className="profile-accent-bar profile-accent-bar--warn" />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profBasic} alt="" className="icon-22" width={22} height={22} />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('Basic profile information')}</span>
                  <span className="status-chip status-chip--progress">
                    <img src={profPending} alt="" className="icon-14" width={14} height={14} />
                    {t('Pending verification')}
                  </span>
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </span>
          </Link>

          <Link to="/partner/profile/address" className="profile-accent-card">
            <span className="profile-accent-bar profile-accent-bar--err" />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profAddress} alt="" className="icon-22" width={22} height={22} />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('Communication address')}</span>
                  <span className="status-chip status-chip--action">
                    <img src={profAlert} alt="" className="icon-14" width={14} height={14} />
                    {t('Action required')}
                  </span>
                  <span className="profile-hint-err">{t('Add your pincode')}</span>
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </span>
          </Link>

          <Link to="/partner/profile/kyc" className="profile-accent-card">
            <span className="profile-accent-bar profile-accent-bar--muted" />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profKyc} alt="" className="icon-22" width={22} height={22} />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('KYC details')}</span>
                  <span className="status-chip status-chip--muted">{t('Not entered')}</span>
                  <span className="quick-tile__sub">{t('Needed before first payout')}</span>
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </span>
          </Link>

          <Link to="/partner/profile/bank" className="profile-accent-card">
            <span className="profile-accent-bar profile-accent-bar--muted" />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profBank} alt="" className="icon-22" width={22} height={22} />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('Bank details')}</span>
                  <span className="status-chip status-chip--muted">{t('Not entered')}</span>
                  <span className="quick-tile__sub">{t('Needed before first payout')}</span>
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </span>
          </Link>

          <Link to="/partner/profile/store" className="list-card">
            <img src={profStore} alt="" className="icon-22" width={22} height={22} />
            <span className="list-card__body">
              <span className="choice-card__title">{t('Update store details')}</span>
            </span>
            <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
          </Link>
        </div>
      </div>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
