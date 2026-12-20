import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import {
  CALCULATOR_DEFS,
  formatInr,
  getStoredCalcInputs
} from '../../utils/calculators';
import { useI18n } from '../../i18n/I18nContext';

type CalcState = { values?: Record<string, number> } | null;

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

/** C4: Calculator Result — renders each calculator's own Figma result layout. */
export function CalculatorResult() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { slug = 'emi' } = useParams();
  const def = CALCULATOR_DEFS[slug] ?? CALCULATOR_DEFS.emi;
  const state = useLocation().state as CalcState;
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const candidate = state?.values ?? getStoredCalcInputs(def.slug);
  const isValid = candidate !== null && def.validate(candidate);
  const result = isValid ? def.compute(candidate) : null;

  function showToast(message: string) {
    setToast(message);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToast(null), 2500);
  }

  async function handleShare() {
    if (!result) return;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: def.title, text: result.shareText });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Fall through to clipboard copy if share fails for non-cancel reason.
      }
    }
    try {
      await copyText(result.shareText);
      showToast('Copied to clipboard');
    } catch {
      showToast('Copied to clipboard');
    }
  }

  return (
    <PhoneFrame>
      <TopBar title={def.title} />
      <div className="phone-body" style={{ paddingTop: 'var(--space-6)', paddingBottom: 'var(--space-6)' }}>
        <div className="screen-stack">
          {result ? (
            <>
              <section className="kv-list">
                {result.inputsSummary.map((row) => (
                  <div key={row.label} className="kv-row">
                    <span className="kv-row__label">{t(row.label)}</span>
                    <span className="kv-row__value">{row.value}</span>
                  </div>
                ))}
              </section>

              <section className="result-banner">
                <h2 className="result-banner__title">{t('Results')}</h2>
                {result.pendingBadge ? (
                  <div className="center-stack">
                    <DesignNote text={result.pendingBadge} kind="pending" />
                  </div>
                ) : null}
                {result.resultRows.map((row) => (
                  <div key={row.label} className="result-banner__row">
                    <span>{t(row.label)}</span>
                    <strong>{row.value}</strong>
                  </div>
                ))}
                <div className="result-banner__total">
                  <span className="result-banner__total-label">{t(result.highlightLabel)}</span>
                  <span className="result-banner__total-value">{result.highlightValue}</span>
                </div>
              </section>

              {result.secondaryCard ? (
                <section className="surface-card">
                  <h2 className="section-title">{t(result.secondaryCard.title)}</h2>
                  <div className="kv-list">
                    {result.secondaryCard.rows.map((row) => (
                      <div key={row.label} className="kv-row">
                        <span className="kv-row__label">{t(row.label)}</span>
                        <span className="kv-row__value">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {result.schedule && result.schedule.length > 0 ? (
                <section className="surface-card">
                  <div className="cibil-card__header">
                    <h2 className="section-title">{t('Month-wise Schedule')}</h2>
                    <span className="cibil-card__subtitle">{t('Monthly breakdown')}</span>
                  </div>
                  <div className="calc-table-wrap">
                    <table className="calc-table">
                      <thead>
                        <tr>
                          <th>{t('Month')}</th>
                          <th>{t('Principal')}</th>
                          <th>{t('Interest')}</th>
                          <th>{t('Balance')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.schedule.map((row) => (
                          <tr key={row.month}>
                            <td>{row.month}</td>
                            <td>{formatInr(row.principal)}</td>
                            <td>{formatInr(row.interest)}</td>
                            <td>{formatInr(row.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ) : null}

              <div className="center-stack">
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => navigate(`/customer/calculators/${def.slug}`)}
                >
                  {t('Edit inputs')}
                </button>
                <p className="proposal-note">{t('Estimate only. Final terms are set by the lender.')}</p>
              </div>
            </>
          ) : (
            <div className="empty-card">
              <p className="choice-card__desc">{t('Enter valid inputs to see the result.')}</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate(`/customer/calculators/${def.slug}`)}
              >
                {t('Edit inputs')}
              </button>
            </div>
          )}
        </div>
      </div>

      {toast ? (
        <div className="calc-toast" role="status" aria-live="polite">
          {t(toast)}
        </div>
      ) : null}

      <div className="screen-footer">
        <button type="button" className="btn-primary" disabled={!result} onClick={() => void handleShare()}>
          {t('Share')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
