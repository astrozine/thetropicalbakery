'use client';

import CourseFlow from '@/components/courses/CourseFlow';
import CourseDesktop from '@/components/courses/CourseDesktop';
import '@/components/courses/courseApp.css';

/**
 * One course page. Phones (Andrew, 2026-12-04): a tap-through booking flow, one small job per screen (CourseFlow.tsx).
 * Computers: the compact page with the booking form (CourseDesktop.tsx). Both are in the HTML and CSS shows one,
 * so the first paint is never blank while the screen size is read.
 */
export default function CoursePage({ slug }: { slug: string }) {
  return (
    <>
      <div className="ca-only-phone"><CourseFlow slug={slug} /></div>
      <div className="ca-only-desktop"><CourseDesktop slug={slug} /></div>
    </>
  );
}
