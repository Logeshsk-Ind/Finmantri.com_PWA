import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { MOCK_PARTNER_PROFILE } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import openBlue from '../../assets/partner/open-blue.svg';
import referWhatsapp from '../../assets/customer/refer-whatsapp.svg';

const SITE_URL = MOCK_PARTNER_PROFILE.websiteUrl;

/** P10: Partner Website (Figma 95:1249) */
export function PartnerWebsite() {
  const { t } = useI18n();
  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My website', text: SITE_URL });
        return;
      } catch {
        // Ignore cancel.
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(SITE_URL);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="My website" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <article className="surface-card">
            <div className="hero-greeting-row">
              <h2 className="section-title">{t('Website performance')}</h2>
              <span className="status-chip status-chip--muted">{t('Fair')}</span>
            </div>
            <div className="kv-row">
              <span className="kv-row__value">{t('Total enquiries')}</span>
              <span className="stat-card__value">0</span>
            </div>
          </article>

          <article className="surface-card">
            <div className="hero-greeting-row">
              <h2 className="section-title">{t('App performance')}</h2>
              <span className="status-chip status-chip--muted">{t('Fair')}</span>
            </div>
            <div className="kv-row">
              <span className="kv-row__value">{t('Total enquiries')}</span>
              <span className="stat-card__value">0</span>
            </div>
          </article>

          <section className="surface-card">
            <p className="field-helper"><strong>{t('Your website address')}</strong></p>
            <div className="refer-link-box">
              <span className="refer-link-code" style={{ color: 'var(--color-primary)' }}>{SITE_URL}</span>
            </div>
            <div className="btn-row">
              <Link to={`/p/${MOCK_PARTNER_PROFILE.code}`} className="btn-outline-sm" style={{ textDecoration: 'none' }}>
                <img src={openBlue} alt="" className="icon-18" width={18} height={18} />
                <span>{t('Open')}</span>
              </Link>
              <button type="button" className="btn-primary-sm" onClick={() => void handleShare()}>
                <img src={referWhatsapp} alt="" className="icon-18" width={18} height={18} />
                <span>{t('Share')}</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <div className="screen-footer">
        <p className="proposal-note" style={{ textAlign: 'center' }}>
          {t('Share your micro-site link so enquiries appear here automatically.')}
        </p>
        <div className="refer-footer-links">
          <Link to="/partner/home">{t('Back to Home')}</Link>
          <span className="refer-footer-dot">•</span>
          <Link to="/partner/help" className="muted">{t('Help & Support')}</Link>
        </div>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
