import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';
import posterPlaceholder from '../../assets/partner/poster-placeholder.svg';

const POSTERS = [
  'Personal Loan Poster',
  'Home Loan Brochure',
  'Health Insurance Flyer',
  'Term Life Poster'
];

/** P7: Brochures & Posters Viewer (Figma 93:1132) */
export function Brochures() {
  const { t } = useI18n();
  return (
    <PhoneFrame>
      <TopBar title="Brochures & posters" />
      <div className="phone-body screen-surface">
        <div className="category-grid">
          {POSTERS.map((title) => (
            <div key={title} className="poster-card">
              <div className="poster-thumb">
                <img src={posterPlaceholder} alt="" className="icon-32" width={32} height={32} />
                <span>[CONTENT PENDING]</span>
              </div>
              <span>{t(title)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
