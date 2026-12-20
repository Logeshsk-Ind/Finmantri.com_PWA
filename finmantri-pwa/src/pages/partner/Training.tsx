import { useState } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { BottomNav, PARTNER_NAV } from '../../components/BottomNav';
import { useI18n } from '../../i18n/I18nContext';
import videoPlay from '../../assets/partner/video-play.svg';

type TrainingCategory = 'video' | 'webinar' | 'product' | 'brochure' | 'scheme';

const TABS: readonly { label: string; category: TrainingCategory }[] = [
  { label: 'Training videos', category: 'video' },
  { label: 'Live webinars', category: 'webinar' },
  { label: 'Product PPT & PDF', category: 'product' },
  { label: 'Brochures & posters', category: 'brochure' },
  { label: 'Monthly schemes', category: 'scheme' }
];

type TrainingItem = {
  id: string;
  category: TrainingCategory;
  title: string;
  subtitle?: string;
  contentPending?: string;
  actionLabel?: string;
  /** ISO date-time string for webinars (compared against current device clock). */
  eventAt?: string;
  showContentPendingBadge?: boolean;
};

// TODO: Decide whether past webinars should move to a Past tab.
const TRAINING_ITEMS: readonly TrainingItem[] = [
  {
    id: 'vid-1',
    category: 'video',
    title: 'Getting started as a FinPartner',
    contentPending: '[CONTENT PENDING]',
    actionLabel: 'Watch'
  },
  {
    id: 'web-1',
    category: 'webinar',
    title: 'Partner Onboarding Live Session',
    subtitle: '20 Dec 2026, 4:00 PM',
    eventAt: '2026-12-20T16:00:00+05:30',
    actionLabel: 'Register'
  },
  {
    id: 'sch-1',
    category: 'scheme',
    title: 'Monthly Partner Scheme',
    subtitle: 'Valid till 31 Dec 2026',
    contentPending: '[CONTENT PENDING: source]',
    showContentPendingBadge: true
  }
];

/** P6: Training (Partner) (Figma 93:1049) */
export function Training() {
  const { t } = useI18n();
  const [activeCategory, setActiveCategory] = useState<TrainingCategory>('video');

  const now = Date.now();
  const visibleItems = TRAINING_ITEMS.filter((item) => {
    if (item.category !== activeCategory) return false;
    if (item.category === 'webinar' && item.eventAt) {
      return new Date(item.eventAt).getTime() >= now;
    }
    return true;
  });

  return (
    <PhoneFrame>
      <TopBar title="Training" showBack={false} />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="pill-tabs-scroll" role="tablist" aria-label={t('Training sections')}>
            {TABS.map((tab) => (
              <button
                key={tab.category}
                type="button"
                role="tab"
                aria-selected={activeCategory === tab.category}
                className={`pill-tab${activeCategory === tab.category ? ' pill-tab--active' : ''}`}
                onClick={() => setActiveCategory(tab.category)}
              >
                {t(tab.label)}
              </button>
            ))}
          </div>

          {visibleItems.length === 0 ? (
            <article className="surface-card">
              <p className="pending-copy" style={{ margin: 0, fontSize: 'var(--text-xs)' }}>
                [CONTENT PENDING]
              </p>
            </article>
          ) : (
            visibleItems.map((item) => {
              if (item.category === 'video') {
                return (
                  <article key={item.id} className="training-card">
                    <div className="video-thumb">
                      <img src={videoPlay} alt="" className="icon-28" width={28} height={28} />
                    </div>
                    <div className="list-card__body">
                      <h2 className="choice-card__title">{t(item.title)}</h2>
                      <p className="pending-copy" style={{ fontSize: 'var(--text-xs)' }}>
                        {item.contentPending}
                      </p>
                    </div>
                    <button type="button" className="btn-chip-primary">
                      {t(item.actionLabel ?? 'Watch')}
                    </button>
                  </article>
                );
              }

              if (item.category === 'webinar') {
                return (
                  <article
                    key={item.id}
                    className="training-card"
                    style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
                  >
                    <div className="list-card__body">
                      <h2 className="choice-card__title">{t(item.title)}</h2>
                      <p className="quick-tile__sub">{item.subtitle}</p>
                    </div>
                    <button type="button" className="btn-chip-primary">
                      {t(item.actionLabel ?? 'Register')}
                    </button>
                  </article>
                );
              }

              return (
                <article key={item.id} className="surface-card" style={{ gap: 'var(--space-2)' }}>
                  <div className="req-card__top">
                    <div>
                      <h2 className="choice-card__title">{t(item.title)}</h2>
                      {item.subtitle ? <p className="quick-tile__sub">{item.subtitle}</p> : null}
                    </div>
                    {item.showContentPendingBadge ? (
                      <DesignNote text="Content pending" kind="pending" />
                    ) : null}
                  </div>
                  <p className="pending-copy" style={{ fontSize: 'var(--text-xs)' }}>
                    {item.contentPending}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>

      <BottomNav items={PARTNER_NAV} />
    </PhoneFrame>
  );
}
