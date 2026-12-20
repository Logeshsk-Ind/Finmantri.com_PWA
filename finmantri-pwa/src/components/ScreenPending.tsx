import { PhoneFrame } from './PhoneFrame';
import { TopBar } from './TopBar';

/** Placeholder for screens not built yet. Shows the Figma screen ID so it is easy to find. */
export function ScreenPending({ figmaId, title }: { figmaId: string; title: string }) {
  return (
    <PhoneFrame>
      <TopBar title={title} />
      <div className="phone-body" style={{ paddingTop: 24 }}>
        <div className="card">
          <p style={{ margin: 0 }}><strong>Figma:</strong> {figmaId}</p>
          <p className="placeholder-text" style={{ margin: '8px 0 0' }}>Screen not built yet.</p>
        </div>
      </div>
    </PhoneFrame>
  );
}
