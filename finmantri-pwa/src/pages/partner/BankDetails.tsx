import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockVerifyBankDetails } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import {
  UPLOAD_ACCEPT_ATTR,
  validateAccountHolderName,
  validateAccountNumber,
  validateIfsc,
  validatePan,
  validateUploadFile
} from '../../utils/profileValidation';
import uploadDocPlaceholder from '../../assets/partner/upload-doc-placeholder.svg';
import uploadBadge from '../../assets/partner/upload-badge.svg';

/** P22: Bank Details (Figma 97:54) */
export function BankDetails() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [chequeLeaf, setChequeLeaf] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const errors = {
    accountHolderName: validateAccountHolderName(accountHolderName),
    accountNumber: validateAccountNumber(accountNumber),
    ifscCode: validateIfsc(ifscCode),
    panNumber: validatePan(panNumber),
    chequeLeaf: fileError ?? (touched.chequeLeaf ? validateUploadFile(chequeLeaf) : null)
  };

  const isValid =
    errors.accountHolderName === null &&
    errors.accountNumber === null &&
    errors.ifscCode === null &&
    errors.panNumber === null &&
    validateUploadFile(chequeLeaf) === null;

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleFile(file: File | null) {
    const err = validateUploadFile(file);
    markTouched('chequeLeaf');
    setFileError(err);
    setChequeLeaf(err === null ? file : null);
  }

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting || !chequeLeaf) return;
    setSubmitting(true);
    try {
      // TODO: backend (Member 1) must run the same validation before saving.
      await mockVerifyBankDetails({
        accountHolderName: accountHolderName.trim(),
        accountNumber,
        ifscCode,
        panNumber,
        chequeLeafName: chequeLeaf.name
      });
      navigate('/partner/profile');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Bank details" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit} noValidate>
        <div className="screen-stack screen-stack--sm">
          <div className="field-group">
            <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bank-holder">
              {t('Account holder name')} <span className="required-star">*</span>
            </label>
            <input
              id="bank-holder"
              className="input input--rounded"
              placeholder={t('Name')}
              value={accountHolderName}
              onChange={(e) => setAccountHolderName(e.target.value)}
              onBlur={() => markTouched('accountHolderName')}
            />
            {touched.accountHolderName && errors.accountHolderName ? (
              <p className="field-error" role="alert">{t(errors.accountHolderName)}</p>
            ) : null}
          </div>

          <div className="field-group">
            <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bank-account">
              {t('Account number')} <span className="required-star">*</span>
            </label>
            <input
              id="bank-account"
              inputMode="numeric"
              maxLength={18}
              className="input input--rounded"
              placeholder={t('Enter Bank Account Number')}
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 18))}
              onBlur={() => markTouched('accountNumber')}
            />
            {touched.accountNumber && errors.accountNumber ? (
              <p className="field-error" role="alert">{t(errors.accountNumber)}</p>
            ) : null}
          </div>

          <div className="field-group">
            <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bank-ifsc">
              {t('IFSC code')} <span className="required-star">*</span>
            </label>
            <input
              id="bank-ifsc"
              maxLength={11}
              className="input input--rounded input--mono"
              placeholder={t('IFSC CODE')}
              value={ifscCode}
              onChange={(e) => setIfscCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11))}
              onBlur={() => markTouched('ifscCode')}
            />
            {touched.ifscCode && errors.ifscCode ? (
              <p className="field-error" role="alert">{t(errors.ifscCode)}</p>
            ) : null}
          </div>

          <div className="field-group">
            <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bank-pan">
              {t('PAN number')} <span className="required-star">*</span>
            </label>
            <input
              id="bank-pan"
              maxLength={10}
              className="input input--rounded input--mono"
              placeholder={t('PAN NUMBER')}
              value={panNumber}
              onChange={(e) => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))}
              onBlur={() => markTouched('panNumber')}
            />
            {touched.panNumber && errors.panNumber ? (
              <p className="field-error" role="alert">{t(errors.panNumber)}</p>
            ) : null}
          </div>

          <div className="field-group">
            <label className="upload-card" htmlFor="bank-cheque">
              <input
                id="bank-cheque"
                type="file"
                accept={UPLOAD_ACCEPT_ATTR}
                className="upload-input-hidden"
                onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                onBlur={() => markTouched('chequeLeaf')}
              />
              <div className="upload-card__text">
                <p className="upload-card__title upload-card__title--sm">
                  {t('Upload passbook or canceled cheque leaf')}<span className="required-star">*</span>
                </p>
                <p className={`upload-card__sub${chequeLeaf ? ' upload-card__sub--ok' : ''}`}>
                  {chequeLeaf ? chequeLeaf.name : t('Tap to upload image')}
                </p>
              </div>
              <div className="upload-thumb" aria-hidden="true">
                <img src={uploadDocPlaceholder} alt="" className="icon-36" width={36} height={36} />
                <span className="upload-thumb__badge">
                  <img src={uploadBadge} alt="" className="icon-16" width={16} height={16} />
                </span>
              </div>
            </label>
            {errors.chequeLeaf ? <p className="field-error" role="alert">{t(errors.chequeLeaf)}</p> : null}
          </div>

          <button type="submit" className="btn-primary" disabled={!isValid || submitting}>
            {t('Verify')}
          </button>
        </div>
      </form>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
