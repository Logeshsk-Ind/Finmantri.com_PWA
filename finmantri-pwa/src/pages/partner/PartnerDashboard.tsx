import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { BottomNav, PARTNER_NAV } from '../../components/BottomNav';
import { MOCK_PARTNER_LEADS, type PartnerLeadStatus } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import emptyLeads from '../../assets/partner/empty-leads.svg';

const TABS = ['All', 'Loan', 'Insurance', 'Cards', 'Accounts', 'Demat'] as const;

function leadStatusClass(status: PartnerLeadStatus): string {
  if (status === 'Ongoing') return 'status-chip status-chip--progress';
  if (status === 'Completed') return 'status-chip status-chip--success';
  return 'status-chip status-chip--rejected';
}

/** P5: My Dashboard (Partner) (Figma 93:954) */
export function PartnerDashboard() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('All');
  const locationState = useLocation().state as { submittedRef?: string } | null;
  const submittedRef = locationState?.submittedRef;

  const allLeads = MOCK_PARTNER_LEADS;
  const totalCount = allLeads.length;
  const ongoingCount = allLeads.filter((l) => l.status === 'Ongoing').length;
  const completedCount = allLeads.filter((l) => l.status === 'Completed').length;
  const rejectedCount = allLeads.filter((l) => l.status === 'Rejected').length;
  const filteredLeads = activeTab === 'All' ? allLeads : allLeads.filter((l) => l.category === activeTab);

  return (
    <PhoneFrame>
      <TopBar title="My dashboard" showBack={false} right={<DesignNote text="3-status view" kind="pending" />} />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          {submittedRef ? (
            <div className="profile-status-banner profile-status-banner--ok" role="status">
              {t('Application submitted. Reference:')} {submittedRef}
            </div>
          ) : null}

          <section className="stat-grid">
            <div className="stat-card">
              <p className="stat-card__label">{t('Total leads')}</p>
              <p className="stat-card__value">{totalCount}</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label stat-card__label--warn">{t('Ongoing')}</p>
              <p className="stat-card__value">{ongoingCount}</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label stat-card__label--ok">{t('Completed')}</p>
              <p className="stat-card__value">{completedCount}</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label stat-card__label--err">{t('Rejected')}</p>
              <p className="stat-card__value">{rejectedCount}</p>
            </div>
          </section>

          <DesignNote text="4-stage funnel variant — Decision pending" kind="pending" />

          <div className="pill-tabs-scroll" role="tablist" aria-label={t('Category tabs')}>
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                className={`pill-tab${activeTab === tab ? ' pill-tab--active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {t(tab)}
              </button>
            ))}
          </div>

          {totalCount === 0 ? (
            <article className="surface-card center-stack">
              <div className="dash-empty-icon" style={{ width: 56, height: 56 }}>
                <img src={emptyLeads} alt="" className="icon-28" width={28} height={28} />
              </div>
              <div className="screen-stack screen-stack--xs">
                <h2 className="choice-card__title">{t('No leads yet')}</h2>
                <p className="screen-subheading">{t('Submit your first lead to see it here.')}</p>
              </div>
              <Link to="/partner/add-leads" className="btn-primary-sm">{t('Add a lead')}</Link>
            </article>
          ) : (
            <div className="calc-list">
              {filteredLeads.map((lead) => (
                <article key={lead.id} className="req-card">
                  <div className="req-card__top">
                    <div>
                      <h3 className="choice-card__title">{t(lead.title)}</h3>
                      <p className="cibil-card__subtitle">{lead.customerName}</p>
                    </div>
                    <span className={leadStatusClass(lead.status)}>{t(lead.status)}</span>
                  </div>
                  <div className="req-card__bottom">
                    <span className="choice-card__title">{lead.amount}</span>
                    <span className="mono-meta">{lead.date} • {lead.ref}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav items={PARTNER_NAV} />
    </PhoneFrame>
  );
}
