'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/*
 * The main "book / buy" buttons were easy to miss (Andrew, 2026-11-28: "we just need a wiggle or something and on
 * mouse over some sparkles"). Every primary button on the site gets:
 * - a small wiggle when it scrolls into view, then again every few seconds while it stays on screen;
 * - a burst of gold sparkles on mouse-over (and on tap on phones).
 * Nothing moves for people who ask their device for reduced motion. Not on the admin.
 * A button opts in with data-glam-cta, or by being one of the primary classes below; opt out with data-no-glam.
 */

const SELECTOR = '.cx-btn-gold, .btn-primary, .se-hero__cta, .rj-book__cta, .rj-feat__cta, .tb-buybar__cta, [data-glam-cta]';
const WIGGLE_EVERY_MS = 6000;
const SPARKLE_GLYPHS = ['✦', '✧', '✦', '⋆'];

function sparkle(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 7; i++) {
    const s = document.createElement('span');
    s.className = 'tb-sparkle';
    s.textContent = SPARKLE_GLYPHS[i % SPARKLE_GLYPHS.length];
    // Around the edge of the button, flying a little outward.
    const edge = Math.random();
    const x = r.left + (i % 2 ? edge * r.width : (i % 4 < 2 ? -6 : r.width + 6));
    const y = r.top + (i % 2 ? (i % 4 < 2 ? -6 : r.height + 6) : edge * r.height);
    const dx = (x - (r.left + r.width / 2)) * 0.25;
    const dy = (y - (r.top + r.height / 2)) * 0.45 - 6;
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    s.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    s.style.setProperty('--sz', `${(10 + Math.random() * 10).toFixed(0)}px`);
    s.style.animationDelay = `${(i * 35).toFixed(0)}ms`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1100);
  }
}

export default function GlamCta() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const visible = new Set<HTMLElement>();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) {
          if (!visible.has(el)) wiggle(el);
          visible.add(el);
        } else visible.delete(el);
      }
    }, { threshold: 0.6 });

    const wiggle = (el: HTMLElement) => {
      el.classList.remove('tb-wiggle');
      void el.offsetWidth; // restart the animation
      el.classList.add('tb-wiggle');
    };
    const lastBurst = new WeakMap<HTMLElement, number>();
    const onEnter = (ev: Event) => {
      const el = ev.currentTarget as HTMLElement;
      const now = Date.now();
      if (now - (lastBurst.get(el) || 0) < 700) return;
      lastBurst.set(el, now);
      sparkle(el);
    };

    const bound = new Set<HTMLElement>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach(el => {
        if (bound.has(el) || el.closest('[data-no-glam]') || el.closest('.mm-root')) return;
        bound.add(el);
        el.classList.add('tb-glam');
        el.addEventListener('pointerenter', onEnter);
        el.addEventListener('pointerdown', onEnter);
        io.observe(el);
      });
    };
    scan();
    let t: ReturnType<typeof setTimeout> | undefined;
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 300); });
    mo.observe(document.body, { childList: true, subtree: true });

    // Every few seconds, the buttons on screen wiggle again, one after another.
    const tick = setInterval(() => {
      let k = 0;
      visible.forEach(el => { setTimeout(() => wiggle(el), k++ * 250); });
    }, WIGGLE_EVERY_MS);

    return () => {
      clearInterval(tick);
      clearTimeout(t);
      mo.disconnect();
      io.disconnect();
      bound.forEach(el => {
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointerdown', onEnter);
        el.classList.remove('tb-glam', 'tb-wiggle');
      });
    };
  }, [pathname]);
  return null;
}
