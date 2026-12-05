'use client';

import HandWrittenLang from '@/components/HandWrittenLang';
import { COACHING_PATH, type CoachingLang } from '@/lib/coachingCopy';
import CoachingFlow from './CoachingFlow';
import CoachingDesktop from './CoachingDesktop';
import '@/components/courses/courseApp.css';
import './coaching.css';

/**
 * /coaching (and /en, /es, /nl): Dolly's food coaching, The Daily Tropical Reset. Rebuilt 2026-12-05 from Dolly's own
 * brief. Words in src/lib/coachingCopy.ts. Phones get the one-screen-at-a-time app (CoachingFlow, same pattern as the
 * workshop booking); computers get the short editorial page (CoachingDesktop). Both are in the HTML and CSS shows one,
 * so the first paint is never blank while the screen size is read.
 */
export default function CoachingLanding({ lang = 'pt' }: { lang?: CoachingLang }) {
  return (
    <main className="cc" lang={lang}>
      <HandWrittenLang lang={lang} paths={COACHING_PATH} />
      <div className="ca-only-phone"><CoachingFlow lang={lang} /></div>
      <div className="ca-only-desktop"><CoachingDesktop lang={lang} /></div>
    </main>
  );
}
