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

/** Five-tab bottom bar used by both roles. */
export function BottomNav({ items }: { items: NavItem[] }) {
  const { t } = useI18n();
  return (
    <nav style={{ display: 'flex', borderTop: '1px solid var(--color-border)', background: '#FFFFFF', paddingBottom: 'var(--home-indicator-h)' }}>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          style={({ isActive }) => ({
            flex: 1,
            textAlign: 'center',
            padding: '10px 0',
            fontSize: 12,
            textDecoration: 'none',
            color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: isActive ? 600 : 400
          })}
        >
          {t(item.label)}
        </NavLink>
      ))}
    </nav>
  );
}
