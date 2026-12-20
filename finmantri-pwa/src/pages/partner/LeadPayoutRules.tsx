import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { useI18n } from '../../i18n/I18nContext';

type RulesTab = 'lead' | 'payout';

/** P16: Lead & Payout Rules (Figma 95:1846) */
export function LeadPayoutRules() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const initialTab: RulesTab = searchParams.get('tab') === 'payout' ? 'payout' : 'lead';
  const [tab, setTab] = useState<RulesTab>(initialTab);

  return (
    <PhoneFrame>
      <TopBar title="Lead & Payout rules" />
      <div className="phone-body screen-surface">
        <div className="screen-stack screen-stack--sm">
          <div className="rules-tab-row" role="tablist" aria-label={t('Rules sections')}>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'lead'}
              className={`pill-tab${tab === 'lead' ? ' pill-tab--active' : ''}`}
              onClick={() => setTab('lead')}
            >
              {t('Lead rules')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'payout'}
              className={`pill-tab${tab === 'payout' ? ' pill-tab--active' : ''}`}
              onClick={() => setTab('payout')}
            >
              {t('Payout rules')}
            </button>
          </div>

          <article className="surface-card">
            <div className="cibil-card__header">
              <h2 className="section-title">
                {tab === 'lead' ? t('Lead submission rules') : t('Payout rules')}
              </h2>
              <DesignNote text="Content pending" kind="pending" />
            </div>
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
