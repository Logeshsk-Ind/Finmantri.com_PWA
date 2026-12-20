import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, CUSTOMER_NAV } from '../../components/BottomNav';
import { useI18n } from '../../i18n/I18nContext';
import iconHealth from '../../assets/customer/ins-health.svg';
import iconVehicle from '../../assets/customer/loan-car.svg';
import iconHome from '../../assets/customer/loan-home.svg';
import iconTerm from '../../assets/customer/ins-term.svg';

const INSURANCE_ITEMS = [
  { to: '/products/health-insurance', label: 'Health', icon: iconHealth },
  { to: '/products/vehicle-insurance', label: 'Vehicle', icon: iconVehicle },
  { to: '/products/home-insurance', label: 'Home', icon: iconHome },
  { to: '/products/term-life-insurance', label: 'Term Life', icon: iconTerm }
];

/** C8: Insurance List (Figma 93:213) */
export function InsuranceList() {
  const { t } = useI18n();
  return (
    <PhoneFrame>
      <TopBar title="Insurance" showBack={false} />
      <div className="phone-body screen-surface">
        <div className="category-grid">
          {INSURANCE_ITEMS.map((item) => (
            <Link key={item.to} to={item.to} className="category-tile">
              <span className="category-tile__icon">
                <img src={item.icon} alt="" className="icon-24" width={24} height={24} />
              </span>
              <span className="category-tile__title">{t(item.label)}</span>
            </Link>
          ))}
        </div>
      </div>
      <BottomNav items={CUSTOMER_NAV} />
    </PhoneFrame>
  );
}
