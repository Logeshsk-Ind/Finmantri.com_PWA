import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { MOCK_PARTNER_PROFILE } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import referHero from '../../assets/customer/refer-hero.svg';
import referCopy from '../../assets/customer/refer-copy.svg';
import referCopyBlue from '../../assets/customer/refer-copy-blue.svg';
import referWhatsapp from '../../assets/customer/refer-whatsapp.svg';

const REFERRAL_LINK = MOCK_PARTNER_PROFILE.referralLink;

/** C10: Refer & Earn (Customer) (Figma 92:379) */
export function ReferEarn() {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    // TODO: replace placeholder code with Member 1/2 referral link response.
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(REFERRAL_LINK);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <PhoneFrame>
      <TopBar title="Refer and earn" showBack={false} />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="surface-card center-stack">
            <img src={referHero} alt="" className="refer-hero-img" width={160} height={100} />
            <div className="screen-stack screen-stack--xs">
              <h2 className="screen-heading screen-heading--md">
                {t('Refer a friend and')}
                <br />
                {t('get a cash reward')}
              </h2>
              <p className="refer-amount">₹ 50</p>
            </div>
          </div>

          <section className="surface-card">
            <p className="field-helper"><strong>{t('Your referral link')}</strong></p>
            <div className="refer-link-box">
              <span className="refer-link-code">{REFERRAL_LINK}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={t('Copy referral link')}
                onClick={() => void handleCopy()}
              >
                <img src={referCopy} alt="" className="icon-20" width={20} height={20} />
              </button>
            </div>
            <div className="btn-row">
              <button type="button" className="btn-outline-sm" onClick={() => void handleCopy()}>
                <img src={referCopyBlue} alt="" className="icon-18" width={18} height={18} />
                <span>{t(copied ? 'Copied' : 'Copy link')}</span>
              </button>
              <a
                className="btn-primary-sm"
                href={`https://wa.me/?text=${encodeURIComponent(REFERRAL_LINK)}`}
                target="_blank"
                rel="noreferrer"
              >
                <img src={referWhatsapp} alt="" className="icon-18" width={18} height={18} />
                <span>WhatsApp</span>
              </a>
            </div>
          </section>

          <div className="center-stack">
            <Link to="/terms" className="text-link-btn">{t('How referral works')}</Link>
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <p className="proposal-note" style={{ textAlign: 'center' }}>
          {t('₹ 50 reward is credited after your friend completes their first verified request.')}
        </p>
        <div className="refer-footer-links">
          <Link to="/customer/home">{t('Back to Home')}</Link>
          <span className="refer-footer-dot">•</span>
          <Link to="/terms" className="muted">{t('Terms & Conditions')}</Link>
        </div>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
