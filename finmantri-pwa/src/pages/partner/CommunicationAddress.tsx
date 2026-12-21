import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { fetchPartnerProfile, getPartnerProfileState, savePartnerAddress } from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import {
  STATE_DISTRICTS,
  STATE_OPTIONS,
  validateAddressLine,
  validateDistrict,
  validatePincode,
  validateState
} from '../../utils/profileValidation';
import secAddress from '../../assets/partner/sec-address.svg';

/** P26: Communication Address (Figma 95:1412) */
export function CommunicationAddress() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const initial = getPartnerProfileState().address;
  const [line1, setLine1] = useState(initial.line1);
  const [area, setArea] = useState(initial.area);
  const [state, setState] = useState(initial.state);
  const [district, setDistrict] = useState(initial.city);
  const [pincode, setPincode] = useState(initial.pincode);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPartnerProfile().then((profile) => {
      if (!active) return;
      setLine1(profile.address.line1);
      setArea(profile.address.area);
      setState(profile.address.state);
      setDistrict(profile.address.city);
      setPincode(profile.address.pincode);
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load your profile.');
    });
    return () => { active = false; };
  }, []);

  const districts = state ? STATE_DISTRICTS[state] ?? [] : [];

  const errors = {
    line1: validateAddressLine(line1),
    area: area.trim().length === 0 ? 'Area / Locality is required.' : null,
    state: validateState(state),
    district: validateDistrict(district),
    pincode: validatePincode(pincode)
  };

  const isValid = Object.values(errors).every((err) => err === null);

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await savePartnerAddress({
        line1: line1.trim(),
        area: area.trim(),
        city: district,
        state,
        pincode
      });
      navigate('/partner/profile');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save profile changes.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Communication address" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit} noValidate>
        <div className="screen-stack">
          {loadError ? <div className="profile-status-banner" role="alert">{t(loadError)}</div> : null}
          {saveError ? <div className="profile-status-banner" role="alert">{t(saveError)}</div> : null}
          <p className="proposal-note">
            {t('Details you enter are checked by your Relationship Manager before they are marked verified.')}
          </p>

          <section className="surface-card">
            <div className="settings-row__left">
              <img src={secAddress} alt="" className="icon-20" width={20} height={20} />
              <h2 className="section-title">{t('Communication address')}</h2>
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ad-line1">
                {t('Address line 1')} <span className="required-star">*</span>
              </label>
              <input
                id="ad-line1"
                maxLength={100}
                className="input input--rounded"
                placeholder={t('Door no., street, building')}
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                onBlur={() => markTouched('line1')}
              />
              {touched.line1 && errors.line1 ? (
                <p className="field-error" role="alert">{t(errors.line1)}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ad-area">
                {t('Area / Locality')} <span className="required-star">*</span>
              </label>
              <input
                id="ad-area"
                className="input input--rounded"
                placeholder={t('Enter area or locality')}
                value={area}
                onChange={(e) => setArea(e.target.value)}
                onBlur={() => markTouched('area')}
              />
              {touched.area && errors.area ? (
                <p className="field-error" role="alert">{t(errors.area)}</p>
              ) : null}
            </div>

            <div className="two-col-row">
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ad-state">
                  {t('State')} <span className="required-star">*</span>
                </label>
                <select
                  id="ad-state"
                  className="input input--rounded"
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    setDistrict('');
                  }}
                  onBlur={() => markTouched('state')}
                >
                  <option value="">{t('Select state')}</option>
                  {STATE_OPTIONS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                {touched.state && errors.state ? (
                  <p className="field-error" role="alert">{t(errors.state)}</p>
                ) : null}
              </div>
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ad-city">
                  {t('District')} <span className="required-star">*</span>
                </label>
                <select
                  id="ad-city"
                  className="input input--rounded"
                  value={district}
                  disabled={!state}
                  onChange={(e) => setDistrict(e.target.value)}
                  onBlur={() => markTouched('district')}
                >
                  <option value="">{t('Select district')}</option>
                  {districts.map((dist) => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
                {touched.district && errors.district ? (
                  <p className="field-error" role="alert">{t(errors.district)}</p>
                ) : null}
              </div>
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ad-pin">
                {t('Pincode')} <span className="required-star">*</span>
              </label>
              <input
                id="ad-pin"
                inputMode="numeric"
                maxLength={6}
                className="input input--rounded"
                placeholder="600001"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                onBlur={() => markTouched('pincode')}
              />
              {touched.pincode && errors.pincode ? (
                <p className="field-error" role="alert">{t(errors.pincode)}</p>
              ) : null}
            </div>
          </section>

          <button type="submit" className="btn-primary" disabled={!isValid || submitting}>
            {t('Save changes')}
          </button>
        </div>
      </form>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
