import { Link } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { getSavedRole } from '../../api/auth';
import { DesignNote } from '../../components/DesignNote';
import { useI18n } from '../../i18n/I18nContext';
import docCheck from '../../assets/products/doc-check.svg';
import docCheckGreen from '../../assets/products/doc-check-green.svg';
import illustrationPending from '../../assets/products/illustration-pending.svg';
import benefitIcon from '../../assets/products/benefit-icon.svg';

export type ProductSection =
  | { kind: 'text'; title: string; items: string[] }
  | { kind: 'indented-list'; title: string; items: string[] }
  | { kind: 'checklist'; title: string; items: string[] }
  | { kind: 'benefit-list'; title: string; items: string[] }
  | { kind: 'highlight-list'; title: string; items: string[] }
  | { kind: 'pills'; title: string; items: string[] };

export type ProductDetailConfig = {
  title: string;
  ctaLabel: string;
  ctaTo: string;
  illustrationPending?: boolean;
  sections: ProductSection[];
};

function resolveProductSlug(partnerCtaTo: string): string {
  const query = partnerCtaTo.split('?')[1] ?? '';
  return new URLSearchParams(query).get('product') ?? '';
}

function resolveCustomerCta(partnerCtaTo: string): string {
  const product = resolveProductSlug(partnerCtaTo);
  if (product === 'saving-accounts') return '/customer/saving-account';
  if (product === 'term-life-insurance') return '/customer/insurance/term-life';
  return product ? `/customer/loans/${product}` : '/customer/loans/personal-loan';
}

// TODO: Tamil headings are draft. Reviewer to confirm.
const TRANSLATABLE_HEADINGS = new Set([
  'Product details',
  'How does it work?',
  'Required documents',
  'Terms and Conditions',
  'Easy and Fast Process',
  'Why choose instant loan?',
  'Instant cash on the go',
  'Privacy Commitment',
  'Cookie policy',
  'Simplifying Health Insurance for you and your family',
  'Disclaimer',
  'Why buy from Finmantri?',
  'Why buying car insurance is important',
  'Interpretation and Definitions',
  'Protect your most valuable asset with mortgage protection insurance',
  'Transforming for the future',
  'The digital age of customer experience'
]);

