import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { getSavedMobile, maskMobile, mockSendOtp, mockVerifyOtp } from '../../api/auth';
import { useI18n } from '../../i18n/I18nContext';

type OtpState = { mobile?: string; maskedMobile?: string } | null;

/** A4: Enter OTP (Figma 92:33) */
export function EnterOtp() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const location = useLocation();
  const state = location.state as OtpState;
  const mobile = state?.mobile ?? getSavedMobile();
  const displayMobile = state?.maskedMobile ?? maskMobile(mobile);

  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [seconds, setSeconds] = useState(30);
  const [submitting, setSubmitting] = useState(false);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = window.setInterval(() => {
      setSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [seconds]);

  const otp = digits.join('');
  const isValid = /^\d{4}$/.test(otp);

  function updateDigit(index: number, raw: string) {
    const clean = raw.replace(/\D/g, '');
    if (clean.length > 1) {
      const next = ['', '', '', ''];
      for (let i = 0; i < 4; i += 1) next[i] = clean[i] ?? '';
      setDigits(next);
      refs.current[Math.min(clean.length, 3)]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 3) refs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, key: string) {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  }

  async function handleResend() {
    if (seconds > 0) return;
    await mockSendOtp({ mobile });
    setSeconds(30);
  }

  async function handleVerify() {
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await mockVerifyOtp({ mobile, otp });
      navigate('/login/preference');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="OTP verification" />
      <div className="phone-body screen-surface">
        <div className="screen-stack screen-stack--lg">
          <div className="screen-stack screen-stack--xs">
            <h1 className="screen-heading screen-heading--md">
              {t('Enter the 4-digit code')}
              <br />
              {t('sent to')} +91 {displayMobile}
            </h1>
            <p className="screen-subheading">{t('Enter the code below to verify your mobile number.')}</p>
          </div>

          <div className="screen-stack screen-stack--sm">
            <div className="otp-row" role="group" aria-label={t('4-digit OTP')}>
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    refs.current[index] = el;
                  }}
                  className="otp-box"
                  inputMode="numeric"
                  maxLength={4}
                  aria-label={`${t('OTP digit')} ${index + 1}`}
                  value={digit}
                  onChange={(e) => updateDigit(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e.key)}
                />
              ))}
            </div>
            <div>
              <button
                type="button"
                className="text-link-btn"
                disabled={seconds > 0}
                onClick={() => void handleResend()}
              >
                {seconds > 0 ? `${t('Resend OTP in')} ${seconds}s` : t('Resend OTP')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!isValid || submitting}
          onClick={() => void handleVerify()}
        >
          {t('Verify')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
