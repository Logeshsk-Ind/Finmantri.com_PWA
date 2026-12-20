import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';
import {
  CALCULATOR_DEFS,
  clearStoredCalcInputs,
  parseFieldValue,
  saveStoredCalcInputs
} from '../../utils/calculators';

// TODO: Tamil wording is draft. Reviewer to confirm.

/** C3: Calculator Input — renders each calculator's own Figma fields. */
export function CalculatorInput() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { slug = 'emi' } = useParams();
  const def = CALCULATOR_DEFS[slug] ?? CALCULATOR_DEFS.emi;
  const [rawValues, setRawValues] = useState<Record<string, string>>({});

  useEffect(() => {
    setRawValues({});
  }, [def.slug]);

  const parsedValues = useMemo(() => {
    const out: Record<string, number> = {};
    for (const field of def.fields) {
      out[field.key] = parseFieldValue(rawValues[field.key] ?? '', field.kind);
    }
    return out;
  }, [def, rawValues]);

  const isValid = def.validate(parsedValues);

  function handleChange(key: string, value: string) {
    clearStoredCalcInputs(def.slug);
    setRawValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!isValid) return;
    saveStoredCalcInputs(def.slug, parsedValues);
    navigate(`/customer/calculators/${def.slug}/result`, {
      state: { values: parsedValues }
    });
  }

  return (
    <PhoneFrame>
      <TopBar title={def.title} />
      <form className="phone-body screen-surface" onSubmit={handleSubmit}>
        <div className="screen-stack">
          {def.fields.map((field) => {
            const inputId = `calc-${def.slug}-${field.key}`;
            const hasPrefix = Boolean(field.prefix);
            const hasSuffix = Boolean(field.suffix);
            const suffixIsShort = field.suffix === '%';
            const inputClasses = [
              'input',
              'input--rounded',
              hasPrefix ? 'input--pl-currency' : '',
              hasSuffix ? (suffixIsShort ? 'input--pr-pct' : 'input--pr-unit') : ''
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div key={field.key} className="field-group">
                <label className="field-label-tight" htmlFor={inputId}>
                  {t(field.label)}
                </label>
                <div className="input-affix-wrap">
                  {hasPrefix ? <span className="input-affix-left">{field.prefix}</span> : null}
                  <input
                    id={inputId}
                    type="text"
                    inputMode={field.kind === 'integer' ? 'numeric' : 'decimal'}
                    className={inputClasses}
                    placeholder={field.placeholder === '0.00' ? field.placeholder : t(field.placeholder)}
                    value={rawValues[field.key] ?? ''}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                  />
                  {hasSuffix ? (
                    <span className={`input-affix-right${suffixIsShort ? ' input-affix-right--bold' : ''}`}>
                      {field.suffix && field.suffix !== '%' ? t(field.suffix) : field.suffix}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </form>

      <div className="screen-footer">
        <button type="button" className="btn-primary" disabled={!isValid} onClick={() => handleSubmit()}>
          {t('Calculate')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
