'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { loadGoogleTag, trackGoogle } from '@/lib/googleTag';
import { Consent, CONSENT_KEY as STORAGE_KEY, isTrackedPath, loadPixel, readConsent } from '@/lib/metaPixel';

/**
 * LGPD: the Meta pixel and the Google tag (Analytics / Ads) are only loaded after the visitor taps "Aceitar".
 * "Recusar" (or no answer) means nothing is sent to Meta or Google. One banner, one choice, kept in localStorage.
 */
export default function MetaPixel() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>(null);
  const [ready, setReady] = useState(false);
  const [more, setMore] = useState(false);

  // Read after mount so server and first client render match (no localStorage on the server).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(readConsent());
    setReady(true);
  }, []);

  // Admin, partner and team areas are staff-only: never track them.
  const tracked = isTrackedPath(pathname);

  useEffect(() => {
    if (consent !== 'accepted' || !tracked) return;
    loadPixel();
    window.fbq?.('track', 'PageView');
    // Same consent, same moment: runs on the tap of "Aceitar" and again on every route change.
    loadGoogleTag();
    trackGoogle('page_view', { page_location: window.location.href, page_path: pathname });
  }, [consent, tracked, pathname]);

  function choose(value: 'accepted' | 'declined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* private mode: the choice just lasts for this visit */
    }
    setConsent(value);
  }

  // While the notice sits on top of a course flow, the flow pushes its content down so the photo and question stay visible.
  const coversCourse = ready && consent === null && !!tracked && /^\/(cursos\/|sp(\/|$)|natal(\/|$))/.test(pathname || '');
  useEffect(() => {
    if (!coversCourse) return;
    document.documentElement.setAttribute('data-cookie-top', '');
    return () => document.documentElement.removeAttribute('data-cookie-top');
  }, [coversCourse]);

  if (!ready || consent !== null || !tracked) return null;
  // The English (and ES/NL/DE) ebook pages are where the international ads land: a Portuguese notice there reads as
  // "wrong site". Everything else keeps Andrew's Portuguese words.
  const t = isEnglishPath(pathname) ? TEXT.en : TEXT.pt;
  // Course pages on phones are a full-screen flow whose one big button sits at the bottom: at the bottom this notice
  // covered it completely, so ad visitors saw no way to book (found 2026-12-07). There it sits at the top instead.
  const atTop = /^\/(cursos\/|sp(\/|$)|natal(\/|$))/.test(pathname || '');

  return (
    <div
      role="dialog"
      aria-label={t.label}
      style={{
        position: 'fixed',
        left: '0.75rem',
        right: '0.75rem',
        ...(atTop
          ? { top: 'calc(4.2rem + env(safe-area-inset-top, 0px))' }
          : { bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }),
        maxWidth: '640px',
        margin: '0 auto',
        zIndex: 1100,
        background: 'var(--color-background)',
        border: '1px solid var(--color-secondary)',
        borderRadius: '16px',
        boxShadow: '0 10px 40px rgba(42,26,18,0.25)',
        padding: '0.6rem 0.7rem 0.6rem 0.9rem',
        color: '#594a42',
        fontSize: '0.95rem',
        lineHeight: 1.4,
        display: 'flex',
        alignItems: 'center',
        gap: '0.7rem',
      }}
    >
      {/* Text left, buttons stacked right (Nov 29): about 40% shorter on a phone, so the ad landing's button stays visible. */}
      <div style={{ flex: '1 1 auto', minWidth: 0 }}>
      {/* Short on purpose (Nov 2026): the full notice covered most of a phone screen and few people answered it,
          so the pixel saw almost no one. Andrew's full text is one tap away. */}
      <p style={{ margin: 0 }}>
        {t.short}{' '}
        {more ? null : (
          <button
            type="button"
            onClick={() => setMore(true)}
            style={{ background: 'none', border: 'none', padding: 0, color: '#86651a', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}
          >
            {t.more}
          </button>
        )}
        {more ? null : ' · '}
        <Link href="/privacidade" style={{ color: '#86651a', fontWeight: 600, textDecoration: 'underline' }}>
          {t.privacy}
        </Link>
      </p>
      {more ? (
        <p style={{ margin: '0.5rem 0 0' }}>
          {t.long}
        </p>
      ) : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: '0 0 auto' }}>
        <button
          type="button"
          onClick={() => choose('accepted')}
          style={{
            minHeight: '34px',
            padding: '0 1rem',
            border: 'none',
            borderRadius: '999px',
            background: 'var(--color-primary)',
            color: '#fff',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {t.accept}
        </button>
        <button
          type="button"
          onClick={() => choose('declined')}
          style={{
            minHeight: '34px',
            padding: '0 1rem',
            border: '1px solid var(--color-primary)',
            borderRadius: '999px',
            background: 'transparent',
            color: 'var(--color-primary)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {t.decline}
        </button>
      </div>
    </div>
  );
}

const TEXT = {
  pt: {
    label: 'Aviso de cookies',
    short: 'Aceitar os cookies ajuda a Chef Dolly a aparecer pra quem vai amar os doces. Só ativamos se você aceitar.',
    more: 'Ler mais',
    privacy: 'Privacidade',
    long: 'Sejamos sinceros: o algoritmo não está fazendo favor a ninguém. Pra uma cozinha pequena como a da Chef Dolly, chegar até a comunidade vegana nas redes está cada vez mais difícil. Aceitar os cookies da Meta e do Google é um empurrãozinho contra o algoritmo: a gente aparece pra quem vai amar, e você vê menos anúncio aleatório.',
    accept: 'Aceitar',
    decline: 'Recusar',
  },
  en: {
    label: 'Cookie notice',
    short: "Accepting cookies helps Chef Dolly reach people who'll love her treats. Only on if you say yes.",
    more: 'Read more',
    privacy: 'Privacy',
    long: "Let's be honest: the algorithm isn't doing anyone favors. For a small kitchen like Chef Dolly's, reaching the vegan community on social media keeps getting harder. Accepting Meta and Google cookies is a small push against the algorithm: we show up for people who'll love it, and you see fewer random ads.",
    accept: 'Accept',
    decline: 'Decline',
  },
};

/** The international ebook pages: /free-recipes (+ /es /nl /de, thank-you, offer), /sweet-escape (not /pt), /en/… */
function isEnglishPath(pathname: string | null): boolean {
  const p = pathname || '';
  if (p === '/sweet-escape/pt' || p.startsWith('/sweet-escape/pt/')) return false;
  return /^\/(free-recipes|sweet-escape|en)(\/|$)/.test(p);
}
