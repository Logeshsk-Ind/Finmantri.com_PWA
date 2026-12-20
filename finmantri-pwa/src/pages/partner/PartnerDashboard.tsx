import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, PARTNER_NAV } from '../../components/BottomNav';
import emptyLeads from '../../assets/partner/empty-leads.svg';

const TABS = ['All', 'Loan', 'Insurance', 'Cards', 'Accounts', 'Demat'] as const;

/** P5: My Dashboard (Partner) (Figma 93:954) */
export function PartnerDashboard() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('All');

  return (
    <PhoneFrame>
      <TopBar title="My dashboard" showBack={false} right={<span className="proposed-chip">3-status view</span>} />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <section className="stat-grid">
            <div className="stat-card">
              <p className="stat-card__label">Total leads</p>
              <p className="stat-card__value">0</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label stat-card__label--warn">Ongoing</p>
              <p className="stat-card__value">0</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label stat-card__label--ok">Completed</p>
              <p className="stat-card__value">0</p>
            </div>
            <div className="stat-card">
              <p className="stat-card__label stat-card__label--err">Rejected</p>
              <p className="stat-card__value">0</p>
            </div>
          </section>

          <div className="note-pending" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>4-stage funnel variant</span>
            <span className="note-pending__chip">Decision pending</span>
          </div>

          <div className="pill-tabs-scroll" role="tablist" aria-label="Category tabs">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                className={`pill-tab${activeTab === tab ? ' pill-tab--active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <article className="surface-card center-stack">
            <div className="dash-empty-icon" style={{ width: 56, height: 56 }}>
              <img src={emptyLeads} alt="" className="icon-28" width={28} height={28} />
            </div>
            <div className="screen-stack screen-stack--xs">
              <h2 className="choice-card__title">No leads yet</h2>
              <p className="screen-subheading">Submit your first lead to see it here.</p>
            </div>
            <Link to="/partner/add-leads" className="btn-primary-sm">Add a lead</Link>
          </article>
        </div>
      </div>

      <BottomNav items={PARTNER_NAV} />
    </PhoneFrame>
  );
}
