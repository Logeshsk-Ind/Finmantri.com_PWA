import { Link, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, CUSTOMER_NAV } from '../../components/BottomNav';
import { LanguageToggle } from '../../components/LanguageToggle';
import profAvatar from '../../assets/customer/prof-avatar.svg';
import profBasic from '../../assets/customer/prof-basic.svg';
import profVerified from '../../assets/customer/prof-verified.svg';
import profAddress from '../../assets/customer/prof-address.svg';
import profAlert from '../../assets/customer/prof-alert.svg';
import profInfo from '../../assets/customer/prof-info.svg';
import profLock from '../../assets/customer/prof-lock.svg';
import profHelp from '../../assets/customer/prof-help.svg';
import profTerms from '../../assets/customer/prof-terms.svg';
import profLogout from '../../assets/customer/prof-logout.svg';
import calcChevron from '../../assets/customer/calc-chevron.svg';

/** C12: Customer Profile (Figma 93:324) */
export function CustomerProfile() {
  const navigate = useNavigate();

  function handleLogout() {
    // TODO: call POST /auth/logout (Member 1 API) and clear session token.
    sessionStorage.clear();
    navigate('/login');
  }

  return (
    <PhoneFrame>
      <TopBar title="My profile" right={<LanguageToggle onBlue />} />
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
            Details you enter are checked by your Relationship Manager before they are marked verified.
          </p>

          <Link to="/partner/profile/basic" className="profile-accent-card">
            <span className="profile-accent-bar profile-accent-bar--ok" />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profBasic} alt="" className="icon-22" width={22} height={22} />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">Basic profile information</span>
                  <span className="status-chip status-chip--success">
                    <img src={profVerified} alt="" className="icon-14" width={14} height={14} />
                    Verified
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
                  <span className="choice-card__title">Communication address</span>
                  <span className="status-chip status-chip--action">
                    <img src={profAlert} alt="" className="icon-14" width={14} height={14} />
                    Action required
                  </span>
                  <span className="profile-hint-err">Add your pincode</span>
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </span>
          </Link>

          <div className="confirm-note">
            <img src={profInfo} alt="" className="icon-18" width={18} height={18} />
            <span>[CONFIRM: KYC and bank for customers. Do not design until confirmed.]</span>
          </div>

          <div className="settings-card">
            <Link to="/forgot-password" className="settings-row">
              <span className="settings-row__left">
                <img src={profLock} alt="" className="icon-20" width={20} height={20} />
                <span>Change password</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </Link>
            <Link to="/partner/help" className="settings-row">
              <span className="settings-row__left">
                <img src={profHelp} alt="" className="icon-20" width={20} height={20} />
                <span>Help and support</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </Link>
            <Link to="/terms" className="settings-row">
              <span className="settings-row__left">
                <img src={profTerms} alt="" className="icon-20" width={20} height={20} />
                <span>Terms and conditions</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </Link>
            <button type="button" className="settings-row settings-row--danger" onClick={handleLogout}>
              <span className="settings-row__left">
                <img src={profLogout} alt="" className="icon-20" width={20} height={20} />
                <span>Log out</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <BottomNav items={CUSTOMER_NAV} />
    </PhoneFrame>
  );
}
