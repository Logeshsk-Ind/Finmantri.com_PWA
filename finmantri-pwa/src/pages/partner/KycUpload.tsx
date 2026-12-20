import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockUploadKyc } from '../../api/partner';
import { UPLOAD_ACCEPT_ATTR, validateUploadFile } from '../../utils/profileValidation';
import { useI18n } from '../../i18n/I18nContext';
import uploadDocPlaceholder from '../../assets/partner/upload-doc-placeholder.svg';
import uploadBadge from '../../assets/partner/upload-badge.svg';

/** P21: KYC Details Upload (Figma 97:2) */
export function KycUpload() {
  const { t } = useI18n();
  const navigate = useNavigate();
  // Real upload needs a secure design. Do not persist. Selected files stay in memory only.
  const [aadhaarFront, setAadhaarFront] = useState<File | null>(null);
  const [aadhaarBack, setAadhaarBack] = useState<File | null>(null);
  const [panCard, setPanCard] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const frontErr = errors.aadhaarFront ?? (touched.aadhaarFront ? validateUploadFile(aadhaarFront) : null);
  const backErr = errors.aadhaarBack ?? (touched.aadhaarBack ? validateUploadFile(aadhaarBack) : null);
  const panErr = errors.panCard ?? (touched.panCard ? validateUploadFile(panCard) : null);

  const isValid =
    validateUploadFile(aadhaarFront) === null &&
    validateUploadFile(aadhaarBack) === null &&
    validateUploadFile(panCard) === null;

  function handleFile(key: 'aadhaarFront' | 'aadhaarBack' | 'panCard', file: File | null, setter: (f: File | null) => void) {
    const err = validateUploadFile(file);
    setTouched((prev) => ({ ...prev, [key]: true }));
    setErrors((prev) => ({ ...prev, [key]: err }));
    setter(err === null ? file : null);
  }

  function markTouched(key: 'aadhaarFront' | 'aadhaarBack' | 'panCard') {
    setTouched((prev) => ({ ...prev, [key]: true }));
  }

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting || !aadhaarFront || !aadhaarBack || !panCard) return;
    setSubmitting(true);
    try {
      // TODO: backend (Member 1) must run the same validation before saving.
      await mockUploadKyc({
        aadhaarFrontName: aadhaarFront.name,
        aadhaarBackName: aadhaarBack.name,
        panCardName: panCard.name
      });
      navigate('/partner/profile');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="KYC details" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit} noValidate>
        <div className="screen-stack">
          <div className="field-group">
            <label className="upload-card" htmlFor="kyc-aadhaar-front">
              <input
                id="kyc-aadhaar-front"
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
            <label className="upload-card" htmlFor="kyc-aadhaar-back">
              <input
                id="kyc-aadhaar-back"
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
            {backErr ? <p className="field-error" role="alert">{backErr}</p> : null}
          </div>

          <div className="field-group">
            <label className="upload-card" htmlFor="kyc-pan">
              <input
                id="kyc-pan"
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
            {panErr ? <p className="field-error" role="alert">{panErr}</p> : null}
          </div>
        </div>
      </form>

      <div className="screen-footer">
        <button type="button" className="btn-primary" disabled={!isValid || submitting} onClick={() => void handleSubmit()}>
          {t('Submit')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
