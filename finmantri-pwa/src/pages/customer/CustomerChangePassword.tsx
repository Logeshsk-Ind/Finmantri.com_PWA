import { useState, type FormEvent } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockChangePassword } from '../../api/auth';
import iconEyeOff from '../../assets/auth/icon-eye-off.svg';
import { useI18n } from '../../i18n/I18nContext';

/** Change password page (current password, new password, confirm). */
export function CustomerChangePassword() {
  const { t } = useI18n();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const meetsPolicy =
    newPassword.length >= 8 && /[A-Za-z]/.test(newPassword) && /\d/.test(newPassword);

  const errors = {
    current: currentPassword.trim().length === 0 ? 'Current password is required.' : null,
    next: !meetsPolicy
      ? 'Use at least 8 characters with a mix of letters and numbers.'
      : newPassword === currentPassword
        ? 'New password must differ from your current password.'
        : null,
    confirm: confirmPassword !== newPassword ? 'Passwords do not match.' : null
  };

  const isValid = Object.values(errors).every((err) => err === null);

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    setApiError(null);
    setSavedMessage(null);
    try {
      // TODO: replace mockChangePassword with Member 1's auth API (POST /auth/change-password).
      const res = await mockChangePassword(currentPassword, newPassword);
      if (!res.ok) {
        setApiError(res.error);
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTouched({});
      setSavedMessage('Password updated.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="Change password" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit} noValidate>
        <div className="screen-stack">
          {savedMessage ? (
            <div className="profile-status-banner profile-status-banner--ok" role="status">
              {t(savedMessage)}
            </div>
          ) : null}

          {apiError ? (
            <p className="field-error" role="alert">{t(apiError)}</p>
          ) : null}

          <section className="surface-card">
            <div className="field-group">
              <label className="field-label-tight" htmlFor="cpw-current">{t('Current password')}</label>
              <div className="password-wrap">
                <input
                  id="cpw-current"
                  type={showCurrent ? 'text' : 'password'}
                  className="input input--rounded input--with-icon"
                  placeholder={t('Enter current password')}
                  value={currentPassword}
                  aria-invalid={Boolean(touched.current && errors.current)}
                  aria-describedby={touched.current && errors.current ? 'cpw-current-error' : undefined}
                  onChange={(e) => {
                    setApiError(null);
                    setSavedMessage(null);
                    setCurrentPassword(e.target.value);
                  }}
                  onBlur={() => markTouched('current')}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showCurrent ? t('Hide current password') : t('Show current password')}
                  onClick={() => setShowCurrent((v) => !v)}
                >
                  <img src={iconEyeOff} alt="" className="icon-20" width={20} height={20} />
                </button>
              </div>
              {touched.current && errors.current ? (
                <p id="cpw-current-error" className="field-error" role="alert">{t(errors.current)}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="cpw-new">{t('New password')}</label>
              <div className="password-wrap">
                <input
                  id="cpw-new"
                  type={showNew ? 'text' : 'password'}
                  className="input input--rounded input--with-icon"
                  placeholder={t('Enter new password')}
                  value={newPassword}
                  aria-invalid={Boolean(touched.next && errors.next)}
                  aria-describedby={touched.next && errors.next ? 'cpw-new-error' : undefined}
                  onChange={(e) => {
                    setApiError(null);
                    setSavedMessage(null);
                    setNewPassword(e.target.value);
                  }}
                  onBlur={() => markTouched('next')}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showNew ? t('Hide new password') : t('Show new password')}
                  onClick={() => setShowNew((v) => !v)}
                >
                  <img src={iconEyeOff} alt="" className="icon-20" width={20} height={20} />
                </button>
              </div>
              {touched.next && errors.next ? (
                <p id="cpw-new-error" className="field-error" role="alert">{t(errors.next)}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label-tight" htmlFor="cpw-confirm">{t('Confirm password')}</label>
              <div className="password-wrap">
                <input
                  id="cpw-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className="input input--rounded input--with-icon"
                  placeholder={t('Re-enter new password')}
                  value={confirmPassword}
                  aria-invalid={Boolean(touched.confirm && errors.confirm)}
                  aria-describedby={touched.confirm && errors.confirm ? 'cpw-confirm-error' : undefined}
                  onChange={(e) => {
                    setApiError(null);
                    setSavedMessage(null);
                    setConfirmPassword(e.target.value);
                  }}
                  onBlur={() => markTouched('confirm')}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showConfirm ? t('Hide confirm password') : t('Show confirm password')}
                  onClick={() => setShowConfirm((v) => !v)}
                >
                  <img src={iconEyeOff} alt="" className="icon-20" width={20} height={20} />
                </button>
              </div>
              {touched.confirm && errors.confirm ? (
                <p id="cpw-confirm-error" className="field-error" role="alert">{t(errors.confirm)}</p>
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
