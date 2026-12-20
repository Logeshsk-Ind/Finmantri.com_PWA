import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';
import notifEmpty from '../../assets/partner/notif-empty.svg';

/** P19: Notifications (Figma 95:1961) */
export function Notifications() {
  const { t } = useI18n();
  return (
    <PhoneFrame>
      <TopBar title="Notifications" />
      <div className="phone-body screen-surface" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="empty-state-fill">
          <div className="empty-icon-circle">
            <img src={notifEmpty} alt="" className="icon-32" width={32} height={32} />
          </div>
          <div className="center-stack" style={{ gap: 'var(--space-1)' }}>
            <h2 className="section-title">{t('No notifications yet')}</h2>
            <p className="choice-card__desc">
              {t('Updates on your leads, payouts, and webinars will appear here.')}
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
