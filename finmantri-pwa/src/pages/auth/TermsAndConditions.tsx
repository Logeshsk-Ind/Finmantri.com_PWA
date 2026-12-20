import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';

/** A2: Terms and Conditions (Figma 92:889) */
export function TermsAndConditions() {
  const navigate = useNavigate();
  const [accepted, setAccepted] = useState(false);

  function handleAccept() {
    if (!accepted) return;
    // TODO: record consent timestamp via Member 1 API once endpoint is confirmed.
    navigate('/login/mobile');
  }

  return (
    <PhoneFrame>
      <TopBar title="Terms and conditions" />
      <div className="phone-body screen-surface">
        <article className="terms-card">
          <div className="terms-card__header">
            <h2 className="choice-card__title">Terms of Service &amp; Privacy Policy</h2>
            <span className="chip-pending-inline">Content pending</span>
          </div>

          <p className="pending-copy">[CONTENT PENDING]</p>

          <section className="terms-section">
            <h3 className="terms-section__title">1. Account &amp; Eligibility</h3>
            <p className="pending-copy">[CONTENT PENDING]</p>
          </section>

          <section className="terms-section">
            <h3 className="terms-section__title">2. Data &amp; Privacy</h3>
            <p className="pending-copy">[CONTENT PENDING]</p>
          </section>

          <section className="terms-section">
            <h3 className="terms-section__title">3. Financial Products &amp; Disclaimers</h3>
            <p className="pending-copy">[CONTENT PENDING]</p>
          </section>
        </article>
      </div>

      <div className="screen-footer">
        <label className="checkbox-row">
          <input
            type="checkbox"
            className="checkbox-input"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span>I have read and agree to the Terms and Privacy Policy</span>
        </label>
        <button type="button" className="btn-primary" disabled={!accepted} onClick={handleAccept}>
          Accept and continue
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
