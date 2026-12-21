import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { getSavedMobile } from '../../api/auth';
import {
  fetchPartnerProfile,
  getPartnerProfileState,
  savePartnerBasicProfile
} from '../../api/partner';
import { useI18n } from '../../i18n/I18nContext';
import {
  OCCUPATION_OPTIONS,
  validateAlternateMobile,
  validateEmail,
  validateExperience,
  validateFullName,
  validateMobile,
  validateOccupation
} from '../../utils/profileValidation';
import secUser from '../../assets/partner/sec-user.svg';

/** P25: Basic Profile Information (Figma 95:1346) */
export function BasicProfileInfo() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const initial = getPartnerProfileState().basic;
  const [fullName, setFullName] = useState(initial.fullName);
  const [email, setEmail] = useState(initial.email);
  const [mobile, setMobile] = useState(() => initial.mobile || getSavedMobile());
  const [alternateMobile, setAlternateMobile] = useState(initial.alternateMobile);
  const [occupation, setOccupation] = useState(initial.occupation);
  const [experienceYears, setExperienceYears] = useState(initial.experienceYears);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPartnerProfile().then((profile) => {
      if (!active) return;
      setFullName(profile.basic.fullName);
      setEmail(profile.basic.email);
      setMobile(profile.basic.mobile || getSavedMobile());
      setAlternateMobile(profile.basic.alternateMobile);
      setOccupation(profile.basic.occupation);
      setExperienceYears(profile.basic.experienceYears);
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load your profile.');
    });
    return () => { active = false; };
  }, []);

  const errors = {
    fullName: validateFullName(fullName),
    email: validateEmail(email),
    mobile: validateMobile(mobile, true),
    alternateMobile: validateAlternateMobile(alternateMobile, mobile),
    occupation: validateOccupation(occupation),
    experienceYears: validateExperience(experienceYears)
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
      await savePartnerBasicProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        alternateMobile: alternateMobile.trim(),
        occupation,
        experienceYears: experienceYears.trim()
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
      <TopBar title="Basic profile information" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit} noValidate>
        <div className="screen-stack">
          {loadError ? <div className="profile-status-banner" role="alert">{t(loadError)}</div> : null}
          {saveError ? <div className="profile-status-banner" role="alert">{t(saveError)}</div> : null}
          <p className="proposal-note">
            {t('Details you enter are checked by your Relationship Manager before they are marked verified.')}
          </p>

          <section className="surface-card">
            <div className="settings-row__left">
              <img src={secUser} alt="" className="icon-20" width={20} height={20} />
              <h2 className="section-title">{t('Basic profile information')}</h2>
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bp-name">
                {t('Full name')} <span className="required-star">*</span>
              </label>
              <input
                id="bp-name"
                className="input input--rounded"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => markTouched('fullName')}
              />
              {touched.fullName && errors.fullName ? (
                <p className="field-error" role="alert">{t(errors.fullName)}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bp-email">
                {t('Email')} <span className="required-star">*</span>
              </label>
              <input
                id="bp-email"
                type="email"
                className="input input--rounded"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => markTouched('email')}
              />
              {touched.email && errors.email ? (
                <p className="field-error" role="alert">{t(errors.email)}</p>
              ) : null}
            </div>

            <div className="two-col-row">
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bp-mob">
                  {t('Mobile number')} <span className="required-star">*</span>
                </label>
                <input
                  id="bp-mob"
                  inputMode="numeric"
                  maxLength={10}
                  className="input input--rounded"
                  placeholder="98xxxxxxxx"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => markTouched('mobile')}
                />
                {touched.mobile && errors.mobile ? (
                  <p className="field-error" role="alert">{t(errors.mobile)}</p>
                ) : null}
              </div>
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bp-alt">
                  {t('Alternate mobile')}
                </label>
                <input
                  id="bp-alt"
                  inputMode="numeric"
                  maxLength={10}
                  className="input input--rounded"
                  placeholder="98xxxxxxxx"
                  value={alternateMobile}
                  onChange={(e) => setAlternateMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => markTouched('alternateMobile')}
                />
                {touched.alternateMobile && errors.alternateMobile ? (
                  <p className="field-error" role="alert">{t(errors.alternateMobile)}</p>
                ) : null}
              </div>
            </div>

            <div className="two-col-row">
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bp-occ">
                  {t('Occupation')} <span className="required-star">*</span>
                </label>
                <select
                  id="bp-occ"
                  className="input input--rounded"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  onBlur={() => markTouched('occupation')}
                >
                  <option value="">{t('Select occupation')}</option>
                  {OCCUPATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                {touched.occupation && errors.occupation ? (
                  <p className="field-error" role="alert">{t(errors.occupation)}</p>
                ) : null}
              </div>
              <div className="field-group">
                <label className="field-label-tight" style={{ fontSize: 'var(--text-xs)' }} htmlFor="bp-exp">
                  {t('Experience (yrs)')} <span className="required-star">*</span>
                </label>
                <input
                  id="bp-exp"
                  inputMode="numeric"
                  maxLength={2}
                  className="input input--rounded"
                  placeholder="0 - 60"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  onBlur={() => markTouched('experienceYears')}
                />
                {touched.experienceYears && errors.experienceYears ? (
                  <p className="field-error" role="alert">{t(errors.experienceYears)}</p>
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
