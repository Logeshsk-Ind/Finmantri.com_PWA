import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { useI18n } from '../../i18n/I18nContext';
import uploadDocPlaceholder from '../../assets/partner/upload-doc-placeholder.svg';
import uploadBadge from '../../assets/partner/upload-badge.svg';

/** P21: KYC Details Upload (Figma 97:2) */
export function KycUpload() {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <PhoneFrame>
      <TopBar title="KYC details" />
      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <div className="profile-status-banner" role="status">
            {t('KYC document storage is not configured. No files are accepted or saved.')}
          </div>
          {['Aadhaar front', 'Aadhaar back', 'PAN card'].map((document) => (
            <div className="field-group" key={document}>
              <div className="upload-card" aria-disabled="true">
                <div className="upload-card__text">
                  <p className="upload-card__title">{t(document)}<span className="required-star">*</span></p>
                  <p className="upload-card__sub">{t('Uploads unavailable')}</p>
                </div>
                <div className="upload-thumb" aria-hidden="true">
                  <img src={uploadDocPlaceholder} alt="" className="icon-36" width={36} height={36} />
                  <span className="upload-thumb__badge">
                    <img src={uploadBadge} alt="" className="icon-16" width={16} height={16} />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={() => navigate('/partner/profile')}>
          {t('Back to profile')}
        </button>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
