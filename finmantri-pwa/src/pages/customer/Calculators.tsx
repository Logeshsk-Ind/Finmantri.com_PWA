import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { BottomNav, CUSTOMER_NAV } from '../../components/BottomNav';
import { useI18n } from '../../i18n/I18nContext';
import iconSearch from '../../assets/customer/icon-search.svg';
import calcChevron from '../../assets/customer/calc-chevron.svg';
import calcEmi from '../../assets/customer/calc-emi.svg';
import calcAmortization from '../../assets/customer/calc-amortization.svg';
import calcSimpleInterest from '../../assets/customer/calc-simple-interest.svg';
import calcFd from '../../assets/customer/calc-fd.svg';
import calcRd from '../../assets/customer/calc-rd.svg';
import calcCcEmi from '../../assets/customer/calc-cc-emi.svg';
import calcSip from '../../assets/customer/calc-sip.svg';
import calcFlatVsReduced from '../../assets/customer/calc-flat-vs-reduced.svg';
import calcInflation from '../../assets/customer/calc-inflation.svg';
import calcFutureWealth from '../../assets/customer/calc-future-wealth.svg';
import calcRetirement from '../../assets/customer/calc-retirement.svg';
import calcCrorepati from '../../assets/customer/calc-crorepati.svg';

type CalculatorItem = {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  underReview?: boolean;
};

const CALCULATORS: CalculatorItem[] = [
  { slug: 'emi', title: 'EMI Calculator', subtitle: 'Monthly loan instalment and total interest', icon: calcEmi },
  { slug: 'loan-amortization', title: 'Loan Amortization', subtitle: 'Month-wise principal and interest schedule', icon: calcAmortization },
  { slug: 'simple-interest', title: 'Simple Interest', subtitle: 'Basic interest earned or payable over time', icon: calcSimpleInterest },
  { slug: 'fixed-deposit', title: 'Fixed Deposit', subtitle: 'Maturity corpus on lump-sum deposits', icon: calcFd },
  { slug: 'recurring-deposit', title: 'Recurring Deposit', subtitle: 'Returns on monthly recurring savings', icon: calcRd },
  { slug: 'credit-card-emi', title: 'Credit Card EMI', subtitle: 'Monthly card instalment breakdown', icon: calcCcEmi },
  { slug: 'sip', title: 'SIP', subtitle: 'Estimated mutual fund SIP returns', icon: calcSip },
  { slug: 'flat-vs-reduced-rate', title: 'Flat vs Reduced Rate', subtitle: 'Compare flat rate against reducing balance', icon: calcFlatVsReduced },
  { slug: 'inflation-future-value', title: 'Inflation Future Value', subtitle: 'Future cost adjusted for inflation', icon: calcInflation },
  { slug: 'future-wealth', title: 'Future Wealth', subtitle: 'Projected wealth growth over tenure', icon: calcFutureWealth, underReview: true },
  { slug: 'retirement', title: 'Retirement', subtitle: 'Estimate retirement corpus and income', icon: calcRetirement },
  { slug: 'crorepati', title: 'Crorepati', subtitle: 'Monthly SIP needed to reach ₹ 1 Crore', icon: calcCrorepati, underReview: true }
];

/** C2: Financial Calculators (Figma 96:2) */
export function Calculators() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CALCULATORS;
    return CALCULATORS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <PhoneFrame>
      <TopBar title="Financial calculators" showBack={false} />
      <div className="header-gradient hero-header-extra">
        <div className="search-wrap">
          <img src={iconSearch} alt="" className="search-icon" width={20} height={20} />
          <input
            type="search"
            className="search-input"
            placeholder={t('Search calculators')}
            aria-label={t('Search calculators')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="phone-body screen-surface">
        <div className="calc-list">
          {filtered.map((calc) => (
            <Link key={calc.slug} to={`/customer/calculators/${calc.slug}`} className="list-card">
              <span className="icon-tile">
                <img src={calc.icon} alt="" className="icon-20" width={20} height={20} />
              </span>
              <span className="list-card__body">
                <span className="list-card__title-row">
                  <span className="choice-card__title">{t(calc.title)}</span>
                  {calc.underReview ? <DesignNote text={t('Under review')} kind="pending" /> : null}
                </span>
                <span className="quick-tile__sub">{t(calc.subtitle)}</span>
              </span>
              <img src={calcChevron} alt="" className="icon-20" width={20} height={20} />
            </Link>
          ))}
        </div>
      </div>

      <BottomNav items={CUSTOMER_NAV} />
    </PhoneFrame>
  );
}
