import { useState } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import {
  formatInr,
  getCustomerWalletState,
  mockRequestCustomerWithdrawal,
  type WalletTransactionStatus
} from '../../api/customer';
import { useI18n } from '../../i18n/I18nContext';
import emptyTx from '../../assets/partner/empty-tx.svg';

// TODO: Payout rules pending. Real payout depends on owner confirmation and Member 2's wallet API.

function txStatusChipClass(status: WalletTransactionStatus): string {
  if (status === 'Credited') return 'chip chip--verified';
  return 'chip chip--pending';
}

/** Customer Wallet page (based on partner Wallet P12 layout). */
export function CustomerWallet() {
  const { t } = useI18n();
  const [wallet, setWallet] = useState(() => getCustomerWalletState());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleConfirmWithdrawal() {
    if (wallet.balance <= 0 || submitting) return;
    setSubmitting(true);
    try {
      // TODO: Payout rules pending. Real payout depends on owner confirmation and Member 2's wallet API.
      const res = await mockRequestCustomerWithdrawal(wallet.balance);
      setWallet(getCustomerWalletState());
      setConfirmOpen(false);
      setStatusMessage(res.status);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="wallet.customer.title" showBack />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <section className="two-col-row" style={{ gap: 'var(--space-3)' }}>
            <div className="wallet-card-primary">
              <p className="wallet-card-primary__label">{t('wallet.balance')}</p>
              <p className="wallet-card-primary__value">{formatInr(wallet.balance)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label">{t('wallet.withdrawal')}</p>
              <p className="stat-card__value" style={{ fontSize: 'var(--text-xl)', fontWeight: 600 }}>
                {formatInr(wallet.withdrawalAmount)}
              </p>
            </div>
          </section>

          <DesignNote text="Withdrawal requests are processed by Finmantri admin." kind="pending" />

          {statusMessage ? (
            <div className="profile-status-banner profile-status-banner--ok" role="status">
              {t(statusMessage)}
            </div>
          ) : null}

          <div className="screen-stack screen-stack--xs">
            <button
              type="button"
              className="btn-primary"
              disabled={wallet.balance <= 0 || submitting}
              onClick={() => setConfirmOpen(true)}
            >
              {t('wallet.requestWithdrawal')}
            </button>
            <DesignNote text="[PAYOUT RULES PENDING]" kind="pending" />
          </div>

          {confirmOpen ? (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="wallet-confirm-title"
              className="surface-card"
              style={{ gap: 'var(--space-3)' }}
            >
              <div className="screen-stack screen-stack--xs">
                <h2 id="wallet-confirm-title" className="choice-card__title">
                  {t('wallet.confirm.title')}
                </h2>
                <p className="screen-subheading">
                  {t('wallet.confirm.body')} {formatInr(wallet.balance)}
                </p>
              </div>
              <div className="two-col-row" style={{ gap: 'var(--space-2)' }}>
                <button
                  type="button"
                  className="btn-outline-sm"
                  disabled={submitting}
                  onClick={() => setConfirmOpen(false)}
                >
                  {t('wallet.confirm.cancel')}
                </button>
                <button
                  type="button"
                  className="btn-primary-sm"
                  disabled={submitting}
                  onClick={() => void handleConfirmWithdrawal()}
                >
                  {t('wallet.confirm.confirm')}
                </button>
              </div>
            </div>
          ) : null}

          <section className="screen-stack screen-stack--xs" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('wallet.transactions')}</h2>
            {wallet.transactions.length === 0 ? (
              <div className="empty-card">
                <div className="icon-tile icon-tile--round">
                  <img src={emptyTx} alt="" className="icon-22" width={22} height={22} aria-hidden="true" />
                </div>
                <p className="screen-subheading">{t('wallet.empty')}</p>
              </div>
            ) : (
              <div className="calc-list">
                {wallet.transactions.map((tx) => (
                  <article key={tx.id} className="req-card">
                    <div className="req-card__top">
                      <div>
                        <h3 className="choice-card__title">{t(tx.title)}</h3>
                        <p className="cibil-card__subtitle">{tx.date}</p>
                      </div>
                      <span className={txStatusChipClass(tx.status)}>{t(tx.status)}</span>
                    </div>
                    <div className="req-card__bottom">
                      <span className="choice-card__title">{formatInr(tx.amount)}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
