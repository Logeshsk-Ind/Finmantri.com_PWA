import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { BottomNav, CUSTOMER_NAV } from '../../components/BottomNav';
import { useI18n } from '../../i18n/I18nContext';
import iconPersonal from '../../assets/auth/icon-customer.svg';
import iconCar from '../../assets/customer/loan-car.svg';
import iconHome from '../../assets/customer/loan-home.svg';
import iconBusiness from '../../assets/customer/loan-business.svg';
import iconEducation from '../../assets/customer/loan-education.svg';
import iconGold from '../../assets/customer/loan-gold.svg';

const LOANS = [
  { slug: 'personal-loan', label: 'Personal', icon: iconPersonal },
  { slug: 'car-loan', label: 'Car', icon: iconCar },
  { slug: 'home-loan', label: 'Home', icon: iconHome },
  { slug: 'business-loan', label: 'Business', icon: iconBusiness },
  { slug: 'education-loan', label: 'Education', icon: iconEducation },
  { slug: 'gold-loan', label: 'Gold', icon: iconGold }
];

/** C5: Loans List (Figma 92:433) */
export function LoansList() {
  const { t } = useI18n();
  return (
    <PhoneFrame>
      <TopBar title="Loans" showBack={false} />
      <div className="phone-body screen-surface">
        <div className="category-grid">
          {LOANS.map((loan) => (
            <Link key={loan.slug} to={`/products/${loan.slug}`} className="category-tile">
              <span className="category-tile__icon">
                <img src={loan.icon} alt="" className="icon-24" width={24} height={24} />
              </span>
              <span className="category-tile__title">{t(loan.label)}</span>
            </Link>
          ))}
        </div>
      </div>
      <BottomNav items={CUSTOMER_NAV} />
    </PhoneFrame>
  );
}
