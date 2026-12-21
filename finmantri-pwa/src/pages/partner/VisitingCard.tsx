import { useEffect, useState } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { fetchPartnerAvatar, fetchPartnerProfile, getPartnerProfileState } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import vcAvatar from '../../assets/partner/vc-avatar.svg';
import vcPhone from '../../assets/partner/vc-phone.svg';
import vcMail from '../../assets/partner/vc-mail.svg';
import vcPin from '../../assets/partner/vc-pin.svg';
import downloadBlue from '../../assets/partner/download-blue.svg';
import shareWhite from '../../assets/partner/share-white.svg';

/** P8: Visiting Card (Figma 95:1578) */
export function VisitingCard() {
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
    const text = `${profile.basic.fullName || t('Partner')} — Certified FinPartner (FIN000001) • ${profile.basic.mobile ? `+91 ${profile.basic.mobile}` : t('Mobile number not provided')}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Finmantri Visiting card', text });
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
      <TopBar title="Visiting card" />
      <div className="phone-body screen-surface" style={{ display: 'flex', alignItems: 'center' }}>
        <article className="partner-profile-card partner-profile-card--vc" style={{ width: '100%' }}>
          <div className="vc-header-divider">
            <div className="hero-logo-box">
              <img src={finmantriLogo} alt="Finmantri.com" className="hero-logo-img" />
            </div>
            <span className="mono-meta mono-meta--on-blue">FIN000001</span>
          </div>

          <div className="partner-profile-card__identity">
            <div className="partner-avatar-white partner-avatar-white--lg">
              <img
                src={avatarUrl || vcAvatar}
                alt=""
                className="icon-32"
                width={32}
                height={32}
                style={{ objectFit: 'cover', borderRadius: '50%' }}
              />
            </div>
            <div>
              <h2 className="hero-greeting" style={{ fontSize: 'var(--text-xl)' }}>
                {profile.basic.fullName || t('Partner')}
              </h2>
              <p className="hero-date">{t('Certified FinPartner')}</p>
            </div>
          </div>

          <div className="partner-meta-list" style={{ gap: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
            <div className="partner-meta-row">
              <img src={vcPhone} alt="" className="icon-18" width={18} height={18} />
              <span>{profile.basic.mobile ? `+91 ${profile.basic.mobile}` : t('Mobile number not provided')}</span>
            </div>
            <div className="partner-meta-row">
              <img src={vcMail} alt="" className="icon-18" width={18} height={18} />
              <span>{profile.basic.email || t('Email not provided')}</span>
            </div>
            <div className="partner-meta-row">
              <img src={vcPin} alt="" className="icon-18" width={18} height={18} />
              <span>{profile.address.city || t('Address not provided')}</span>
            </div>
          </div>

          <div className="vc-footer-divider">
            <p className="partner-tagline">{t('Deal in all type of financial products')}</p>
          </div>
        </article>
      </div>

      <div className="screen-footer">
        <div className="btn-row">
          <button type="button" className="btn-outline-sm" onClick={() => window.print()}>
            <img src={downloadBlue} alt="" className="icon-20" width={20} height={20} />
            <span>{t('Save to phone')}</span>
          </button>
          <button type="button" className="btn-primary-sm" onClick={() => void handleShare()}>
            <img src={shareWhite} alt="" className="icon-20" width={20} height={20} />
            <span>{t('Share card')}</span>
          </button>
        </div>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
