'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { BOOK_OFFERS, BOOK_SALE, EBOOK } from '@/lib/ebook';
import { EBOOK_COPY, EBOOK_LANGS, LANG_LABEL, fill, type EbookLang } from '@/lib/ebookCopy';
import { trackMeta } from '@/lib/metaPixel';
import { EnglishNotice, rich } from './EbookLang';
import { PayPicker, payMethodFor, priceFor, usePayMethods } from './BookPay';

interface PixResult { reference: string; key: string; payload: string; base64: string }

/**
 * The order form inside the price card. Name + e-mail (where the book goes), WhatsApp optional, and how to
 * pay. The server prices it; card and PayPal leave for their own page, Pix shows its QR right here.
 * The book comes in five languages: the buyer's own is pre-selected. Anyone about to get the English edition while
 * reading in another language (the page, or the browser's translation of it) must confirm they know it is English.
 */
export default function EbookBuyBox({ lang = 'en', translated = false, offer }: {
  lang?: EbookLang;
  translated?: boolean;
  /** A welcome-price link (free-recipes e-mails) or the sale code: shown at that price, and the server checks it again. */
  offer?: string;
}) {
  const c = EBOOK_COPY[lang];
  const f = c.form;
  // Stripe charges dollars or euros; Pix, Mercado Pago and PayPal charge reais. The button always shows what the chosen way charges.
  const prices = BOOK_OFFERS[offer === BOOK_SALE.code ? 'sale' : offer ? 'welcome' : 'full'];
  const reais = `R$ ${prices.brl}`;

  // The R$ / US$ switch and the ways to pay in each (BookPay): the same picker as the free-recipes pages.
  const { methods, method, setMethod, wallet, foreign, setWallet } = usePayMethods(lang);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [book, setBook] = useState<EbookLang>(lang);
  const [english, setEnglish] = useState(false);
  const needsEnglishTick = book === 'en' && (lang !== 'en' || translated);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pix, setPix] = useState<PixResult | null>(null);
  const [copied, setCopied] = useState(false);
  const price = priceFor(method, prices, wallet);

  useEffect(() => {
    // Signed in? Fill in what we know and link the order to their account.
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      if (!s) return;
      setToken(s.access_token);
      const meta = s.user.user_metadata || {};
      setName(n => n || meta.full_name || meta.name || '');
      setEmail(e => e || s.user.email || '');
    }).catch(() => {});
  }, []);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError(f.errName);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setError(f.errEmail);
    if (needsEnglishTick && !english) return setError(c.english.tickError);
    setBusy(true);
    trackMeta('InitiateCheckout', { value: prices.brl, content_name: EBOOK.id, content_type: 'product', num_items: 1 });
    try {
      const r = await fetch('/api/ebook/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ name, email, whatsapp, payMethod: payMethodFor(method, wallet), lang, book, offer }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || f.errGeneric);
      if (j.url) { window.location.href = j.url; return; }
      if (j.pix) { setPix({ reference: j.reference, key: j.key, payload: j.pix.payload, base64: j.pix.base64 }); setBusy(false); return; }
      throw new Error(f.errGeneric);
    } catch (e) {
      setError(e instanceof Error ? e.message : f.errGeneric);
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!pix) return;
    try { await navigator.clipboard.writeText(pix.payload); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* the code is visible to copy by hand */ }
  };

  if (pix) {
    const thanks = `${EBOOK.thanksPath}?ref=${pix.reference}&k=${pix.key}&provider=pix&lang=${lang}`;
    return (
      <div className="se-pix">
        <p className="se-pix__title">{fill(f.pixTitle, { price: reais })}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="se-pix__qr" src={pix.base64} alt="Pix QR code" width={220} height={220} />
        <p className="se-pix__label">{f.pixLabel}</p>
        <div className="se-pix__code notranslate" translate="no">{pix.payload}</div>
        <button type="button" className="se-btn se-btn--ghost" onClick={copy}>{copied ? f.pixCopied : f.pixCopy}</button>
        <p className="se-pix__note">{rich(fill(f.pixNote, { email }))}</p>
        <a className="se-btn se-btn--primary" href={thanks}>{f.pixPaid}</a>
      </div>
    );
  }

  return (
    <form className="se-form" onSubmit={submit} noValidate>
      <label className="se-field">
        <span>{f.name}</span>
        <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
      </label>
      <label className="se-field">
        <span>{f.email} <em>{f.emailNote}</em></span>
        <input type="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
      </label>
      <label className="se-field">
        <span>{f.whatsapp} <em>{f.optional}</em></span>
        <input type="tel" inputMode="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} autoComplete="tel" placeholder="+55 12 99999-9999" />
      </label>

      <fieldset className="se-booklang">
        <legend>{f.bookLang}</legend>
        {EBOOK_LANGS.map(l => (
          <label key={l} className={book === l ? 'is-on' : ''}>
            <input type="radio" name="se-book" value={l} checked={book === l} onChange={() => { setBook(l); setEnglish(false); }} />
            <span lang={l}>{LANG_LABEL[l]}</span>
          </label>
        ))}
      </fieldset>

      <PayPicker lang={lang} methods={methods} method={method} setMethod={setMethod} wallet={wallet} foreign={foreign} setWallet={setWallet} legend={f.payLegend} prices={prices} />

      {needsEnglishTick && <EnglishNotice lang={lang} />}
      {needsEnglishTick && (
        <label className={`se-tick${english ? ' is-on' : ''}`}>
          <input type="checkbox" checked={english} onChange={e => setEnglish(e.target.checked)} />
          <span><span aria-hidden>📖 </span>{c.english.tick}</span>
        </label>
      )}

      {error && <p className="se-error" role="alert">{error}</p>}

      <button type="submit" className="se-btn se-btn--primary se-btn--big" disabled={busy}>
        {busy ? f.busy : fill(f.submit, { price: price.replace(' ', '\u00a0') })}
      </button>
      <p className="se-form__fine">{f.fine}</p>
    </form>
  );
}
