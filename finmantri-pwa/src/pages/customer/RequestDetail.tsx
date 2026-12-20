import { Link, useParams } from 'react-router-dom';
import { PhoneFrame } from '../../components/PhoneFrame';
import { TopBar } from '../../components/TopBar';
import { MOCK_CUSTOMER_REQUESTS } from '../../api/customer';
import tlSubmitted from '../../assets/customer/tl-submitted.svg';
import tlVerify from '../../assets/customer/tl-verify.svg';
import tlFinal from '../../assets/customer/tl-final.svg';

/** C14: Request Detail (Customer) (Figma 98:1029) */
export function RequestDetail() {
  const { id } = useParams();
  const req = MOCK_CUSTOMER_REQUESTS.find((r) => r.id === id);

  // TODO: fetch request detail by id from Member 2 API.
  const title = req?.title ?? 'Personal Loan';
  const ref = req?.ref ?? '[REF-000000]';
  const status = req?.status ?? 'In progress';
  const amount = req?.amount ?? '₹ 2,00,000';
  const leadSource = req?.leadSource ?? 'Self-applied';

  return (
    <PhoneFrame>
      <TopBar title="Request details" />
      <div className="header-gradient hero-header-extra">
        <div className="req-card__top">
          <div>
            <h2 className="hero-greeting" style={{ fontSize: 'var(--text-xl)' }}>{title}</h2>
            <p className="mono-meta mono-meta--on-blue" style={{ margin: 0 }}>{ref}</p>
          </div>
          <span className="status-chip status-chip--progress">{status}</span>
        </div>
      </div>

      <div className="phone-body screen-surface">
        <div className="screen-stack">
          <section className="summary-grid">
            <div>
              <p className="summary-cell__label">Requested amount</p>
              <p className="summary-cell__value summary-cell__value--lg">{amount}</p>
            </div>
            <div>
              <p className="summary-cell__label">Applicant</p>
              <p className="summary-cell__value">Ravi Kumar</p>
            </div>
            <div>
              <p className="summary-cell__label">Lead type</p>
              <p className="summary-cell__value summary-cell__value--regular">{leadSource}</p>
            </div>
            <div>
              <p className="summary-cell__label">Mobile</p>
              <p className="summary-cell__value summary-cell__value--regular">+91 98xxxx xxxx</p>
            </div>
          </section>

          <section className="surface-card">
            <h2 className="section-title">Status timeline</h2>
            <ol className="timeline-list">
              <li className="timeline-item">
                <span className="timeline-dot timeline-dot--done">
                  <img src={tlSubmitted} alt="" className="icon-18" width={18} height={18} />
                </span>
                <div>
                  <p className="quick-tile__title">Request submitted</p>
                  <p className="quick-tile__sub">[DATE PENDING]</p>
                </div>
              </li>
              <li className="timeline-item">
                <span className="timeline-dot timeline-dot--active">
                  <img src={tlVerify} alt="" className="icon-18" width={18} height={18} />
                </span>
                <div>
                  <p className="quick-tile__title">Document verification</p>
                  <p className="quick-tile__sub">[DATE PENDING]</p>
                </div>
              </li>
              <li className="timeline-item">
                <span className="timeline-dot timeline-dot--pending">
                  <img src={tlFinal} alt="" className="icon-18" width={18} height={18} />
                </span>
                <div>
                  <p className="quick-tile__title" style={{ color: 'var(--color-text-muted)' }}>Final decision</p>
                  <p className="quick-tile__sub">[DATE PENDING]</p>
                </div>
              </li>
            </ol>
          </section>
        </div>
      </div>

      <div className="screen-footer">
        <Link to="/partner/help" className="btn-link-primary">Contact support</Link>
        <div className="home-indicator" aria-hidden="true" />
      </div>
    </PhoneFrame>
  );
}
