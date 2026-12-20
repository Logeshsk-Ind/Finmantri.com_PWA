import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { DesignNote } from '../../components/DesignNote';
import { useI18n } from '../../i18n/I18nContext';
import helpEmail from '../../assets/partner/help-email.svg';
import helpCall from '../../assets/partner/help-call.svg';
import helpWhatsapp from '../../assets/partner/help-whatsapp.svg';
import helpChevronDown from '../../assets/partner/help-chevron-down.svg';

// TODO: Replace placeholders once owner confirms support contacts and FAQ content.

type ContactItem = {
  id: string;
  labelKey: string;
  value: string;
  icon: string;
  iconTileClass: string;
};

const CONTACTS: ContactItem[] = [
  {
    id: 'email',
    labelKey: 'help.contact.email',
    value: '[SUPPORT EMAIL PENDING]',
    icon: helpEmail,
    iconTileClass: 'icon-tile'
  },
  {
    id: 'call',
    labelKey: 'help.contact.call',
    value: '[SUPPORT NUMBER PENDING]',
    icon: helpCall,
    iconTileClass: 'icon-tile'
  },
  {
    id: 'whatsapp',
    labelKey: 'help.contact.whatsapp',
    value: '[SUPPORT NUMBER PENDING]',
    icon: helpWhatsapp,
    iconTileClass: 'icon-tile icon-tile--success'
  }
];

const FAQ_GROUP_KEYS = [
  'help.faq.loansInsurance',
  'help.faq.calculators',
  'help.faq.accountProfile'
] as const;

/** Customer Help and support page (no Figma screen; confirm with owner). */
export function CustomerHelp() {
  const { t } = useI18n();

  return (
    <PhoneFrame>
      <TopBar title="help.title" showBack />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <section className="field-group" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('help.contact.title')}</h2>

            {CONTACTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="list-card"
                aria-disabled="true"
                disabled
                style={{
                  width: '100%',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                  cursor: 'default'
                }}
              >
                <span className={item.iconTileClass}>
                  <img src={item.icon} alt="" className="icon-20" width={20} height={20} aria-hidden="true" />
                </span>
                <span className="list-card__body">
                  <span
                    className="field-label-tight"
                    style={{ fontSize: 'var(--text-xs)', lineHeight: '16px' }}
                  >
                    {t(item.labelKey)}
                  </span>
                  <span
                    className="placeholder-text"
                    style={{ margin: 0, fontSize: 'var(--text-xs)', lineHeight: '16px' }}
                  >
                    {item.value}
                  </span>
                </span>
              </button>
            ))}
          </section>

          <section className="field-group" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('help.faq.title')}</h2>

            {FAQ_GROUP_KEYS.map((groupKey) => (
              <details key={groupKey} className="faq-item">
                <summary className="faq-summary">
                  <span>{t(groupKey)}</span>
                  <img
                    src={helpChevronDown}
                    alt=""
                    className="icon-22"
                    width={22}
                    height={22}
                    aria-hidden="true"
                  />
                </summary>
                <div className="faq-body">[CONTENT PENDING]</div>
              </details>
            ))}
          </section>

          <div className="card">
            <p
              className="placeholder-text"
              style={{ margin: 0, fontSize: 'var(--text-xs)', lineHeight: '18px' }}
            >
              {t('help.supportHours')}
            </p>
            <div style={{ marginTop: 'var(--space-2)' }}>
              <DesignNote
                text="Support contacts, FAQ content, and hours pending owner confirmation."
                kind="pending"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
