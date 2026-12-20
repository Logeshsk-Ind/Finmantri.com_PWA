import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';

/** Partner Update Store Details page (no Figma screen; confirm with owner). */
export function UpdateStoreDetails() {
  const { t } = useI18n();

  return (
    <PhoneFrame>
      <TopBar title="Update store details" showBack />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="card">
            <h2 className="section-title">{t('Update store details')}</h2>
            <p className="pending-copy" style={{ margin: 'var(--space-2) 0 0' }}>
              [CONTENT PENDING]
            </p>
          </div>
        </div>
      </div>
      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
