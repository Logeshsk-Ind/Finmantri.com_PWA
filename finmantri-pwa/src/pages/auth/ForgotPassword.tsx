import { useState } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';

/**
 * Forgot password. Not in the Figma file, approved by owner (Q8).
 * Flow: mobile number -> OTP -> new password. Same style as A6 and A7.
 */
type Step = 'mobile' | 'otp' | 'password' | 'done';

export function ForgotPassword() {
  const [step, setStep] = useState<Step>('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mobileValid = /^\d{10}$/.test(mobile);
  const otpValid = /^\d{4}$/.test(otp);
  const passwordValid = password.length >= 8 && password === confirm;

  function next() {
    setError(null);
    if (step === 'mobile') {
      if (!mobileValid) return setError('Enter a valid 10-digit mobile number.');
      // TODO: call POST /auth/password-reset/send-otp (Member 1 API)
      return setStep('otp');
    }
    if (step === 'otp') {
      if (!otpValid) return setError('Enter the 4-digit code.');
      // TODO: call POST /auth/password-reset/verify-otp (Member 1 API)
      return setStep('password');
    }
    if (step === 'password') {
      if (!passwordValid) return setError('Passwords must match and be at least 8 characters.');
      // TODO: call POST /auth/password-reset/confirm (Member 1 API)
      return setStep('done');
    }
  }

  const buttonLabel = step === 'mobile' ? 'Send OTP' : step === 'otp' ? 'Verify' : 'Save password';

  return (
    <PhoneFrame>
      <TopBar title="Forgot password" />
      <div className="phone-body" style={{ paddingTop: 16 }}>
        {step === 'mobile' && (
          <>
            <h2 style={{ fontSize: 20, margin: '8px 0' }}>Reset your password</h2>
            <p className="placeholder-text">We will send a 4-digit code to your mobile number.</p>
            <label className="field-label" htmlFor="mobile">Mobile number</label>
            <input id="mobile" className="input" inputMode="numeric" maxLength={10} placeholder="98xxxx xxxx" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))} />
          </>
        )}
        {step === 'otp' && (
          <>
            <h2 style={{ fontSize: 20, margin: '8px 0' }}>Enter the code</h2>
            <p className="placeholder-text">Enter the 4-digit code sent to your number.</p>
            <label className="field-label" htmlFor="otp">OTP</label>
            <input id="otp" className="input" inputMode="numeric" maxLength={4} placeholder="0000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
          </>
        )}
        {step === 'password' && (
          <>
            <h2 style={{ fontSize: 20, margin: '8px 0' }}>Create a new password</h2>
            <label className="field-label" htmlFor="pw">New password</label>
            <input id="pw" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
            <label className="field-label" htmlFor="pw2">Confirm password</label>
            <input id="pw2" type="password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </>
        )}
        {step === 'done' && (
          <div className="card" style={{ marginTop: 24 }}>
            <strong>Password updated</strong>
            <p className="placeholder-text">You can log in with your new password.</p>
          </div>
        )}
        {error && <p role="alert" style={{ color: 'var(--color-error)', marginTop: 12 }}>{error}</p>}
      </div>
      {step !== 'done' && (
        <div style={{ padding: '12px 16px 40px' }}>
          <button className="btn-primary" onClick={next} disabled={
            (step === 'mobile' && !mobileValid) || (step === 'otp' && !otpValid) || (step === 'password' && !passwordValid)
          }>{buttonLabel}</button>
        </div>
      )}
    </PhoneFrame>
  );
}
