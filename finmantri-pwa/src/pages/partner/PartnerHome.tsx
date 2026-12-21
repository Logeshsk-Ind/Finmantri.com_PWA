import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, PARTNER_NAV } from '../../components/BottomNav';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useI18n } from '../../i18n/I18nContext';
import { fetchPartnerAvatar, fetchPartnerProfile, getPartnerProfileState } from '../../api/partner';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import avatarBlue from '../../assets/partner/avatar-blue.svg';
import shareWhite from '../../assets/partner/share-white.svg';
import mailWhite from '../../assets/partner/mail-white.svg';
import phoneWhite from '../../assets/partner/phone-white.svg';
import pinWhite from '../../assets/partner/pin-white.svg';
import prodLoan from '../../assets/partner/prod-loan.svg';
import prodInsurance from '../../assets/partner/prod-insurance.svg';
import prodCards from '../../assets/partner/prod-cards.svg';
import prodAccounts from '../../assets/partner/prod-accounts.svg';
import prodDemat from '../../assets/partner/prod-demat.svg';
import toolCard from '../../assets/partner/tool-card.svg';
import toolRefer from '../../assets/partner/tool-refer.svg';
import toolWebsite from '../../assets/partner/tool-website.svg';
import toolQr from '../../assets/partner/tool-qr.svg';

/** P1: Partner Home (Figma 92:625) */
export function PartnerHome() {
  const { t } = useI18n();
  const [profile, setProfile] = useState(getPartnerProfileState());
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    fetchPartnerProfile().then(async (loadedProfile) => {
      if (active) setProfile(loadedProfile);
      if (loadedProfile.avatarAvailable) {
        const url = await fetchPartnerAvatar();
        if (active) setAvatarUrl(url);
        else URL.revokeObjectURL(url);
      }
    }).catch(() => {
      if (active) setProfile(getPartnerProfileState());
    });
    return () => { active = false; };
  }, []);
  useEffect(() => () => {
    if (avatarUrl) URL.revokeObjectURL(avatarUrl);
  }, [avatarUrl]);

  async function handleShare() {
    const text = `${profile.basic.fullName || t('Partner')} — FinPartner (FIN000001)`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Finmantri Partner', text });
        return;
      } catch {
        // Ignore cancel.
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="" showBack={false} right={<LanguageToggle onBlue />} />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="hero-logo-box">
            <img src={finmantriLogo} alt="Finmantri.com" className="hero-logo-img" />
          </div>

          <article className="partner-profile-card">
            <div className="partner-profile-card__top">
              <div className="partner-profile-card__identity">
                <div className="partner-avatar-white">
                  <img
                    src={avatarUrl || avatarBlue}
                    alt=""
                    className="icon-28"
                    width={28}
                    height={28}
                    style={{ objectFit: 'cover', borderRadius: '50%' }}
                  />
                </div>
                <div>
                  <h1 className="choice-card__title" style={{ color: 'var(--color-white)', fontSize: 'var(--text-lg)' }}>
                    {profile.basic.fullName || t('Partner')}
                  </h1>
                  <p className="mono-meta mono-meta--on-blue" style={{ margin: 0 }}>FIN000001</p>
                </div>
              </div>
              <button type="button" className="icon-btn" aria-label="Share partner profile" onClick={() => void handleShare()}>
                <img src={shareWhite} alt="" className="icon-20" width={20} height={20} />
              </button>
            </div>

            <div className="partner-meta-list">
              <div className="partner-meta-row">
                <img src={mailWhite} alt="" className="icon-16" width={16} height={16} />
                <span>{profile.basic.email || t('Email not provided')}</span>
              </div>
              <div className="partner-meta-row">
                <img src={phoneWhite} alt="" className="icon-16" width={16} height={16} />
                <span>{profile.basic.mobile ? `+91 ${profile.basic.mobile}` : t('Mobile number not provided')}</span>
              </div>
              <div className="partner-meta-row">
                <img src={pinWhite} alt="" className="icon-16" width={16} height={16} />
                <span>
                  {[profile.address.city, profile.address.pincode].filter(Boolean).join(', ') || t('Address not provided')}
                </span>
              </div>
            </div>

            <p className="partner-tagline">{t('Deal in all type of financial products')}</p>
          </article>

          <section className="surface-card" style={{ padding: 'var(--space-3)', gap: 'var(--space-2)' }}>
            <div className="hero-greeting-row">
              <span className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }}>{t('Complete your profile (3 of 5)')}</span>
              <span className="proposed-pill-tint">{t('Proposed')}</span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" />
            </div>
          </section>

          <section className="screen-stack screen-stack--xs" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('Financial products')}</h2>
            <div className="tile-grid-3">
              <Link to="/partner/add-leads?tab=Loan" className="compact-tile">
                <img src={prodLoan} alt="" className="icon-24" width={24} height={24} />
                <span>{t('Loan')}</span>
              </Link>
              <Link to="/partner/add-leads?tab=Insurance" className="compact-tile">
                <img src={prodInsurance} alt="" className="icon-24" width={24} height={24} />
                <span>{t('Insurance')}</span>
              </Link>
              <Link to="/products/visa-card" className="compact-tile">
                <img src={prodCards} alt="" className="icon-24" width={24} height={24} />
                <span>{t('Cards')}</span>
              </Link>
              <Link to="/products/saving-accounts" className="compact-tile">
                <img src={prodAccounts} alt="" className="icon-24" width={24} height={24} />
                <span>{t('Accounts')}</span>
              </Link>
              <Link to="/products/demat-account" className="compact-tile">
                <img src={prodDemat} alt="" className="icon-24" width={24} height={24} />
                <span>{t('Demat Accounts')}</span>
              </Link>
            </div>
          </section>

          <section className="screen-stack screen-stack--xs" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('My tools')}</h2>
            <div className="tile-grid-4">
              <Link to="/partner/visiting-card" className="compact-tile compact-tile--tool">
                <img src={toolCard} alt="" className="icon-22" width={22} height={22} />
                <span>{t('Visiting card')}</span>
              </Link>
              <Link to="/partner/refer" className="compact-tile compact-tile--tool">
                <img src={toolRefer} alt="" className="icon-22" width={22} height={22} />
                <span>{t('Refer & earn')}</span>
              </Link>
              <Link to="/partner/website" className="compact-tile compact-tile--tool">
                <img src={toolWebsite} alt="" className="icon-22" width={22} height={22} />
                <span>{t('Website')}</span>
              </Link>
              <Link to="/partner/qr" className="compact-tile compact-tile--tool">
                <img src={toolQr} alt="" className="icon-22" width={22} height={22} />
                <span>{t('My QR code')}</span>
              </Link>
            </div>
          </section>
        </div>
      </div>

      <BottomNav items={PARTNER_NAV} />
    </PhoneFrame>
  );
}
