import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { BottomNav, PARTNER_NAV } from '../../components/BottomNav';
import { mockLogout } from '../../api/auth';
import { fetchPartnerProfile, getPartnerProfileState } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import menuAvatar from '../../assets/partner/menu-avatar.svg';
import menuChecklist from '../../assets/partner/menu-checklist.svg';
import menuChevron from '../../assets/partner/menu-chevron.svg';
import menuLeadRules from '../../assets/partner/menu-lead-rules.svg';
import menuPayoutRules from '../../assets/partner/menu-payout-rules.svg';
import menuCibil from '../../assets/partner/menu-cibil.svg';
import menuProfile from '../../assets/partner/menu-profile.svg';
import menuWallet from '../../assets/partner/menu-wallet.svg';
import menuAbout from '../../assets/partner/menu-about.svg';
import menuHelp from '../../assets/partner/menu-help.svg';
import menuLogout from '../../assets/partner/menu-logout.svg';

const MENU_ITEMS = [
  { label: 'Checklist', to: '/partner/checklist', icon: menuChecklist },
  { label: 'Lead rules', to: '/partner/rules?tab=lead', icon: menuLeadRules },
  { label: 'Payout rules', to: '/partner/rules?tab=payout', icon: menuPayoutRules },
  { label: 'CIBIL', to: '/partner/cibil', icon: menuCibil },
  { label: 'My profile', to: '/partner/profile', icon: menuProfile },
  { label: 'Wallet', to: '/partner/wallet', icon: menuWallet },
  { label: 'About us', to: '/partner/about', icon: menuAbout },
  { label: 'Help and support', to: '/partner/help', icon: menuHelp }
];

/** P20: Partner Menu (Figma 95:1981) */
export function PartnerMenu() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(getPartnerProfileState());

  useEffect(() => {
    let active = true;
    fetchPartnerProfile().then((loadedProfile) => {
      if (active) setProfile(loadedProfile);
    }).catch(() => {
      if (active) setProfile(getPartnerProfileState());
    });
    return () => { active = false; };
  }, []);

  async function handleLogout() {
    // TODO: call the logout API (Member 1).
    await mockLogout();
    navigate('/');
  }

  return (
    <PhoneFrame>
      <div className="menu-profile-banner">
        <div className="menu-avatar-white">
          <img src={menuAvatar} alt="" className="icon-24" width={24} height={24} />
        </div>
        <div>
          <h1 className="choice-card__title" style={{ color: 'var(--color-white)', fontSize: 'var(--text-lg)' }}>
            {profile.basic.fullName || t('Partner')}
          </h1>
          <p className="mono-meta mono-meta--on-blue" style={{ margin: 0 }}>FIN000001</p>
        </div>
      </div>

      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <nav className="settings-card" aria-label={t('Partner menu')}>
            {MENU_ITEMS.map((item) => (
              <Link key={item.label} to={item.to} className="settings-row">
                <span className="settings-row__left">
                  <img src={item.icon} alt="" className="icon-20" width={20} height={20} />
                  <span>{t(item.label)}</span>
                </span>
                <img src={menuChevron} alt="" className="icon-20" width={20} height={20} />
              </Link>
            ))}

            <button type="button" className="settings-row settings-row--danger" onClick={handleLogout}>
              <span className="settings-row__left">
                <img src={menuLogout} alt="" className="icon-20" width={20} height={20} />
                <span>{t('Logout')}</span>
              </span>
            </button>
          </nav>
        </div>
      </div>

      <BottomNav items={PARTNER_NAV} />
    </PhoneFrame>
  );
}
