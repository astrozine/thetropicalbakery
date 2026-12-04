'use client';

import CursosPhone from '@/components/courses/CursosPhone';
import CursosDesktop from '@/components/courses/CursosDesktop';
import '@/components/courses/courseApp.css';

/** /cursos. Phones: "pick your class" in one screen (CursosPhone.tsx). Computers: the compact page (CursosDesktop.tsx). */
export default function CursosPage() {
  return (
    <>
      <div className="ca-only-phone"><CursosPhone /></div>
      <div className="ca-only-desktop"><CursosDesktop /></div>
    </>
  );
}
