import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { BottomNav, CUSTOMER_NAV } from '../../components/BottomNav';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useI18n } from '../../i18n/I18nContext';
import { MOCK_CUSTOMER_REQUESTS, type RequestStatus } from '../../api/customer';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import dashEmpty from '../../assets/customer/dash-empty.svg';

type Tab = 'all' | 'loan' | 'insurance';

// Status set choice B (DECISIONS_LOG Q3): In progress, Action required, Success / Paid, Rejected.
function statusClass(status: RequestStatus): string {
  if (status === 'In progress' || status === 'Submitted, pending verification') {
    return 'status-chip status-chip--progress';
  }
  if (status === 'Action required') return 'status-chip status-chip--action';
  if (status === 'Success / Paid') return 'status-chip status-chip--success';
  return 'status-chip status-chip--rejected';
}

/** C13: My Dashboard (Customer) (Figma 98:821) */
export function CustomerDashboard() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('all');
  const locationState = useLocation().state as { submittedRef?: string } | null;
  const submittedRef = locationState?.submittedRef;

  // Single data source for both counters and the request list.
  const allRequests = MOCK_CUSTOMER_REQUESTS;
  const totalCount = allRequests.length;
  const inProgressCount = allRequests.filter(
    (r) => r.status === 'In progress' || r.status === 'Submitted, pending verification'
  ).length;
  const completedCount = allRequests.filter((r) => r.status === 'Success / Paid').length;
  const rejectedCount = allRequests.filter((r) => r.status === 'Rejected').length;

  const filteredRequests =
    tab === 'all' ? allRequests : allRequests.filter((r) => r.category === tab);

  return (
    <PhoneFrame>
      <header className="header-gradient hero-header-extra">
        <div className="hero-top-row hero-top-row--pad">
          <div className="hero-logo-box">
            <img src={finmantriLogo} alt="Finmantri.com" className="hero-logo-img" />
          </div>
          <LanguageToggle onBlue />
        </div>
        <div className="hero-greeting-row">
          <h1 className="hero-greeting" style={{ fontSize: 'var(--text-xl)' }}>{t('My dashboard')}</h1>
          <span className="hero-date">FIN000001</span>
        </div>
      </header>

      <div className="phone-body screen-surface">
        <div className="screen-stack">
          {submittedRef ? (
            <div className="profile-status-banner profile-status-banner--ok" role="status">
              {t('Application submitted. Reference:')} {submittedRef}
            </div>
          ) : null}

          <section className="stat-grid">
            <div className="stat-card">
              <p className="stat-card__label">{t('Total requests')}</p>
              <p className="stat-card__value">{totalCount}</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label stat-card__label--warn">{t('In progress')}</p>
              <p className="stat-card__value">{inProgressCount}</p>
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

          <div className="segmented-tabs" role="tablist" aria-label={t('Request category')}>
            {(['all', 'loan', 'insurance'] as Tab[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`segmented-tab${tab === key ? ' segmented-tab--active' : ''}`}
                onClick={() => setTab(key)}
              >
                {t(key === 'all' ? 'All' : key === 'loan' ? 'Loan' : 'Insurance')}
              </button>
            ))}
          </div>

          {totalCount === 0 ? (
            <article className="surface-card center-stack">
              <div className="dash-empty-icon">
                <img src={dashEmpty} alt="" className="icon-32" width={32} height={32} />
              </div>
              <div className="screen-stack screen-stack--xs">
                <h2 className="choice-card__title">{t('No requests yet')}</h2>
                <p className="screen-subheading">{t('Apply for a loan or insurance to see its status here.')}</p>
              </div>
              <Link to="/customer/loans" className="btn-primary-sm">{t('Browse loans')}</Link>
            </article>
          ) : (
            <div className="calc-list">
              {filteredRequests.map((req) => (
                <Link key={req.id} to={`/customer/requests/${req.id}`} className="req-card">
                  <div className="req-card__top">
                    <div>
                      <h3 className="choice-card__title">{t(req.title)}</h3>
                      <p className="cibil-card__subtitle">{t(req.leadSource)}</p>
                    </div>
                    <span className={statusClass(req.status)}>{t(req.status)}</span>
                  </div>
                  <div className="req-card__bottom">
                    <span className="choice-card__title">{req.amount}</span>
                    <span className="mono-meta">{req.date} • {req.ref}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav items={CUSTOMER_NAV} />
    </PhoneFrame>
  );
}
