import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';

type Props = {
  title: string;
  showBack?: boolean;
  right?: ReactNode;
  /** 'menu' renders the curved blue gradient header; 'white' (default) renders a white bordered header. */
  variant?: 'white' | 'menu';
};

/** Top app bar matching Figma: curved blue gradient for menu/profile headers, white bordered header elsewhere. */
export function TopBar({ title, showBack = true, right, variant = 'white' }: Props) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const headerClass = variant === 'menu' ? 'topbar topbar--menu' : 'topbar topbar--white';

  return (
    <header className={headerClass}>
      {showBack ? (
        <button
          type="button"
          className="topbar__back"
          aria-label={t('Back')}
          onClick={() => navigate(-1)}
        >
          ←
        </button>
      ) : null}
      <h1 className="topbar__title">{title ? t(title) : ''}</h1>
      {right}
    </header>
  );
}
