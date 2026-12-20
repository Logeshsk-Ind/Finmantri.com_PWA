import { NavLink } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';

export type NavItem = { to: string; label: string };

export const CUSTOMER_NAV: NavItem[] = [
  { to: '/customer/home', label: 'Home' },
  { to: '/customer/calculators', label: 'Calculators' },
  { to: '/customer/add-lead', label: 'Add Leads' },
  { to: '/customer/dashboard', label: 'Dashboard' },
  { to: '/customer/profile', label: 'Profile' }
];

export const PARTNER_NAV: NavItem[] = [
  { to: '/partner/home', label: 'Home' },
  { to: '/partner/add-leads', label: 'Add Leads' },
  { to: '/partner/dashboard', label: 'My Dashboard' },
  { to: '/partner/training', label: 'Training' },
  { to: '/partner/menu', label: 'Menu' }
];

// TODO: replace placeholder bottom-nav icons with the real supplied icon assets.
function PlaceholderTabIcon({ label }: { label: string }) {
  return (
    <svg
      className="bottom-nav__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {label === 'Home' ? (
        <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
      ) : label === 'Add Leads' ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </>
      ) : label === 'Dashboard' || label === 'My Dashboard' ? (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="5" rx="1.5" />
          <rect x="13" y="10" width="8" height="11" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
        </>
      ) : label === 'Calculators' ? (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2" />
        </>
      ) : label === 'Training' ? (
        <>
          <path d="M2 9l10-5 10 5-10 5z" />
          <path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
        </>
      ) : label === 'Menu' ? (
        <path d="M4 6h16M4 12h16M4 18h16" />
      ) : (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" />
        </>
      )}
    </svg>
  );
}

// TODO: Confirm nav label length with the Tamil translations once the reviewer has finished.

/** Five-tab bottom bar used by both roles with icon above each label. */
export function BottomNav({ items }: { items: NavItem[] }) {
  const { t } = useI18n();
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `bottom-nav__item${isActive ? ' bottom-nav__item--active' : ''}`
          }
        >
          <PlaceholderTabIcon label={item.label} />
          <span className="bottom-nav__label">{t(item.label)}</span>
        </NavLink>
      ))}
    </nav>
  );
}
