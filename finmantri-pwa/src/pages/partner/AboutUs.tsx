import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';

/** P17: About Us (Figma 95:1874) */
export function AboutUs() {
  const { t } = useI18n();
  return (
    <PhoneFrame>
      <TopBar title="About us" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="about-logo-card">
            <img src={finmantriLogo} alt="Finmantri.com" className="about-logo-img" />
          </div>

          <article className="surface-card">
            <h2 className="section-title">{t('About Finmantri')}</h2>
            <p className="placeholder-text" style={{ margin: 0, fontSize: 'var(--text-sm)', lineHeight: '20px' }}>
              [CONTENT PENDING]
            </p>
          </article>

          <article className="surface-card">
            <h2 className="section-title">{t('Why choose a certified partner')}</h2>
            <p className="placeholder-text" style={{ margin: 0, fontSize: 'var(--text-sm)', lineHeight: '20px' }}>
              [CONTENT PENDING]
            </p>
          </article>
        </div>
      </div>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
