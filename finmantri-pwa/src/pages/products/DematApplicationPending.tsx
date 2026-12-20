import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';

/** Pending Demat Account application page (no loan fields shown). */
export function DematApplicationPending() {
  return (
    <PhoneFrame>
      <TopBar title="Demat Account" showBack />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="card">
            <p className="pending-copy" style={{ margin: 0 }}>
              Demat application: form pending owner confirmation.
            </p>
          </div>
        </div>
      </div>
      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
