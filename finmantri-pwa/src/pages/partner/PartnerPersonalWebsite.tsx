import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { mockSubmitPartnerEnquiry } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import finmantriLogo from '../../assets/auth/finmantri-logo.png';
import webAvatar from '../../assets/partner/web-avatar.svg';
import webPhone from '../../assets/partner/web-phone.svg';
import webEmail from '../../assets/partner/web-email.svg';
import webLocation from '../../assets/partner/web-location.svg';
import webAdvisor from '../../assets/partner/web-advisor.png';
import webPartner from '../../assets/partner/web-partner.png';

/** P27: Partner Personal Website (Figma 95:1467) — public page opened via /p/:code (Q5) */
export function PartnerPersonalWebsite() {
  const { t } = useI18n();
  const { code = 'FIN000001' } = useParams();
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [category, setCategory] = useState('');
  const [productType, setProductType] = useState('');
  const [subProductType, setSubProductType] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isValid =
    fullName.trim().length > 0 &&
    /^\d{10}$/.test(contactNumber) &&
    /\S+@\S+\.\S+/.test(email) &&
    /^\d{6}$/.test(pincode) &&
    category.length > 0 &&
    productType.length > 0 &&
    subProductType.length > 0 &&
    Number(loanAmount) > 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await mockSubmitPartnerEnquiry({
        partnerCode: code,
        fullName: fullName.trim(),
        contactNumber,
        email: email.trim(),
        pincode,
        category,
        productType,
        subProductType,
        loanAmount: Number(loanAmount)
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <div className="microsite-scroll">
        <header>
          <div className="microsite-logo-bar">
            <img src={finmantriLogo} alt="Finmantri" className="microsite-logo-img" />
          </div>
          <div className="microsite-sub-banner">{t('Financial Products For You')}</div>
        </header>

        <section className="microsite-hero">
          <div className="center-stack" style={{ gap: 'var(--space-1)' }}>
            <h1 className="microsite-hero__title">{t('Need help with Loan?')}</h1>
            <p className="microsite-hero__sub">{t('You are at the right place')}</p>
          </div>

          <article className="microsite-partner-card">
            <div className="microsite-partner-card__band" />
            <div className="microsite-partner-card__body">
              <div className="microsite-partner-card__avatar">
                <img src={webAvatar} alt="" className="icon-40" width={40} height={40} />
              </div>
              <div className="center-stack" style={{ gap: 'var(--space-1)' }}>
                <h2 className="section-title" style={{ textTransform: 'uppercase' }}>RAVI KUMAR</h2>
                <p className="upload-card__sub">2 Yrs of Exp</p>
              </div>
              <div className="microsite-partner-card__meta">
                <div className="partner-meta-row">
                  <img src={webPhone} alt="" className="icon-16" width={16} height={16} />
                  <span>+91 98xxxx xxxx</span>
                </div>
                <div className="partner-meta-row">
                  <img src={webEmail} alt="" className="icon-16" width={16} height={16} />
                  <span>ravi.k@finmantri.com</span>
                </div>
                <div className="partner-meta-row">
                  <img src={webLocation} alt="" className="icon-16" width={16} height={16} />
                  <span>Chennai, Tamil Nadu</span>
                </div>
              </div>
            </div>
          </article>

          <p className="microsite-hero__sub">{t('Just fill the form and we will give you a callback.')}</p>

          <div className="surface-card" style={{ width: '100%' }}>
            <h2 className="section-title">{t('Get a call back from me')}</h2>
            <form className="screen-stack screen-stack--sm" style={{ padding: 0 }} onSubmit={handleSubmit}>
              <input
                className="input input--rounded"
                aria-label={t('Full name')}
                placeholder={t('Full name')}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <input
                className="input input--rounded"
                aria-label={t('Contact number')}
                inputMode="numeric"
                maxLength={10}
                placeholder={t('Contact number')}
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
              <input
                type="email"
                className="input input--rounded"
                aria-label={t('Email address')}
                placeholder={t('Email address')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                className="input input--rounded"
                aria-label={t('Search Pincode')}
                inputMode="numeric"
                maxLength={6}
                placeholder={t('Search Pincode')}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
              <select
                className="input input--rounded"
                aria-label={t('Select the Category')}
                value={category}
                disabled
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">[OPTIONS PENDING]</option>
              </select>
              <select
                className="input input--rounded"
                aria-label={t('Select the Product Type')}
                value={productType}
                disabled
                onChange={(e) => setProductType(e.target.value)}
              >
                <option value="">[OPTIONS PENDING]</option>
              </select>
              <select
                className="input input--rounded"
                aria-label={t('Select the Sub Product Type')}
                value={subProductType}
                disabled
                onChange={(e) => setSubProductType(e.target.value)}
              >
                <option value="">[OPTIONS PENDING]</option>
              </select>
              <input
                type="number"
                inputMode="decimal"
                className="input input--rounded"
                aria-label={t('Loan amount')}
                placeholder={t('Loan amount')}
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
              />
              <div>
                <button type="submit" className="btn-microsite-apply" disabled={!isValid || submitting}>
                  {t('Apply')}
                </button>
              </div>
              {submitted && (
                <p className="upload-card__sub upload-card__sub--ok">
                  {t('Callback request submitted for partner')} {code}.
                </p>
              )}
            </form>
          </div>
        </section>

        <section className="microsite-section">
          <h2 className="microsite-section__heading">{t('Your Financial Advisor')}</h2>
          <p className="microsite-section__copy">
            I have been working in the financial industry for over 5 years and have helped many people like you to get loans and insurance.
          </p>
          <p className="microsite-section__copy">
            I get that buying financial products can be confusing, but I&apos;m here to help you buy the right one. I&apos;d love to speak to you if you need help. Just fill this form and I will give you a call.
          </p>
          <img
            src={webAdvisor}
            alt="Financial advisor consulting with a client alongside analytics charts"
            className="microsite-advisor-img"
          />
        </section>

        <section className="microsite-section microsite-section--dark">
          <div className="microsite-circle-wrap">
            <div className="microsite-circle-frame">
              <img
                src={webPartner}
                alt="Person holding a smartphone to explore financial products"
                className="microsite-circle-img"
              />
            </div>
          </div>
          <h2 className="microsite-section__heading">{t('Why Choose a Finmantri Certified Partner?')}</h2>
          <p className="microsite-section__copy">
            Work with experts who understand your needs and value your time. Get the best financial product, stay updated about the status of your product, and get it delivered to you in the shortest possible period.
          </p>
          <p className="microsite-section__copy">
            Finmantri is founded by IIT-Chennai alumni and is dedicated to creating the best financial product buying experience for you.
          </p>
        </section>

        <footer className="microsite-footer">
          <p style={{ margin: 0 }}>© 2026 Finmantri. All rights reserved.</p>
          <div className="microsite-footer__links">
            <Link to="/terms">{t('Terms of service')}</Link>
            <span aria-hidden="true">•</span>
            <Link to="/terms">{t('Privacy policy')}</Link>
          </div>
        </footer>
      </div>
    </PhoneFrame>
  );
}
