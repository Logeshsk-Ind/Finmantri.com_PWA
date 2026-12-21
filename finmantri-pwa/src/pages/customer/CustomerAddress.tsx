import { useEffect, useState, type FormEvent } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { fetchCustomerProfile, getCustomerProfileState, saveCustomerAddress } from '../../api/customer';
import {
  STATE_OPTIONS,
  validateAddressLine,
  validatePincode,
  validateState
} from '../../utils/profileValidation';
import secAddress from '../../assets/partner/sec-address.svg';
import { useI18n } from '../../i18n/I18nContext';

/** Customer Communication Address edit page. */
export function CustomerAddress() {
  const { t } = useI18n();
  const initial = getCustomerProfileState().address;
  const [line1, setLine1] = useState(initial.line1);
  const [area, setArea] = useState(initial.area);
  const [city, setCity] = useState(initial.city);
  const [state, setState] = useState(initial.state);
  const [pincode, setPincode] = useState(initial.pincode);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCustomerProfile().then((profile) => {
      if (!active) return;
      setLine1(profile.address.line1);
      setArea(profile.address.area);
      setCity(profile.address.city);
      setState(profile.address.state);
      setPincode(profile.address.pincode);
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load your profile.');
    });
    return () => { active = false; };
  }, []);

  const errors = {
    line1: validateAddressLine(line1),
    area: area.trim().length === 0 ? 'Area is required.' : null,
    city: city.trim().length === 0 ? 'City is required.' : null,
    state: validateState(state),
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
    setSavedMessage(null);
    try {
      const res = await saveCustomerAddress({
        line1: line1.trim(),
        area: area.trim(),
        city: city.trim(),
        state,
        pincode
      });
      setLoadError(null);
      setSavedMessage(res.message);
    } catch (error) {
      setSavedMessage(error instanceof Error ? error.message : 'Unable to save profile changes.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Communication address" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit} noValidate>
        <div className="screen-stack">
          <p className="proposal-note">
            {t('Details you enter are checked by your Relationship Manager before they are marked verified.')}
          </p>

          {savedMessage ? (
            <div className="profile-status-banner" role={loadError ? 'alert' : 'status'}>
              {t(savedMessage)}
            </div>
          ) : null}
          {loadError && !savedMessage ? (
            <div className="profile-status-banner" role="alert">{t(loadError)}</div>
          ) : null}

          <section className="surface-card">
            <div className="settings-row__left">
              <img src={secAddress} alt="" className="icon-20" width={20} height={20} />
              <h2 className="section-title">{t('Communication address')}</h2>
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ca-line1">
                {t('Address line 1')} <span className="required-star">*</span>
              </label>
              <input
                id="ca-line1"
                maxLength={100}
                className="input input--rounded"
                placeholder={t('Door no., street, building')}
                value={line1}
                aria-invalid={Boolean(touched.line1 && errors.line1)}
                aria-describedby={touched.line1 && errors.line1 ? 'ca-line1-error' : undefined}
                onChange={(e) => {
                  setSavedMessage(null);
                  setLine1(e.target.value);
                }}
                onBlur={() => markTouched('line1')}
              />
              {touched.line1 && errors.line1 ? (
                <p id="ca-line1-error" className="field-error" role="alert">{t(errors.line1)}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ca-area">
                {t('Area')} <span className="required-star">*</span>
              </label>
              <input
                id="ca-area"
                className="input input--rounded"
                placeholder={t('Enter area')}
                value={area}
                aria-invalid={Boolean(touched.area && errors.area)}
                aria-describedby={touched.area && errors.area ? 'ca-area-error' : undefined}
                onChange={(e) => {
                  setSavedMessage(null);
                  setArea(e.target.value);
                }}
                onBlur={() => markTouched('area')}
              />
              {touched.area && errors.area ? (
                <p id="ca-area-error" className="field-error" role="alert">{t(errors.area)}</p>
              ) : null}
            </div>

            <div className="two-col-row">
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ca-city">
                  {t('City')} <span className="required-star">*</span>
                </label>
                <input
                  id="ca-city"
                  className="input input--rounded"
                  placeholder={t('Enter city')}
                  value={city}
                  aria-invalid={Boolean(touched.city && errors.city)}
                  aria-describedby={touched.city && errors.city ? 'ca-city-error' : undefined}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setCity(e.target.value);
                  }}
                  onBlur={() => markTouched('city')}
                />
                {touched.city && errors.city ? (
                  <p id="ca-city-error" className="field-error" role="alert">{t(errors.city)}</p>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ca-state">
                  {t('State')} <span className="required-star">*</span>
                </label>
                <select
                  id="ca-state"
                  className="input input--rounded"
                  value={state}
                  aria-invalid={Boolean(touched.state && errors.state)}
                  aria-describedby={touched.state && errors.state ? 'ca-state-error' : undefined}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setState(e.target.value);
                  }}
                  onBlur={() => markTouched('state')}
                >
                  <option value="">{t('Select state')}</option>
                  {STATE_OPTIONS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                {touched.state && errors.state ? (
                  <p id="ca-state-error" className="field-error" role="alert">{t(errors.state)}</p>
                ) : null}
              </div>
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="ca-pin">
                {t('Pincode')} <span className="required-star">*</span>
              </label>
              <input
                id="ca-pin"
                inputMode="numeric"
                maxLength={6}
                className="input input--rounded"
                placeholder="600001"
                value={pincode}
                aria-invalid={Boolean(touched.pincode && errors.pincode)}
                aria-describedby={touched.pincode && errors.pincode ? 'ca-pin-error' : undefined}
                onChange={(e) => {
                  setSavedMessage(null);
                  setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                }}
                onBlur={() => markTouched('pincode')}
              />
              {touched.pincode && errors.pincode ? (
                <p id="ca-pin-error" className="field-error" role="alert">{t(errors.pincode)}</p>
              ) : null}
            </div>
          </section>

          <button type="submit" className="btn-primary" disabled={!isValid || submitting}>
            {t('Save')}
          </button>
        </div>
      </form>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
