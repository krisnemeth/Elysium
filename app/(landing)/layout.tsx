import ForceDark from '@/app/ui/ForceDark';
import { LANDING_FONTS } from '@/app/ui/landing/fonts';
import '@/app/ui/landing/buttons.css';
import '@/app/ui/landing/landing.css';

// The landing at / (ticket #39): its own fonts, styles (app/ui/landing/landing.css) and dark-only look.
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-game='wod' className={`lc ${LANDING_FONTS}`}>
      <ForceDark />
      {children}
    </div>
  );
}
