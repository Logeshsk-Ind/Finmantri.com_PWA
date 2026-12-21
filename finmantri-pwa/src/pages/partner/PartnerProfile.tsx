import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { LanguageToggle } from '../../components/LanguageToggle';
import {
  fetchPartnerAvatar,
  fetchPartnerProfile,
  getPartnerProfileState,
  type PartnerProfileState,
  type PartnerProfileStatus,
  uploadPartnerAvatar
} from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import profAvatar from '../../assets/customer/prof-avatar.svg';
import profBasic from '../../assets/customer/prof-basic.svg';
import profPending from '../../assets/partner/prof-pending.svg';
import profVerified from '../../assets/customer/prof-verified.svg';
import profAddress from '../../assets/customer/prof-address.svg';
import profAlert from '../../assets/customer/prof-alert.svg';
import profKyc from '../../assets/partner/prof-kyc.svg';
import profBank from '../../assets/partner/prof-bank.svg';
import profStore from '../../assets/partner/prof-store.svg';
import calcChevron from '../../assets/customer/calc-chevron.svg';

function statusMeta(status: PartnerProfileStatus) {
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

/** P14: My Profile (Partner) (Figma 95:1703) */
export function PartnerProfile() {
  const { t } = useI18n();
  const [profile, setProfile] = useState<PartnerProfileState>(getPartnerProfileState());
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const { basic, address } = profile;
  const basicMeta = statusMeta(basic.status);
  const addressMeta = statusMeta(address.status);

  useEffect(() => {
    let active = true;
    fetchPartnerProfile().then(async (loadedProfile) => {
      if (!active) return;
      setProfile(loadedProfile);
      if (loadedProfile.avatarAvailable) {
        const url = await fetchPartnerAvatar();
        if (active) setAvatarUrl(url);
        else URL.revokeObjectURL(url);
      }
    }).catch((error: unknown) => {
      if (active) setProfileMessage(error instanceof Error ? error.message : 'Unable to load your profile.');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => () => {
    if (avatarUrl) URL.revokeObjectURL(avatarUrl);
  }, [avatarUrl]);

  async function handleAvatarChange(file?: File) {
    if (!file) return;
    setUploading(true);
    setProfileMessage(null);
    try {
      await uploadPartnerAvatar(file);
      const url = await fetchPartnerAvatar();
      setAvatarUrl(url);
      setProfile(await fetchPartnerProfile());
      setProfileMessage('Profile photo saved.');
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : 'Unable to save profile photo.');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="My profile" variant="menu" right={<LanguageToggle onBlue />} />
      <div className="header-gradient hero-header-extra">
        <div className="profile-hero">
          <button
            type="button"
            className="profile-avatar"
            aria-label={t('Change profile photo')}
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
          >
            <img
              src={avatarUrl || profAvatar}
              alt=""
              className="icon-44"
              width={44}
              height={44}
              style={avatarUrl ? { width: 72, height: 72, objectFit: 'cover', borderRadius: '50%' } : undefined}
            />
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png"
            aria-label={t('Choose profile photo')}
            style={{ display: 'none' }}
            onChange={(event) => void handleAvatarChange(event.target.files?.[0])}
          />
          <h2 className="choice-card__title" style={{ color: 'var(--color-white)' }}>
            {basic.fullName || t('Partner')}
          </h2>
          <p className="hero-date">{basic.mobile ? `+91 ${basic.mobile}` : t('Complete your profile')}</p>
          {basic.email ? <p className="hero-date">{basic.email}</p> : null}
          <p className="hero-date">{t('Profile photo only. Do not upload Aadhaar, PAN, bank, or other ID documents.')}</p>
        </div>
      </div>

      <div className="phone-body screen-surface">
        <div className="screen-stack screen-stack--sm">
          {profileMessage ? (
            <div className="profile-status-banner" role="status">{t(profileMessage)}</div>
          ) : null}
          <button type="button" className="btn-link-primary" onClick={() => fileInput.current?.click()} disabled={uploading}>
            {t(uploading ? 'Saving profile photo…' : 'Change profile photo')}
          </button>
          <p className="proposal-note">
            {t('Details you enter are checked by your Relationship Manager before they are marked verified.')}
          </p>

          <Link to="/partner/profile/basic" className="profile-accent-card">
            <span className={basicMeta.barClass} />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profBasic} alt="" className="icon-22" width={22} height={22} />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('Basic profile information')}</span>
                  <span className={basicMeta.chipClass}>
                    <img src={basicMeta.icon} alt="" className="icon-14" width={14} height={14} />
                    {t(basicMeta.label)}
                  </span>
                  {basic.reason ? <span className="quick-tile__sub">{t(basic.reason)}</span> : null}
                  {basic.email || basic.mobile ? (
                    <span className="quick-tile__sub">
                      {[basic.email, basic.mobile].filter(Boolean).join(' · ')}
                    </span>
                  ) : null}
                </span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </span>
          </Link>

          <Link to="/partner/profile/address" className="profile-accent-card">
            <span className={addressMeta.barClass} />
            <span className="profile-accent-body">
              <span className="profile-accent-left">
                <img src={profAddress} alt="" className="icon-22" width={22} height={22} />
                <span className="screen-stack screen-stack--xs">
                  <span className="choice-card__title">{t('Communication address')}</span>
                  <span className={addressMeta.chipClass}>
                    <img src={addressMeta.icon} alt="" className="icon-14" width={14} height={14} />
                    {t(addressMeta.label)}
                  </span>
                  {address.reason ? (
                    <span className={address.status === 'ACTION REQUIRED' ? 'profile-hint-err' : 'quick-tile__sub'}>
                      {t(address.reason)}
                    </span>
                  ) : null}
                  {address.line1 ? (
                    <span className="quick-tile__sub">
                      {[address.line1, address.area, address.city, address.state, address.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  ) : null}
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
