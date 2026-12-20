import iconLanguage from '../assets/auth/icon-language.svg';
import iconLangBlue from '../assets/customer/icon-lang-blue.svg';
import { useI18n } from '../i18n/I18nContext';

/** Language pill shown in A1, A7, and C1 headers. */
export function LanguageToggle({ onBlue = false }: { onBlue?: boolean }) {
  const { lang, toggleLang, t } = useI18n();

  return (
    <button
      type="button"
      className={`lang-toggle${onBlue ? ' lang-toggle--on-blue' : ''}`}
      onClick={toggleLang}
      aria-label={t('Switch language')}
      aria-pressed={lang === 'ta'}
    >
      <img src={onBlue ? iconLangBlue : iconLanguage} alt="" className="icon-16" width={16} height={16} />
      <span>{lang === 'ta' ? 'தமிழ் | EN' : 'EN | தமிழ்'}</span>
    </button>
  );
}
