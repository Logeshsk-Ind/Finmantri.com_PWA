import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';
import infoBlue from '../../assets/partner/info-blue.svg';
import emptyTx from '../../assets/partner/empty-tx.svg';

/** P12: Wallet (Figma 95:1307) */
export function Wallet() {
  const { t } = useI18n();
  const balance = 0;

  return (
    <PhoneFrame>
      <TopBar title="Wallet" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <section className="two-col-row" style={{ gap: 'var(--space-3)' }}>
            <div className="wallet-card-primary">
              <p className="wallet-card-primary__label">{t('Wallet balance')}</p>
              <p className="wallet-card-primary__value">₹ {balance}</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label">{t('Withdrawal')}</p>
              <p className="stat-card__value" style={{ fontSize: 'var(--text-xl)', fontWeight: 600 }}>₹ 0</p>
            </div>
          </section>

          <div className="tint-banner tint-banner--info">
            <img src={infoBlue} alt="" className="icon-20" width={20} height={20} />
            <span>{t('Withdrawal requests are processed by Finmantri admin.')}</span>
          </div>

          <button type="button" className="btn-primary" disabled={balance <= 0}>
            {t('Request withdrawal')}
          </button>

          <section className="screen-stack screen-stack--xs" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('Transactions')}</h2>
            <div className="empty-card">
              <div className="icon-tile icon-tile--round">
                <img src={emptyTx} alt="" className="icon-22" width={22} height={22} />
              </div>
              <p className="screen-subheading">{t('No transactions yet.')}</p>
            </div>
          </section>
        </div>
      </div>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
