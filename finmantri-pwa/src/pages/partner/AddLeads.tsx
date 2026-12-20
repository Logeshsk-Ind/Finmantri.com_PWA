import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, PARTNER_NAV } from '../../components/BottomNav';
import { useI18n } from '../../i18n/I18nContext';
import bannerShield from '../../assets/partner/banner-shield.svg';
import insHealth from '../../assets/partner/ins-health.svg';
import insVehicle from '../../assets/partner/ins-vehicle.svg';
import insHome from '../../assets/partner/ins-home.svg';
import insTerm from '../../assets/partner/ins-term.svg';
import prodLoan from '../../assets/partner/prod-loan.svg';
import prodCards from '../../assets/partner/prod-cards.svg';
import prodAccounts from '../../assets/partner/prod-accounts.svg';
import prodDemat from '../../assets/partner/prod-demat.svg';

const TABS = ['Loan', 'Insurance', 'Cards', 'Accounts', 'Demat Accounts'] as const;
type LeadCategoryTab = (typeof TABS)[number];

const TILES_BY_TAB: Record<LeadCategoryTab, { to: string; label: string; icon: string }[]> = {
  Loan: [
    { to: '/products/personal-loan', label: 'Personal Loan', icon: prodLoan },
    { to: '/products/car-loan', label: 'Car Loan', icon: prodLoan },
    { to: '/products/home-loan', label: 'Home Loan', icon: prodLoan },
    { to: '/products/business-loan', label: 'Business Loan', icon: prodLoan },
    { to: '/products/education-loan', label: 'Education Loan', icon: prodLoan },
    { to: '/products/gold-loan', label: 'Gold Loan', icon: prodLoan }
  ],
  Insurance: [
    { to: '/products/health-insurance', label: 'Health Insurance', icon: insHealth },
    { to: '/products/vehicle-insurance', label: 'Vehicle Insurance', icon: insVehicle },
    { to: '/products/home-insurance', label: 'Home Insurance', icon: insHome },
    { to: '/products/term-life-insurance', label: 'Term Life Insurance', icon: insTerm }
  ],
  Cards: [{ to: '/products/visa-card', label: 'Visa Card', icon: prodCards }],
  Accounts: [{ to: '/products/saving-accounts', label: 'Saving Accounts', icon: prodAccounts }],
  'Demat Accounts': [{ to: '/products/demat-account', label: 'Demat Account', icon: prodDemat }]
};

/** P2: Add Leads (Figma 93:453) */
export function AddLeads() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const initialTab: LeadCategoryTab = TABS.includes(paramTab as LeadCategoryTab)
    ? (paramTab as LeadCategoryTab)
    : 'Insurance';
  const [activeTab, setActiveTab] = useState<LeadCategoryTab>(initialTab);
  const tiles = TILES_BY_TAB[activeTab];

  return (
    <PhoneFrame>
      <TopBar title="Add Leads" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="pill-tabs-scroll" role="tablist" aria-label={t('Lead categories')}>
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

          <section className="screen-stack screen-stack--sm">
            <div className="tint-banner">
              <span>[BANNER CONTENT PENDING]</span>
              <img src={bannerShield} alt="" className="icon-28" width={28} height={28} />
            </div>

            <div className="category-grid">
              {tiles.map((tile) => (
                <Link key={tile.label} to={tile.to} className="lead-tile">
                  <img src={tile.icon} alt="" className="icon-22" width={22} height={22} />
                  <span>{t(tile.label)}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      <BottomNav items={PARTNER_NAV} />
    </PhoneFrame>
  );
}
