'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { optimizedSrc } from '@/lib/thumbs';
import './partners.css';

/**
 * Wide-screen company for a slim form: a sticky rail on the left (what happens next, a live
 * summary; reassurance, never links out of a checkout) and a scatter of treat photos on the right.
 * Both only appear when there is real empty space beside the form; on laptops and phones the
 * form renders exactly as it would without this wrapper.
 */

const RAIL = 236;
const GAP = 30;

/** Where each photo sits in the right gutter: [top %, side offset px, width px]. */
const SPOTS: [number, number, number][] = [
  [3, 6, 172],
  [22, 50, 150],
  [42, 4, 178],
  [62, 44, 152],
  [81, 10, 166],
];

interface Photo { src: string; caption?: string }

interface Props {
  /** Width of the form column, in px. The rails appear once the screen fits form + both rails. */
  formWidth: number;
  /** Sticky content for the left rail. Use RailCard / RailSteps. */
  rail: React.ReactNode;
  /** Photos for the right side. Omit to pull a spread of treat photos from the menu. */
  photos?: Photo[];
  children: React.ReactNode;
}

export default function FormSideRails({ formWidth, rail, photos, children }: Props) {
  const [menuPhotos, setMenuPhotos] = useState<Photo[]>([]);
  const showAt = formWidth + 2 * (RAIL + GAP) + 64;

  useEffect(() => {
    if (photos) return;
    // Only fetch where the rail can actually be seen.
    if (typeof window === 'undefined' || !window.matchMedia(`(min-width: ${showAt}px)`).matches) return;
    supabase.from('treats').select('name, image_url').eq('is_available', true).not('image_url', 'is', null).order('name')
      .then(({ data }) => {
        const list = (data ?? []) as { name: string; image_url: string }[];
        if (!list.length) return;
        const step = Math.max(1, Math.floor(list.length / SPOTS.length));
        setMenuPhotos(SPOTS.map((_, i) => list[(i * step + 2) % list.length]).map(t => ({ src: t.image_url, caption: t.name })));
      });
  }, [photos, showAt]);

  const shown = (photos ?? menuPhotos).slice(0, SPOTS.length);

  return (
    <div className="fsr" style={{ maxWidth: `${formWidth}px` }}>
      <style>{`
        .fsr { position: relative; margin: 0 auto; }
        .fsr-rail, .fsr-photos { display: none; }
        @media (min-width: ${showAt}px) {
          .fsr-rail, .fsr-photos { display: block; position: absolute; top: 0; bottom: 0; width: ${RAIL}px; }
          .fsr-rail { right: calc(100% + ${GAP}px); }
          .fsr-photos { left: calc(100% + ${GAP}px); pointer-events: none; }
          .fsr-rail-inner { position: sticky; top: 7rem; display: grid; gap: 1.8rem; }
        }
        .fsr-card { text-align: left; }
        .fsr-card h3 { margin: 0 0 0.6rem; font-family: var(--font-heading); font-weight: 500; font-size: 1.35rem; line-height: 1.15; color: #2a1a12; }
        .fsr-steps { list-style: none; margin: 0; padding: 0; }
        .fsr-steps li { display: grid; grid-template-columns: 1.7rem minmax(0, 1fr); align-items: baseline; padding: 0.6rem 0; border-top: 1.5px solid #c9a257; font-size: 1.02rem; line-height: 1.4; color: #2a1a12; }
        .fsr-steps b { font-family: var(--font-heading); font-weight: 500; font-size: 1.35rem; line-height: 1; color: #86651a; }
        @media print { .fsr-rail, .fsr-photos { display: none !important; } }
      `}</style>

      <aside className="fsr-rail">
        <div className="fsr-rail-inner">{rail}</div>
      </aside>

      {shown.length > 0 && (
        <div className="fsr-photos" aria-hidden>
          {shown.map((p, i) => {
            const [top, side, w] = SPOTS[i];
            return (
              <figure key={p.src} className="gs-photo" style={{ top: `${top}%`, left: `${side}px`, width: `${w}px` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizedSrc(p.src, 384)} alt="" loading="lazy" decoding="async" />
                {p.caption && <figcaption>{p.caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      )}

      {children}
    </div>
  );
}

export function RailCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="fsr-card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function RailSteps({ steps }: { steps: string[] }) {
  return (
    <ol className="fsr-steps">
      {steps.map((s, i) => <li key={i}><b>{i + 1}</b><span>{s}</span></li>)}
    </ol>
  );
}
