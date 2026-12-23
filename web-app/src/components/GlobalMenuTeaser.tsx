'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GardenEdge } from '@/components/garden/GardenPlan';
import { supabase } from '@/lib/supabase';
import { thumb } from '@/lib/thumbs';
import { usePageLang } from '@/lib/usePageLang';
import { shellText } from '@/lib/shellCopy';

/**
 * Pages where the events strip earns its place: people browsing, and events are a natural next
 * thought. Everywhere else (checkout, the box and subscription pages, accounts, partner and staff
 * areas, login, privacy, admin, and the Menu de Eventos itself) the page has one job, and a big
 * tappable strip leading somewhere else pulls the visitor away from it.
 *
 * The home page is the exception to "at the bottom": it renders the strip itself, right under the
 * tasting box (`inPage`), so the layout skips '/' to avoid showing it twice.
 */
const SHOW_ON = (path: string) =>
  path === '/retreats' ||
  path === '/cursos' || path.startsWith('/cursos/') ||
  path === '/b2b' || path.startsWith('/b2b/');

export default function GlobalMenuTeaser({ inPage = false }: { inPage?: boolean }) {
  const pathname = usePathname() || '';
  const isSpanish = pathname.startsWith('/es');
  const lang = usePageLang();
  const t = (pt: string) => shellText(pt, lang);
  // /es/retreats and /en/retreats follow the same rule as /retreats.
  const bare = pathname.replace(/^\/(es|en)(?=\/|$)/, '') || '/';

  const trackRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);

  // Only animate while the strip is on screen: an endless animation nobody is looking at still costs battery.
  const visible = inPage || SHOW_ON(bare);

  // The strip shows what is live on the menu (treats ticked as available in the admin), never the old static list.
  const [teaserItems, setTeaserItems] = useState<{ name: string; image: string }[]>([]);
  useEffect(() => {
    if (!visible) return;
    let alive = true;
    Promise.resolve(
      supabase.from('treats').select('name, image_url').eq('is_available', true).not('image_url', 'is', null).order('created_at', { ascending: false }).limit(12),
    ).then(({ data }) => {
      if (alive) setTeaserItems(((data ?? []) as { name: string; image_url: string }[]).map(t => ({ name: t.name, image: t.image_url })));
    }).catch(() => {});
    return () => { alive = false; };
  }, [visible]);

  // The track only exists once the treats have loaded, so watch it again then.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, [teaserItems.length]);

  if (!visible) return null;
  // The strip closes the page, so it also carries the winding border into the footer.
  const end = <GardenEdge from="#faf5ec" band="#ee8c9c" to="#2a1a12" shape="c" />;
  if (teaserItems.length === 0) return end;

  // A short menu is repeated until one half of the track is wider than a screen, so the loop never shows a gap.
  const loop = Array.from({ length: Math.max(teaserItems.length, Math.ceil(8 / teaserItems.length) * teaserItems.length) }, (_, i) => teaserItems[i % teaserItems.length]);

  const texts = {
    subtitle: t('Descubra Nossas Criações'),
    title: t('Para Eventos e Momentos Especiais'),
    description: t('Veja o que já servimos em nossas Caixas Surpresa e planeje seu próximo evento.'),
    btn: t('Ver Menu Completo'),
  };


  return (
    <>
    <section className="events-teaser">
      <span className="events-teaser__eyebrow">{texts.subtitle}</span>
      <h2 className="events-teaser__title">{texts.title}</h2>
      <p className="events-teaser__text">{texts.description}</p>

      {/* Scrolling Gallery */}
      <div ref={trackRef} className="events-teaser__track" style={{ animationPlayState: running ? 'running' : 'paused' }}>
        {/* Double the array for seamless infinite scrolling */}
        {[...loop, ...loop].map((item, idx) => (
          <Link
            href={isSpanish ? "/es/menu" : "/menu"}
            key={idx}
            className="events-teaser__item"
            aria-hidden={idx >= loop.length ? true : undefined}
            tabIndex={idx >= loop.length ? -1 : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumb(item.image)}
              alt={idx >= loop.length ? '' : item.name}
              loading="lazy"
              decoding="async"
            />
          </Link>
        ))}
      </div>

      <div className="events-teaser__cta">
        <Link href={isSpanish ? "/es/menu" : "/menu"} className="gd-btn gd-btn--ink">
          {texts.btn}
        </Link>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .events-teaser { padding: 2rem 0 1rem; background: var(--color-background); text-align: center; overflow: hidden; }
        .events-teaser__eyebrow { color: #86651a; letter-spacing: 0.04em; font-size: 1rem; font-weight: 600; display: block; margin-bottom: 1rem; }
        .events-teaser__title { font-size: clamp(2.1rem, 4vw, 3.2rem); font-weight: 500; line-height: 1.06; letter-spacing: -0.02em; font-family: var(--font-heading); color: var(--color-primary); margin-bottom: 1rem; padding: 0 1rem; }
        .events-teaser__text { font-size: 1.1rem; color: #594a42; margin-bottom: 3rem; padding: 0 1rem; }
        .events-teaser__track { display: flex; width: max-content; padding: 8px 0; animation: scrollGallery 40s linear infinite; }
        .events-teaser__item { width: clamp(200px, 20vw, 280px); height: clamp(200px, 20vw, 280px); margin: 0 1rem; flex-shrink: 0; border-radius: 58% 42% 46% 54% / 44% 52% 48% 56%; overflow: hidden; box-shadow: 0 0 0 4px #faf5ec, 0 0 0 6px #c9a257; display: block; }
        .events-teaser__item:nth-child(even) { border-radius: 40% 60% 56% 44% / 58% 42% 58% 42%; }
        .events-teaser__item img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease; }
        .events-teaser__item:hover img { transform: scale(1.05); }
        .events-teaser__cta { margin-top: 3rem; }
        @keyframes scrollGallery {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        /* Phones: a slim strip. Shorter heading area, smaller photos, no long paragraph. */
        @media (max-width: 767px) {
          .events-teaser { padding: 2rem 0 1.75rem; }
          .events-teaser__eyebrow { margin-bottom: 0.5rem; }
          .events-teaser__title { font-size: 2rem; margin-bottom: 1.1rem; }
          .events-teaser__text { display: none; }
          .events-teaser__item { width: 132px; height: 132px; margin: 0 0.6rem; }
          .events-teaser__cta { margin-top: 1.4rem; }
        }
        @media (prefers-reduced-motion: reduce) { .events-teaser__track { animation: none; } }
      `}} />
    </section>
    {end}
    </>
  );
}
