import { useState } from 'react';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';

/** P15: Checklist (Figma 95:1813) */
export function Checklist() {
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false]);

  function toggle(index: number) {
    setChecked((prev) => prev.map((v, i) => (i === index ? !v : v)));
  }

  return (
    <PhoneFrame>
      <TopBar title="Checklist" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="settings-card">
            {checked.map((isChecked, index) => (
              <label key={index} className="checklist-row">
                <input
                  type="checkbox"
                  className="checkbox-input"
                  checked={isChecked}
                  onChange={() => toggle(index)}
                />
                <span className="placeholder-text" style={{ fontSize: 'var(--text-sm)' }}>
                  [CONTENT PENDING]
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
