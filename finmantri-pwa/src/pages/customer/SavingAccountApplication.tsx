import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { getSavedRole } from '../../api/auth';
import { mockSubmitSavingAccountApplication } from '../../api/customer';
import {
  UPLOAD_ACCEPT_ATTR,
  validateAddressLine,
  validateEmail,
  validateMobile,
  validatePan,
  validatePincode,
  validateUploadFile
} from '../../utils/profileValidation';
import uploadDocPlaceholder from '../../assets/partner/upload-doc-placeholder.svg';
import uploadBadge from '../../assets/partner/upload-badge.svg';
import { useI18n } from '../../i18n/I18nContext';
import { formatInr, parseMoney } from '../../utils/calculators';

// TODO: Mock API. Shape to be confirmed by the contract from Member 1 / Member 2.
// TODO: Mind map said KYC deferred to first payout. Owner confirmed KYC is required for saving accounts. Update the mind map.
// TODO: Demat specific fields may be needed after owner confirmation.
// Partner applies on behalf of the customer, per the agreed rule (same form).

const NAME_LETTERS_SPACES_REGEX = /^[A-Za-z ]+$/;

function validateSavingFullName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 3) return 'Full name must be at least 3 characters.';
  if (!NAME_LETTERS_SPACES_REGEX.test(trimmed)) return 'Use letters and spaces only.';
  return null;
}

function parseStrictDob(value: string): Date | null {
  const trimmed = value.trim();
  let year: number;
  let month: number;
  let day: number;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  const dmyMatch = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(trimmed);

  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else {
    return null;
  }

  const dob = new Date(year, month - 1, day);
  if (
    dob.getFullYear() !== year ||
    dob.getMonth() !== month - 1 ||
    dob.getDate() !== day
  ) {
    return null;
  }
  return dob;
}

function validateAge18(value: string): string | null {
  if (!value.trim()) return 'Date of birth is required.';
  const dob = parseStrictDob(value);
  if (!dob) return 'Enter a valid date of birth.';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  if (age < 18) return 'Applicant must be 18 or older.';
  return null;
}

const STEP1_FIELD_IDS: Record<string, string> = {
  fullName: 'sa-name',
  dob: 'sa-dob',
  mobile: 'sa-mobile',
  email: 'sa-email',
  pincode: 'sa-pin',
  addressLine1: 'sa-addr'
};

type Step = 1 | 2 | 3 | 4;

export type ApplicationProduct = 'saving' | 'demat' | 'visa';

