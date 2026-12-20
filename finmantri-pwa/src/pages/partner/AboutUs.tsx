import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';

/** P17: About Us (Figma 95:1874) */
export function AboutUs() {
  return (
    <PhoneFrame>
      <TopBar title="About us" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="about-logo-card">
            <img src={finmantriLogo} alt="Finmantri.com" className="about-logo-img" />
          </div>

          <article className="surface-card">
            <h2 className="section-title">About Finmantri</h2>
            <p className="placeholder-text" style={{ margin: 0, fontSize: 'var(--text-sm)', lineHeight: '20px' }}>
              [CONTENT PENDING]
            </p>
          </article>

          <article className="surface-card">
            <h2 className="section-title">Why choose a certified partner</h2>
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
