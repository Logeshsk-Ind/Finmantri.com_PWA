import type { ReactNode } from 'react';

/** Phone-size frame. Centred on desktop, full screen on a phone. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return <div className="phone-frame">{children}</div>;
}
