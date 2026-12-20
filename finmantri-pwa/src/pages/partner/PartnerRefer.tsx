import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { MOCK_PARTNER_PROFILE } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import giftBlue from '../../assets/partner/gift-blue.svg';
import referCopy from '../../assets/customer/refer-copy.svg';
import referCopyBlue from '../../assets/customer/refer-copy-blue.svg';
import referWhatsapp from '../../assets/customer/refer-whatsapp.svg';

const PARTNER_REF_LINK = MOCK_PARTNER_PROFILE.websiteUrl;

/** P9: Refer & Earn (Partner) (Figma 95:1178) */
export function PartnerRefer() {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    // TODO: replace placeholder code with Member 1/2 partner referral link response.
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(PARTNER_REF_LINK);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <PhoneFrame>
      <TopBar title="Refer and earn" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="surface-card center-stack">
            <div className="dash-empty-icon" style={{ width: 56, height: 56 }}>
              <img src={giftBlue} alt="" className="icon-28" width={28} height={28} />
            </div>
            <h2 className="screen-heading screen-heading--md">
              {t('Refer a FinPartner')}
              <br />
              {t('and get an e-voucher')}
            </h2>
            <DesignNote text="[REWARD MODEL PENDING]" kind="pending" />
          </div>

          <section className="surface-card">
            <p className="field-helper"><strong>{t('Your partner referral link')}</strong></p>
            <div className="refer-link-box">
              <span className="refer-link-code">{PARTNER_REF_LINK}</span>
              <button type="button" className="icon-btn" aria-label={t('Copy referral link')} onClick={() => void handleCopy()}>
                <img src={referCopy} alt="" className="icon-20" width={20} height={20} />
              </button>
            </div>
            <div className="btn-row">
              <button type="button" className="btn-outline-sm" onClick={() => void handleCopy()}>
                <img src={referCopyBlue} alt="" className="icon-18" width={18} height={18} />
                <span>{copied ? t('Copied') : t('Copy link')}</span>
              </button>
              <a
                className="btn-primary-sm"
                href={`https://wa.me/?text=${encodeURIComponent(PARTNER_REF_LINK)}`}
                target="_blank"
                rel="noreferrer"
              >
                <img src={referWhatsapp} alt="" className="icon-18" width={18} height={18} />
                <span>WhatsApp</span>
              </a>
            </div>
          </section>

          <section className="surface-card">
            <h3 className="section-title">{t('How it works')}</h3>
            {[1, 2, 3].map((step) => (
              <div key={step} className="step-row">
                <span className="step-badge">{step}</span>
                <span className="pending-copy">[CONTENT PENDING]</span>
              </div>
            ))}
          </section>
        </div>
      </div>

      <div className="screen-footer">
        <p className="proposal-note" style={{ textAlign: 'center' }}>
          {t('E-voucher rewards are issued after your referred FinPartner completes verification.')}
        </p>
        <div className="refer-footer-links">
          <Link to="/partner/home">{t('Back to Home')}</Link>
          <span className="refer-footer-dot">•</span>
          <Link to="/partner/rules" className="muted">{t('Lead & Payout Rules')}</Link>
        </div>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
