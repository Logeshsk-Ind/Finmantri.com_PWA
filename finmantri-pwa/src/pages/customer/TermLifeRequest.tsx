import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { mockSubmitTermLifeRequest } from '../../api/customer';

/** C9: Insurance Request (Term Life) (Figma 93:267) */
export function TermLifeRequest() {
  const navigate = useNavigate();
  const [leadType, setLeadType] = useState('Term Life — Individual');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isValid =
    fullName.trim().length > 0 &&
    /^\d{10}$/.test(mobile) &&
    /\S+@\S+\.\S+/.test(email) &&
    /^\d{6}$/.test(pincode) &&
    consent;

  async function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await mockSubmitTermLifeRequest({
        leadType,
        fullName: fullName.trim(),
        mobile,
        email: email.trim(),
        pincode,
        consentAccepted: consent
      });
      navigate('/customer/dashboard');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PhoneFrame>
      <TopBar title="INSURANCE" />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack screen-stack--sm">
          <h2 className="screen-heading screen-heading--md">Enter insurance details</h2>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-lead-type">Lead type</label>
            <select
              id="ins-lead-type"
              className="input input--rounded"
              value={leadType}
              onChange={(e) => setLeadType(e.target.value)}
            >
              <option value="Term Life — Individual">Term Life — Individual</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-name">Full name</label>
            <input
              id="ins-name"
              className="input input--rounded"
              placeholder="Ravi Kumar"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-mobile">Mobile</label>
            <input
              id="ins-mobile"
              inputMode="numeric"
              maxLength={10}
              className="input input--rounded"
              placeholder="+91 98xxxx xxxx"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-email">Email</label>
            <input
              id="ins-email"
              type="email"
              className="input input--rounded"
              placeholder="ravi.k@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label-tight" htmlFor="ins-pincode">Pincode</label>
            <input
              id="ins-pincode"
              inputMode="numeric"
              maxLength={6}
              className="input input--rounded"
              placeholder="600001"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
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
          Submit request
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