/** Shared product detail layout for PD1–PD13. */
export function ProductDetailPage({ config }: { config: ProductDetailConfig }) {
  const { t } = useI18n();
  const role = getSavedRole();
  const product = resolveProductSlug(config.ctaTo);
  // Partner applies on behalf of the customer, per the agreed rule (same form for Saving Account).
  const resolvedTo =
    product === 'demat-account'
      ? '/customer/demat-account'
      : product === 'visa-card'
        ? '/customer/cards/visa'
        : product === 'saving-accounts'
          ? '/customer/saving-account'
          : role === 'partner'
            ? config.ctaTo
            : resolveCustomerCta(config.ctaTo);

  return (
    <PhoneFrame>
      <TopBar title={config.title} />
      <div className="phone-body screen-surface">
        <div className="screen-stack screen-stack--sm">
          {config.illustrationPending ? (
            <div className="pd-illustration-placeholder">
              <img src={illustrationPending} alt="" className="icon-28" width={28} height={28} />
              <span className="pending-copy">[ILLUSTRATION PENDING]</span>
            </div>
          ) : null}

          {config.sections.map((section, idx) => (
            <section key={`${section.title}-${idx}`} className="surface-card" style={{ gap: 'var(--space-2)' }}>
              <h2 className="section-title">
                {TRANSLATABLE_HEADINGS.has(section.title) ? t(section.title) : section.title}
              </h2>

              {section.kind === 'text' &&
                section.items.map((item, i) => (
                  <p key={i} className="pending-copy">{item}</p>
                ))}

              {section.kind === 'indented-list' && (
                <ul className="pd-list">
                  {section.items.map((item, i) => (
                    <li key={i} className="pending-copy">{item}</li>
                  ))}
                </ul>
              )}

              {section.kind === 'checklist' && (
                <ul className="pd-check-list">
                  {section.items.map((item, i) => (
                    <li key={i} className="pd-check-item">
                      <img src={docCheck} alt="" className="icon-20" width={20} height={20} />
                      <span className="pending-copy">{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.kind === 'benefit-list' && (
                <ul className="pd-check-list">
                  {section.items.map((item, i) => (
                    <li key={i} className="pd-check-item">
                      <img src={benefitIcon} alt="" className="icon-20" width={20} height={20} />
                      <span className="pending-copy">{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.kind === 'highlight-list' && (
                <div className="pd-highlight-box">
                  {section.items.map((item, i) => (
                    <div key={i} className="pd-check-item">
                      <img src={docCheckGreen} alt="" className="icon-20" width={20} height={20} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}

              {section.kind === 'pills' && (
                <div className="screen-stack screen-stack--xs" style={{ gap: 'var(--space-2)' }}>
                  {section.items.map((item, i) => (
                    <div key={i} className="pd-pill-field">{item}</div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      <div className="screen-footer">
        <Link to={resolvedTo} className="btn-link-primary">{t(config.ctaLabel)}</Link>
        <DesignNote text="Button copy pending" kind="pending" />
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}

export const PRODUCT_CONFIGS: Record<string, ProductDetailConfig> = {
  'personal-loan': {
    title: 'Personal Loan',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=personal-loan',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'indented-list', title: 'How does it work?', items: ['[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]'] },
      {
        kind: 'checklist',
        title: 'Required documents',
        items: ['[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]']
      },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'car-loan': {
    title: 'Car Loan',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=car-loan',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'indented-list', title: 'Why choose instant loan?', items: ['[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]'] },
      { kind: 'text', title: 'Instant cash on the go', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'home-loan': {
    title: 'Home Loan',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=home-loan',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Privacy Commitment', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Cookie policy', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'business-loan': {
    title: 'Business Loan',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=business-loan',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'How does it work?', items: ['[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]'] },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'education-loan': {
    title: 'Education Loan',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=education-loan',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      {
        kind: 'highlight-list',
        title: 'How does it work?',
        items: [
          '[LOAN AMOUNT: CONTENT PENDING]',
          '[INTEREST RATE: CONTENT PENDING]',
          '[FINANCE: CONTENT PENDING]',
          '[SANCTION TIME: CONTENT PENDING]'
        ]
      },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'gold-loan': {
    title: 'Gold Loan',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=gold-loan',
    sections: [
      { kind: 'indented-list', title: 'Product details', items: ['[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]'] },
      { kind: 'text', title: 'How does it work?', items: ['[CONTENT PENDING]'] },
      {
        kind: 'indented-list',
        title: 'Easy and Fast Process',
        items: ['[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]']
      },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'saving-accounts': {
    title: 'Saving Accounts',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=saving-accounts',
    sections: [
      { kind: 'pills', title: 'Product details', items: ['[FIELD 1 PENDING]', '[FIELD 2 PENDING]', '[FIELD 3 PENDING]'] },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'visa-card': {
    title: 'Visa Card',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=visa-card',
    sections: [
      {
        kind: 'pills',
        title: 'Product details',
        items: ['[CARD FEATURE 1 PENDING]', '[CARD FEATURE 2 PENDING]', '[CARD FEATURE 3 PENDING]']
      },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'demat-account': {
    title: 'Demat Account',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=demat-account',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'health-insurance': {
    title: 'Health Insurance',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=health-insurance',
    illustrationPending: true,
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Simplifying Health Insurance for you and your family', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Disclaimer', items: ['[CONTENT PENDING]'] },
      {
        kind: 'indented-list',
        title: 'Why buy from Finmantri?',
        items: [
          '[BENEFIT CLAIMS PENDING: proof required]',
          '[BENEFIT CLAIMS PENDING: proof required]',
          '[BENEFIT CLAIMS PENDING: proof required]',
          '[BENEFIT CLAIMS PENDING: proof required]'
        ]
      },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'vehicle-insurance': {
    title: 'Vehicle Insurance',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=vehicle-insurance',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Why buying car insurance is important', items: ['[CONTENT PENDING]'] },
      {
        kind: 'benefit-list',
        title: 'Amazing discounts on [INSURER NAME PENDING]',
        items: ['[BENEFIT PENDING]', '[BENEFIT PENDING]', '[BENEFIT PENDING]', '[BENEFIT PENDING]']
      },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'home-insurance': {
    title: 'Home Insurance',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=home-insurance',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Protect your most valuable asset with mortgage protection insurance', items: ['[CONTENT PENDING]'] },
      { kind: 'indented-list', title: 'Interpretation and Definitions', items: ['[CONTENT PENDING]', '[CONTENT PENDING]', '[CONTENT PENDING]'] },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  },
  'term-life-insurance': {
    title: 'Term Life Insurance',
    ctaLabel: 'Add lead',
    ctaTo: '/partner/lead-form?product=term-life-insurance',
    sections: [
      { kind: 'text', title: 'Product details', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Transforming for the future', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'The digital age of customer experience', items: ['[CONTENT PENDING]'] },
      { kind: 'text', title: 'Terms and Conditions', items: ['[CONTENT PENDING]'] }
    ]
  }
};
