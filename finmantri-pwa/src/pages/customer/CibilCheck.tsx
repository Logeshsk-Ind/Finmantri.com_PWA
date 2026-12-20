import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockCheckCibil } from '../../api/customer';

/** C11: CIBIL Score Check (Figma 92:497) */
export function CibilCheck() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [pan, setPan] = useState('');
  const [dob, setDob] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isValid =
    fullName.trim().length > 0 &&
    /^\d{10}$/.test(mobile) &&
    /\S+@\S+\.\S+/.test(email) &&
    /^[A-Z]{5}\d{4}[A-Z]$/.test(pan.toUpperCase()) &&
    dob.trim().length > 0 &&
    consent;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await mockCheckCibil({
        fullName: fullName.trim(),
        mobile,
        email: email.trim(),
        pan: pan.toUpperCase(),
        dob,
        consentAccepted: consent
      });
      // Navigates to placeholder CIBIL result route (Q9b — intentionally not built).
      navigate('/customer/cibil/result');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="CIBIL score check" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack screen-stack--sm">
          <div className="field-group">
            <label className="field-label-tight" htmlFor="cibil-name">Full name as per PAN</label>
            <input
              id="cibil-name"
              className="input input--rounded"
              placeholder="Ravi Kumar"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cibil-mobile">Mobile</label>
            <input
              id="cibil-mobile"
              inputMode="numeric"
              maxLength={10}
              className="input input--rounded"
              placeholder="+91 98xxxx xxxx"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cibil-email">Email</label>
            <input
              id="cibil-email"
              type="email"
              className="input input--rounded"
              placeholder="ravi.k@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cibil-pan">PAN number</label>
            <input
              id="cibil-pan"
              maxLength={10}
              className="input input--rounded input--mono"
              placeholder="ABCDE1234F"
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase().slice(0, 10))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="cibil-dob">Date of birth</label>
            <input
              id="cibil-dob"
              type="date"
              className="input input--rounded"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>

          <label className="consent-row">
            <input
              type="checkbox"
              className="checkbox-input"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            {/* Internal note: Legal review still required before launch (DECISIONS_LOG Q9). */}
            <span>I agree that Finmantri and its partners can check my credit information for this request.</span>
          </label>
        </div>
      </form>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!isValid || submitting}
          onClick={() => void handleSubmit()}
        >
          Check CIBIL score
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
