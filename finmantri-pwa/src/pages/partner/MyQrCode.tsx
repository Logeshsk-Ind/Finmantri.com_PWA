import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { MOCK_PARTNER_PROFILE } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import qrPlaceholder from '../../assets/partner/qr-placeholder.svg';
import downloadBlue from '../../assets/partner/download-blue.svg';
import shareWhite from '../../assets/partner/share-white.svg';

const SITE_URL = MOCK_PARTNER_PROFILE.websiteUrl;

/** P11: My QR Code (Figma 92:801) */
export function MyQrCode() {
  const { t } = useI18n();
  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My QR code', text: SITE_URL });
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
      <TopBar
        title="My QR code"
        right={
          <button type="button" className="icon-btn" aria-label={t('Share QR code')} onClick={() => void handleShare()}>
            <img src={shareWhite} alt="" className="icon-22" width={22} height={22} />
          </button>
        }
      />
      <div className="phone-body screen-surface" style={{ display: 'flex', alignItems: 'center' }}>
        <article className="qr-card" style={{ width: '100%' }}>
          <div className="qr-logo-wrap">
            <img src={finmantriLogo} alt="Finmantri.com" className="screen-logo" style={{ width: 180 }} />
          </div>

          <div className="screen-stack screen-stack--xs">
            <h2 className="screen-heading screen-heading--md">Ravi Kumar</h2>
            <p className="mono-meta" style={{ margin: 0, color: 'var(--color-text)' }}>FIN000001</p>
            <p className="screen-subheading">+91 98xxxx xxxx</p>
          </div>

          <div className="qr-box">
            <img src={qrPlaceholder} alt={t('Partner QR code')} className="qr-img" width={168} height={168} />
          </div>

          <div className="screen-stack screen-stack--xs">
            <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>ra***@finmantri.com</p>
            <p className="mono-meta" style={{ margin: 0, color: 'var(--color-primary)' }}>{SITE_URL}</p>
          </div>

          <p className="field-helper">© 2026 Finmantri. All Rights Reserved.</p>
        </article>
      </div>

      <div className="screen-footer">
        <div className="btn-row">
          <button type="button" className="btn-outline-sm" onClick={() => window.print()}>
            <img src={downloadBlue} alt="" className="icon-20" width={20} height={20} />
            <span>{t('Download')}</span>
          </button>
          <button type="button" className="btn-primary-sm" onClick={() => void handleShare()}>
            <img src={shareWhite} alt="" className="icon-20" width={20} height={20} />
            <span>{t('Share')}</span>
          </button>
        </div>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
