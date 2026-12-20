import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';

type Props = {
  title: string;
  showBack?: boolean;
  right?: ReactNode;
};

/** Blue gradient top bar, back arrow, title. */
export function TopBar({ title, showBack = true, right }: Props) {
  const navigate = useNavigate();
  const { t } = useI18n();
  return (
    <header className="header-gradient" style={{ padding: '12px 16px 16px', minHeight: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
      {showBack ? (
        <button
          aria-label={t('Back')}
          onClick={() => navigate(-1)}
          style={{ background: 'none', border: 0, color: '#FFFFFF', fontSize: 22, cursor: 'pointer' }}
        >
          ←
        </button>
      ) : null}
      <h1 style={{ fontSize: 18, fontWeight: 600, margin: 0, flex: 1 }}>{title ? t(title) : ''}</h1>
      {right}
    </header>
  );
}
