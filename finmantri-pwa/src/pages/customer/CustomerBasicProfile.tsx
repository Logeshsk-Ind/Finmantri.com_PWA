import { useEffect, useState, type FormEvent } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { getSavedMobile } from '../../api/auth';
import { fetchCustomerProfile, getCustomerProfileState, saveCustomerBasicProfile } from '../../api/customer';
import {
  validateAlternateMobile,
  validateEmail,
  validateFullName,
  validateMobile
} from '../../utils/profileValidation';
import secUser from '../../assets/partner/sec-user.svg';
import { useI18n } from '../../i18n/I18nContext';

/** Customer Basic Profile edit page (no Occupation or Experience — partner-only). */
export function CustomerBasicProfile() {
  const { t } = useI18n();
  const initial = getCustomerProfileState().basic;
  const [fullName, setFullName] = useState(initial.fullName);
  const [email, setEmail] = useState(initial.email);
  const [mobile, setMobile] = useState(() => initial.mobile || getSavedMobile());
  const [alternateMobile, setAlternateMobile] = useState(initial.alternateMobile);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCustomerProfile().then((profile) => {
      if (!active) return;
      setFullName(profile.basic.fullName);
      setEmail(profile.basic.email);
      setMobile(profile.basic.mobile || getSavedMobile());
      setAlternateMobile(profile.basic.alternateMobile);
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load your profile.');
    });
    return () => { active = false; };
  }, []);

  const errors = {
    fullName: validateFullName(fullName),
    email: validateEmail(email),
    mobile: validateMobile(mobile, true),
    alternateMobile: validateAlternateMobile(alternateMobile, mobile)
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
      const res = await saveCustomerBasicProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        alternateMobile: alternateMobile.trim()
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
      <TopBar title="Basic profile information" />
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
              <img src={secUser} alt="" className="icon-20" width={20} height={20} />
              <h2 className="section-title">{t('Basic profile information')}</h2>
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="cp-name">
                {t('Full name')} <span className="required-star">*</span>
              </label>
              <input
                id="cp-name"
                className="input input--rounded"
                value={fullName}
                aria-invalid={Boolean(touched.fullName && errors.fullName)}
                aria-describedby={touched.fullName && errors.fullName ? 'cp-name-error' : undefined}
                onChange={(e) => {
                  setSavedMessage(null);
                  setFullName(e.target.value);
                }}
                onBlur={() => markTouched('fullName')}
              />
              {touched.fullName && errors.fullName ? (
                <p id="cp-name-error" className="field-error" role="alert">{t(errors.fullName)}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="cp-email">
                {t('Email')} <span className="required-star">*</span>
              </label>
              <input
                id="cp-email"
                type="email"
                className="input input--rounded"
                value={email}
                aria-invalid={Boolean(touched.email && errors.email)}
                aria-describedby={touched.email && errors.email ? 'cp-email-error' : undefined}
                onChange={(e) => {
                  setSavedMessage(null);
                  setEmail(e.target.value);
                }}
                onBlur={() => markTouched('email')}
              />
              {touched.email && errors.email ? (
                <p id="cp-email-error" className="field-error" role="alert">{t(errors.email)}</p>
              ) : null}
            </div>

            <div className="two-col-row">
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="cp-mob">
                  {t('Mobile number')} <span className="required-star">*</span>
                </label>
                <input
                  id="cp-mob"
                  inputMode="numeric"
                  maxLength={10}
                  className="input input--rounded"
                  placeholder="98xxxxxxxx"
                  value={mobile}
                  aria-invalid={Boolean(touched.mobile && errors.mobile)}
                  aria-describedby={touched.mobile && errors.mobile ? 'cp-mob-error' : undefined}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                  }}
                  onBlur={() => markTouched('mobile')}
                />
                {touched.mobile && errors.mobile ? (
                  <p id="cp-mob-error" className="field-error" role="alert">{t(errors.mobile)}</p>
                ) : null}
              </div>
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="cp-alt">
                  {t('Alternate mobile')}
                </label>
                <input
                  id="cp-alt"
                  inputMode="numeric"
                  maxLength={10}
                  className="input input--rounded"
                  placeholder="98xxxxxxxx"
                  value={alternateMobile}
                  aria-invalid={Boolean(touched.alternateMobile && errors.alternateMobile)}
                  aria-describedby={touched.alternateMobile && errors.alternateMobile ? 'cp-alt-error' : undefined}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setAlternateMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                  }}
                  onBlur={() => markTouched('alternateMobile')}
                />
                {touched.alternateMobile && errors.alternateMobile ? (
                  <p id="cp-alt-error" className="field-error" role="alert">{t(errors.alternateMobile)}</p>
                ) : null}
              </div>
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
