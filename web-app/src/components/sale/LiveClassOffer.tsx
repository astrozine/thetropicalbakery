'use client';

import React, { useState } from 'react';
import { BOOK_OFFERS, LIVE_CLASS, stripeMoney } from '@/lib/ebook';
import { fill } from '@/lib/ebookCopy';
import { LIVE_COPY, type SaleLang } from '@/lib/saleCopy';
import './sale.css';

/**
 * The one-time offer on a sale buyer's thank-you page: a 45-minute live class with Dolly, one tap, paid by card with
 * the details of the book order. Dollars, or euros on the Dutch page. "No thanks" hides it for good on this page.
 */
export default function LiveClassOffer({ lang, refCode, k }: { lang: SaleLang; refCode: string; k: string }) {
  const c = LIVE_COPY[lang];
  const eur = lang === 'nl';
  const price = eur ? stripeMoney(BOOK_OFFERS.live.eur, 'eur') : stripeMoney(BOOK_OFFERS.live.usd, 'usd');
  const full = eur ? stripeMoney(LIVE_CLASS.normalEUR, 'eur') : stripeMoney(LIVE_CLASS.normalUSD, 'usd');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;

  const buy = async () => {
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/ebook/live', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: refCode, k, lang }) });
      const j = await r.json();
      if (!r.ok || !j.url) throw new Error(j.error || 'Please try again.');
      window.location.href = j.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
      setBusy(false);
    }
  };

  return (
    <section className="sl-live" aria-labelledby="sl-live-title">
      <p className="se-kicker">{c.kicker}</p>
      <h2 id="sl-live-title">{c.title}</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="sl-live__photo" src="/dolly/dolly-spatula.jpg" alt="Dolly in her kitchen" loading="lazy" />
      <p>{c.text}</p>
      <ul>{c.points.map(p => <li key={p}>{p}</li>)}</ul>
      <p className="sl-live__price"><b>{fill(c.today, { price })}</b><s>{fill(c.normally, { full })}</s></p>
      <button type="button" className="se-btn se-btn--primary se-btn--big" onClick={buy} disabled={busy}>
        {busy ? c.opening : fill(c.button, { price })}
      </button>
      {error && <p className="se-error" role="alert">{error}</p>}
      <p className="sl-live__small">{c.small}</p>
      <button type="button" className="sl-live__no" onClick={() => setHidden(true)}>{c.decline}</button>
    </section>
  );
}