/** Saving Account, Demat Account (3-step), and Visa Card (4-step) application. */
export function SavingAccountApplication({ product = 'saving' }: { product?: ApplicationProduct }) {
  const isDemat = product === 'demat';
  const isVisa = product === 'visa';
  const kycStep: Step = isVisa ? 3 : 2;
  const reviewStep: Step = isVisa ? 4 : 3;
  const navigate = useNavigate();
  const { t } = useI18n();
  const role = getSavedRole();
  const leadSource = role === 'partner' ? 'Applied by partner' : 'Self-applied';

  const [step, setStep] = useState<Step>(1);

  // Step 1: Account details
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelationship, setNomineeRelationship] = useState('');
  // TODO: Broker list pending owner confirmation.
  const [broker, setBroker] = useState('');

  // Visa Step 2: Income and employment
  // TODO: Once owner confirms the options, make these required and enable them.
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [cardType, setCardType] = useState('');

  // Step 2: KYC (Real upload needs a secure design. Do not persist. Files stay in memory only.)
  const [panNumber, setPanNumber] = useState('');
  const [aadhaarFront, setAadhaarFront] = useState<File | null>(null);
  const [aadhaarBack, setAadhaarBack] = useState<File | null>(null);
  const [panCard, setPanCard] = useState<File | null>(null);
  const [fileErrors, setFileErrors] = useState<Record<string, string | null>>({});

  // Step 3: Consent & submit
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const step1Errors = {
    fullName: validateSavingFullName(fullName),
    dob: validateAge18(dob),
    mobile: validateMobile(mobile, true),
    email: validateEmail(email),
    pincode: validatePincode(pincode),
    addressLine1: validateAddressLine(addressLine1)
  };
  const step1Valid = Object.values(step1Errors).every((e) => e === null);

  const parsedMonthlyIncome = parseMoney(monthlyIncome);
  const monthlyIncomeError =
    !Number.isFinite(parsedMonthlyIncome) || parsedMonthlyIncome <= 0
      ? 'visa.monthlyIncome.error'
      : null;
  // Employment type and Card type are optional and disabled until owner confirms options.
  const incomeStepValid = monthlyIncomeError === null;

  const panErr = validatePan(panNumber);
  const frontErr = fileErrors.aadhaarFront ?? (touched.aadhaarFront ? validateUploadFile(aadhaarFront) : null);
  const backErr = fileErrors.aadhaarBack ?? (touched.aadhaarBack ? validateUploadFile(aadhaarBack) : null);
  const panFileErr = fileErrors.panCard ?? (touched.panCard ? validateUploadFile(panCard) : null);
  const kycStepValid =
    panErr === null &&
    validateUploadFile(aadhaarFront) === null &&
    validateUploadFile(aadhaarBack) === null &&
    validateUploadFile(panCard) === null;

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleFile(
    key: 'aadhaarFront' | 'aadhaarBack' | 'panCard',
    file: File | null,
    setter: (f: File | null) => void
  ) {
    // Real upload needs a secure design. Do not persist.
    const err = validateUploadFile(file);
    markTouched(key);
    setFileErrors((prev) => ({ ...prev, [key]: err }));
    setter(err === null ? file : null);
  }

  function handleNextStep1() {
    if (step1Valid) {
      setStep(2);
      return;
    }
    setTouched((prev) => ({
      ...prev,
      fullName: true,
      dob: true,
      mobile: true,
      email: true,
      pincode: true,
      addressLine1: true
    }));
    const firstInvalidKey = Object.keys(STEP1_FIELD_IDS).find(
      (key) => step1Errors[key as keyof typeof step1Errors] !== null
    );
    if (firstInvalidKey) {
      document.getElementById(STEP1_FIELD_IDS[firstInvalidKey])?.focus();
    }
  }

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (step === 1) {
      handleNextStep1();
      return;
    }
    if (isVisa && step === 2) {
      if (incomeStepValid) setStep(3);
      return;
    }
    if (step === kycStep) {
      if (kycStepValid) setStep(reviewStep);
      return;
    }
    if (
      !step1Valid ||
      (isVisa && !incomeStepValid) ||
      !kycStepValid ||
      !consent ||
      submitting ||
      !aadhaarFront ||
      !aadhaarBack ||
      !panCard
    ) {
      return;
    }
    setSubmitting(true);
    try {
      // TODO: Mock API. Shape to be confirmed by the contract from Member 1 / Member 2.
      const res = await mockSubmitSavingAccountApplication({
        product,
        broker: isDemat ? broker : undefined,
        monthlyIncome: isVisa ? parsedMonthlyIncome : undefined,
        employmentType: isVisa ? employmentType : undefined,
        cardType: isVisa ? cardType : undefined,
        fullName: fullName.trim(),
        dob,
        mobile: mobile.trim(),
        email: email.trim(),
        pincode: pincode.trim(),
        addressLine1: addressLine1.trim(),
        nomineeName: nomineeName.trim(),
        nomineeRelationship,
        panNumber: panNumber.trim().toUpperCase(),
        aadhaarFrontName: aadhaarFront.name,
        aadhaarBackName: aadhaarBack.name,
        panCardName: panCard.name,
        leadSource,
        consentAccepted: consent
      });
      navigate('/customer/dashboard', { state: { submittedRef: res.ref } });
    } finally {
      setSubmitting(false);
    }
  }

  const pageTitle = isDemat
    ? 'demat.application.title'
    : isVisa
      ? 'visa.application.title'
      : step === 1
        ? 'Account details'
        : step === 2
          ? 'KYC details'
          : 'Review and submit';

  return (
    <PhoneFrame>
      <TopBar title={pageTitle} />
      <form className="phone-body screen-surface" onSubmit={handleSubmit} noValidate>
        <div className="screen-stack screen-stack--sm">
          {step === 1 ? (
            <>
              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-name">
                  {t('Full name')} <span className="required-star">*</span>
                </label>
                <input
                  id="sa-name"
                  className="input input--rounded"
                  value={fullName}
                  aria-invalid={Boolean(touched.fullName && step1Errors.fullName)}
                  aria-describedby={touched.fullName && step1Errors.fullName ? 'sa-name-err' : undefined}
                  onChange={(e) => setFullName(e.target.value)}
                  onBlur={() => markTouched('fullName')}
                />
                {touched.fullName && step1Errors.fullName ? (
                  <p id="sa-name-err" className="field-error" role="alert">{t(step1Errors.fullName)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-dob">
                  {t('Date of birth')} <span className="required-star">*</span>
                </label>
                <input
                  id="sa-dob"
                  type="date"
                  className="input input--rounded"
                  value={dob}
                  aria-invalid={Boolean(touched.dob && step1Errors.dob)}
                  aria-describedby={touched.dob && step1Errors.dob ? 'sa-dob-err' : undefined}
                  onChange={(e) => setDob(e.target.value)}
                  onBlur={() => markTouched('dob')}
                />
                {touched.dob && step1Errors.dob ? (
                  <p id="sa-dob-err" className="field-error" role="alert">{t(step1Errors.dob)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-mobile">
                  {t('Mobile')} <span className="required-star">*</span>
                </label>
                <input
                  id="sa-mobile"
                  inputMode="numeric"
                  maxLength={10}
                  className="input input--rounded"
                  placeholder="98xxxxxxxx"
                  value={mobile}
                  aria-invalid={Boolean(touched.mobile && step1Errors.mobile)}
                  aria-describedby={touched.mobile && step1Errors.mobile ? 'sa-mobile-err' : undefined}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => markTouched('mobile')}
                />
                {touched.mobile && step1Errors.mobile ? (
                  <p id="sa-mobile-err" className="field-error" role="alert">{t(step1Errors.mobile)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-email">
                  {t('Email')} <span className="required-star">*</span>
                </label>
                <input
                  id="sa-email"
                  type="email"
                  className="input input--rounded"
                  placeholder="name@example.com"
                  value={email}
                  aria-invalid={Boolean(touched.email && step1Errors.email)}
                  aria-describedby={touched.email && step1Errors.email ? 'sa-email-err' : undefined}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => markTouched('email')}
                />
                {touched.email && step1Errors.email ? (
                  <p id="sa-email-err" className="field-error" role="alert">{t(step1Errors.email)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-pin">
                  {t('Pincode')} <span className="required-star">*</span>
                </label>
                <input
                  id="sa-pin"
                  inputMode="numeric"
                  maxLength={6}
                  className="input input--rounded"
                  placeholder="600001"
                  value={pincode}
                  aria-invalid={Boolean(touched.pincode && step1Errors.pincode)}
                  aria-describedby={touched.pincode && step1Errors.pincode ? 'sa-pin-err' : undefined}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  onBlur={() => markTouched('pincode')}
                />
                {touched.pincode && step1Errors.pincode ? (
                  <p id="sa-pin-err" className="field-error" role="alert">{t(step1Errors.pincode)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-addr">
                  {t('Address line 1')} <span className="required-star">*</span>
                </label>
                <input
                  id="sa-addr"
                  maxLength={100}
                  className="input input--rounded"
                  placeholder={t('Door no., street, building')}
                  value={addressLine1}
                  aria-invalid={Boolean(touched.addressLine1 && step1Errors.addressLine1)}
                  aria-describedby={touched.addressLine1 && step1Errors.addressLine1 ? 'sa-addr-err' : undefined}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  onBlur={() => markTouched('addressLine1')}
                />
                {touched.addressLine1 && step1Errors.addressLine1 ? (
                  <p id="sa-addr-err" className="field-error" role="alert">{t(step1Errors.addressLine1)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-nom-name">{t('Nominee name')}</label>
                <input
                  id="sa-nom-name"
                  className="input input--rounded"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-nom-rel">{t('Nominee relationship')}</label>
                {/* Proposed options. Owner to confirm. */}
                <select
                  id="sa-nom-rel"
                  className="input input--rounded"
                  value={nomineeRelationship}
                  onChange={(e) => setNomineeRelationship(e.target.value)}
                >
                  <option value="">{t('Select relationship')}</option>
                  <option value="Spouse">{t('Spouse')}</option>
                  <option value="Parent">{t('Parent')}</option>
                  <option value="Child">{t('Child')}</option>
                  <option value="Sibling">{t('Sibling')}</option>
                  <option value="Other">{t('Other')}</option>
                </select>
                <DesignNote text="[PROPOSAL] Options not yet confirmed by owner." kind="proposal" />
              </div>

              {isDemat ? (
                <div className="field-group">
                  <label className="field-label-tight" htmlFor="sa-broker">
                    {t('demat.broker.label')}
                  </label>
                  {/* TODO: Broker list pending owner confirmation. */}
                  <select
                    id="sa-broker"
                    className="input input--rounded"
                    value={broker}
                    onChange={(e) => setBroker(e.target.value)}
                  >
                    <option value="">[OPTIONS PENDING]</option>
                  </select>
                </div>
              ) : null}
            </>
          ) : null}

          {isVisa && step === 2 ? (
            <>
              <h2 className="section-title">{t('visa.step.income')}</h2>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="vc-income">
                  {t('Monthly income')} <span className="required-star">*</span>
                </label>
                <div className="input-affix-wrap">
                  <span className="input-affix-left">₹</span>
                  <input
                    id="vc-income"
                    type="text"
                    inputMode="decimal"
                    className="input input--rounded input--pl-currency"
                    placeholder="0.00"
                    value={monthlyIncome}
                    aria-invalid={Boolean(touched.monthlyIncome && monthlyIncomeError)}
                    aria-describedby={touched.monthlyIncome && monthlyIncomeError ? 'vc-income-err' : undefined}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    onBlur={() => markTouched('monthlyIncome')}
                  />
                </div>
                {touched.monthlyIncome && monthlyIncomeError ? (
                  <p id="vc-income-err" className="field-error" role="alert">{t(monthlyIncomeError)}</p>
                ) : null}
              </div>

              {/* TODO: Once owner confirms the options, make these required and enable them. */}
              <div className="field-group">
                <label className="field-label-tight" htmlFor="vc-emp">
                  {t('visa.employmentType.label')}
                </label>
                <select
                  id="vc-emp"
                  className="input input--rounded"
                  value={employmentType}
                  disabled
                  onChange={(e) => setEmploymentType(e.target.value)}
                >
                  <option value="">[OPTIONS PENDING]</option>
                </select>
              </div>

              <div className="field-group">
                <label className="field-label-tight" htmlFor="vc-card-type">
                  {t('visa.cardType.label')}
                </label>
                <select
                  id="vc-card-type"
                  className="input input--rounded"
                  value={cardType}
                  disabled
                  onChange={(e) => setCardType(e.target.value)}
                >
                  <option value="">[OPTIONS PENDING]</option>
                </select>
                <DesignNote text="Card types pending owner confirmation." kind="pending" />
              </div>

              <button type="button" className="text-link-btn" onClick={() => setStep(1)}>
                {t('Back to account details')}
              </button>
            </>
          ) : null}

          {step === kycStep ? (
            <>
              <div className="field-group">
                <label className="field-label-tight" htmlFor="sa-pan-no">
                  {t('PAN number')} <span className="required-star">*</span>
                </label>
                <input
                  id="sa-pan-no"
                  maxLength={10}
                  className="input input--rounded input--mono"
                  placeholder="ABCDE1234F"
                  value={panNumber}
                  aria-invalid={Boolean(touched.panNumber && panErr)}
                  aria-describedby={touched.panNumber && panErr ? 'sa-pan-err' : undefined}
                  onChange={(e) => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))}
                  onBlur={() => markTouched('panNumber')}
                />
                {touched.panNumber && panErr ? (
                  <p id="sa-pan-err" className="field-error" role="alert">{t(panErr)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="upload-card" htmlFor="sa-aadhaar-front">
                  <input
                    id="sa-aadhaar-front"
                    type="file"
                    accept={UPLOAD_ACCEPT_ATTR}
                    className="upload-input-hidden"
                    onChange={(e) => handleFile('aadhaarFront', e.target.files?.[0] ?? null, setAadhaarFront)}
                    onBlur={() => markTouched('aadhaarFront')}
                  />
                  <div className="upload-card__text">
                    <p className="upload-card__title">
                      {t('Aadhaar front')}<span className="required-star">*</span>
                    </p>
                    <p className={`upload-card__sub${aadhaarFront ? ' upload-card__sub--ok' : ''}`}>
                      {aadhaarFront ? aadhaarFront.name : t('Tap to upload image')}
                    </p>
                  </div>
                  <div className="upload-thumb" aria-hidden="true">
                    <img src={uploadDocPlaceholder} alt="" className="icon-36" width={36} height={36} />
                    <span className="upload-thumb__badge">
                      <img src={uploadBadge} alt="" className="icon-16" width={16} height={16} />
                    </span>
                  </div>
                </label>
                {frontErr ? <p className="field-error" role="alert">{t(frontErr)}</p> : null}
              </div>

              <div className="field-group">
                <label className="upload-card" htmlFor="sa-aadhaar-back">
                  <input
                    id="sa-aadhaar-back"
                    type="file"
                    accept={UPLOAD_ACCEPT_ATTR}
                    className="upload-input-hidden"
                    onChange={(e) => handleFile('aadhaarBack', e.target.files?.[0] ?? null, setAadhaarBack)}
                    onBlur={() => markTouched('aadhaarBack')}
                  />
                  <div className="upload-card__text">
                    <p className="upload-card__title">
                      {t('Aadhaar back')}<span className="required-star">*</span>
                    </p>
                    <p className={`upload-card__sub${aadhaarBack ? ' upload-card__sub--ok' : ''}`}>
                      {aadhaarBack ? aadhaarBack.name : t('Tap to upload image')}
                    </p>
                  </div>
                  <div className="upload-thumb" aria-hidden="true">
                    <img src={uploadDocPlaceholder} alt="" className="icon-36" width={36} height={36} />
                    <span className="upload-thumb__badge">
                      <img src={uploadBadge} alt="" className="icon-16" width={16} height={16} />
                    </span>
                  </div>
                </label>
                {backErr ? <p className="field-error" role="alert">{t(backErr)}</p> : null}
              </div>

              <div className="field-group">
                <label className="upload-card" htmlFor="sa-pan-card">
                  <input
                    id="sa-pan-card"
                    type="file"
                    accept={UPLOAD_ACCEPT_ATTR}
                    className="upload-input-hidden"
                    onChange={(e) => handleFile('panCard', e.target.files?.[0] ?? null, setPanCard)}
                    onBlur={() => markTouched('panCard')}
                  />
                  <div className="upload-card__text">
                    <p className="upload-card__title">
                      {t('PAN card')}<span className="required-star">*</span>
                    </p>
                    <p className={`upload-card__sub${panCard ? ' upload-card__sub--ok' : ''}`}>
                      {panCard ? panCard.name : t('Tap to upload image')}
                    </p>
                  </div>
                  <div className="upload-thumb" aria-hidden="true">
                    <img src={uploadDocPlaceholder} alt="" className="icon-36" width={36} height={36} />
                    <span className="upload-thumb__badge">
                      <img src={uploadBadge} alt="" className="icon-16" width={16} height={16} />
                    </span>
                  </div>
                </label>
                {panFileErr ? <p className="field-error" role="alert">{t(panFileErr)}</p> : null}
              </div>

              <button type="button" className="text-link-btn" onClick={() => setStep(isVisa ? 2 : 1)}>
                {isVisa ? t('visa.backToIncome') : t('Back to account details')}
              </button>
            </>
          ) : null}

          {step === reviewStep ? (
            <>
              <section className="surface-card">
                <h2 className="section-title">{t('Account details')}</h2>
                <div className="kv-list">
                  {isDemat ? (
                    <div className="kv-row">
                      <span className="kv-row__value">{t('demat.review.product')}</span>
                    </div>
                  ) : null}
                  {isVisa ? (
                    <div className="kv-row">
                      <span className="kv-row__value">{t('visa.review.product')}</span>
                    </div>
                  ) : null}
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Full name')}</span>
                    <span className="kv-row__value">{fullName.trim()}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Date of birth')}</span>
                    <span className="kv-row__value">{dob}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Mobile')}</span>
                    <span className="kv-row__value">{mobile}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Email')}</span>
                    <span className="kv-row__value">{email.trim()}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Pincode')}</span>
                    <span className="kv-row__value">{pincode}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Address line 1')}</span>
                    <span className="kv-row__value">{addressLine1.trim()}</span>
                  </div>
                  {nomineeName.trim() ? (
                    <div className="kv-row">
                      <span className="kv-row__label">{t('Nominee name')}</span>
                      <span className="kv-row__value">{nomineeName.trim()}</span>
                    </div>
                  ) : null}
                  {nomineeRelationship ? (
                    <div className="kv-row">
                      <span className="kv-row__label">{t('Nominee relationship')}</span>
                      <span className="kv-row__value">{nomineeRelationship}</span>
                    </div>
                  ) : null}
                </div>
              </section>

              <section className="surface-card">
                <h2 className="section-title">{t('KYC files')}</h2>
                <div className="kv-list">
                  {isVisa ? (
                    <div className="kv-row">
                      <span className="kv-row__label">{t('Monthly income')}</span>
                      <span className="kv-row__value">{formatInr(parsedMonthlyIncome)}</span>
                    </div>
                  ) : null}
                  <div className="kv-row">
                    <span className="kv-row__label">{t('PAN number')}</span>
                    <span className="kv-row__value">{panNumber.trim().toUpperCase()}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Aadhaar front')}</span>
                    <span className="kv-row__value">{aadhaarFront?.name ?? ''}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('Aadhaar back')}</span>
                    <span className="kv-row__value">{aadhaarBack?.name ?? ''}</span>
                  </div>
                  <div className="kv-row">
                    <span className="kv-row__label">{t('PAN card')}</span>
                    <span className="kv-row__value">{panCard?.name ?? ''}</span>
                  </div>
                </div>
              </section>

              <label className="consent-row">
                <input
                  type="checkbox"
                  className="checkbox-input"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  {t('I agree that Finmantri and its partners can check my details for this application.')}
                </span>
              </label>
              <div>
                <DesignNote text="Legal review pending" kind="pending" />
              </div>

              <button type="button" className="text-link-btn" onClick={() => setStep(kycStep)}>
                {t('Back to KYC details')}
              </button>
            </>
          ) : null}
        </div>
      </form>

      <div className="screen-footer">
        {step === 1 ? (
          <button
            type="button"
            className="btn-primary"
            aria-disabled={!step1Valid}
            style={
              !step1Valid
                ? { background: 'var(--color-disabled-bg)', color: 'var(--color-disabled-text)', cursor: 'not-allowed' }
                : undefined
            }
            onClick={handleNextStep1}
          >
            {t('Next')}
          </button>
        ) : isVisa && step === 2 ? (
          <button type="button" className="btn-primary" disabled={!incomeStepValid} onClick={() => setStep(3)}>
            {t('Next')}
          </button>
        ) : step === kycStep ? (
          <button type="button" className="btn-primary" disabled={!kycStepValid} onClick={() => setStep(reviewStep)}>
            {t('Next')}
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary"
            disabled={!consent || submitting}
            onClick={() => void handleSubmit()}
          >
            {t('Submit application')}
          </button>
        )}
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
