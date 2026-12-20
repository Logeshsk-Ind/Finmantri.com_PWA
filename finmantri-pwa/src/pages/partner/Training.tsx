import { useState } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, PARTNER_NAV } from '../../components/BottomNav';
import videoPlay from '../../assets/partner/video-play.svg';

const TABS = [
  'Training videos',
  'Live webinars',
  'Product PPT & PDF',
  'Brochures & posters',
  'Monthly schemes'
] as const;

/** P6: Training (Partner) (Figma 93:1049) */
export function Training() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Training videos');

  return (
    <PhoneFrame>
      <TopBar title="Training" showBack={false} />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="pill-tabs-scroll" role="tablist" aria-label="Training sections">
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

          <article className="training-card">
            <div className="video-thumb">
              <img src={videoPlay} alt="" className="icon-28" width={28} height={28} />
            </div>
            <div className="list-card__body">
              <h2 className="choice-card__title">Getting started as a FinPartner</h2>
              <p className="pending-copy" style={{ fontSize: 'var(--text-xs)' }}>[CONTENT PENDING]</p>
            </div>
            <button type="button" className="btn-chip-primary">Watch</button>
          </article>

          <article className="training-card" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="list-card__body">
              <h2 className="choice-card__title">Partner Onboarding Live Session</h2>
              <p className="quick-tile__sub">20 Dec 2026, 4:00 PM</p>
            </div>
            <button type="button" className="btn-chip-primary">Register</button>
          </article>

          <article className="surface-card" style={{ gap: 'var(--space-2)' }}>
            <div className="req-card__top">
              <div>
                <h2 className="choice-card__title">Monthly Partner Scheme</h2>
                <p className="quick-tile__sub">Valid till 31 Dec 2026</p>
              </div>
              <span className="chip-pending-inline">Content pending</span>
            </div>
            <p className="pending-copy" style={{ fontSize: 'var(--text-xs)' }}>[CONTENT PENDING: source]</p>
          </article>
        </div>
      </div>

      <BottomNav items={PARTNER_NAV} />
    </PhoneFrame>
  );
}
