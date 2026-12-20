import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';
import helpEmail from '../../assets/partner/help-email.svg';
import helpCall from '../../assets/partner/help-call.svg';
import helpWhatsapp from '../../assets/partner/help-whatsapp.svg';
import helpChevronDown from '../../assets/partner/help-chevron-down.svg';

const FAQ_GROUPS = ['CIBIL', 'General', 'Technical help'] as const;

/** P18: Help & Support (Figma 95:1898) */
export function HelpSupport() {
  const { t } = useI18n();
  return (
    <PhoneFrame>
      <TopBar title="Help and support" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <section className="field-group" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('Contact us')}</h2>

            <div className="list-card">
              <div className="icon-tile">
                <img src={helpEmail} alt="" className="icon-20" width={20} height={20} />
              </div>
              <div className="list-card__body">
                <p className="field-label-tight" style={{ fontSize: 'var(--text-xs)', lineHeight: '16px' }}>{t('Email')}</p>
                <p className="placeholder-text" style={{ margin: 0, fontSize: 'var(--text-xs)', lineHeight: '16px' }}>
                  [SUPPORT EMAIL PENDING]
                </p>
              </div>
            </div>

            <div className="list-card">
              <div className="icon-tile">
                <img src={helpCall} alt="" className="icon-20" width={20} height={20} />
              </div>
              <div className="list-card__body">
                <p className="field-label-tight" style={{ fontSize: 'var(--text-xs)', lineHeight: '16px' }}>{t('Call')}</p>
                <p className="placeholder-text" style={{ margin: 0, fontSize: 'var(--text-xs)', lineHeight: '16px' }}>
                  [SUPPORT NUMBER PENDING]
                </p>
              </div>
            </div>

            <div className="list-card">
              <div className="icon-tile icon-tile--success">
                <img src={helpWhatsapp} alt="" className="icon-20" width={20} height={20} />
              </div>
              <div className="list-card__body">
                <p className="field-label-tight" style={{ fontSize: 'var(--text-xs)', lineHeight: '16px' }}>{t('WhatsApp')}</p>
                <p className="placeholder-text" style={{ margin: 0, fontSize: 'var(--text-xs)', lineHeight: '16px' }}>
                  [SUPPORT NUMBER PENDING]
                </p>
              </div>
            </div>
          </section>

          <section className="field-group" style={{ gap: 'var(--space-2)' }}>
            <h2 className="section-title">{t('FAQs')}</h2>
            {FAQ_GROUPS.map((group) => (
              <details key={group} className="faq-item">
                <summary className="faq-summary">
                  <span>{t(group)}</span>
                  <img src={helpChevronDown} alt="" className="icon-22" width={22} height={22} />
                </summary>
                <div className="faq-body">[CONTENT PENDING]</div>
              </details>
            ))}
          </section>
        </div>
      </div>

      <div className="screen-footer" style={{ background: 'var(--color-surface)', borderTop: 0 }}>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
