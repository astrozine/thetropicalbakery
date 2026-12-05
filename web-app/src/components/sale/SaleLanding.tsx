'use client';

import React, { useEffect } from 'react';
import { BOOK_OFFERS, BOOK_SALE, EBOOK, RECIPES, saleOpen } from '@/lib/ebook';
import { EBOOK_COPY, LANG_PATH, fill } from '@/lib/ebookCopy';
import { SALE_COPY, type SaleLang } from '@/lib/saleCopy';
import { trackMeta } from '@/lib/metaPixel';
import { rich } from '@/components/ebook/EbookLang';
import EbookBuyBox from '@/components/ebook/EbookBuyBox';
import { priceIn, useBookWallet } from '@/components/ebook/BookPay';
import '@/components/ebook/sweetEscape.css';
import '@/components/funnel/funnel.css';
import './sale.css';

const IMG = '/ebook/sweet-escape';

/**
 * /sweet-escape/sale and /sweet-escape/nl/sale: the ad-only sale page. Short on purpose (one phone screen to the price):
 * the book, the price with the code already applied, the 7 treats, the order form. The server applies SWEET3 again
 * and stops taking it when the sale ends; after that this page sends people to the normal sales page.
 */
export default function SaleLanding({ lang }: { lang: SaleLang }) {
  const c = SALE_COPY[lang];
  const book = EBOOK_COPY[lang];
  const { wallet } = useBookWallet(lang);
  const sale = priceIn(wallet, BOOK_OFFERS.sale);
  const full = priceIn(wallet, BOOK_OFFERS.full);
  const open = saleOpen();

  useEffect(() => {
    trackMeta('ViewContent', { value: BOOK_OFFERS.sale.brl, content_name: `${EBOOK.id}-sale`, content_type: 'product' });
  }, []);

  const date = new Date(BOOK_SALE.endsAt).toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'long', day: 'numeric', month: 'long',
  });
  const toBuy = (e: React.MouseEvent) => { e.preventDefault(); document.getElementById('buy')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  if (!open) {
    if (typeof window !== 'undefined') window.location.replace(LANG_PATH[lang]);
    return null;
  }

  return (
    <div className="se se-thanks fr-thanks sl" lang={lang}>
      <div className="se-wrap">
        <div className="se-thanks__card sl-hero">
          <p className="se-kicker">{c.kicker}</p>
          <h1 className="sl-title">{c.title}</h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sl-cover" src={`${IMG}/${lang}/cover.webp`} alt="Sweet Escape" width={240} height={383} />
          <p className="sl-lead">{rich(c.lead)}</p>
          <div className="sl-price">
            <p className="fr-offer__price">{sale}</p>
            <p className="fr-offer__was">{fill(c.was, { full })}</p>
          </div>
          <span className="fr-offer__until">⏳ {fill(c.until, { date })}</span>
          <ul className="sl-ticks">{c.ticks.map(t => <li key={t}>{t}</li>)}</ul>
          <a href="#buy" onClick={toBuy} className="se-btn se-btn--primary se-btn--big">{fill(c.buyTitle, { price: sale })}</a>
        </div>

        <section className="fr-block sl-recipes" aria-labelledby="sl-recipes">
          <h2 id="sl-recipes">{c.recipesTitle}</h2>
          <ul>
            {RECIPES.map((r, i) => (
              <li key={r.day} style={{ borderColor: r.hex }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.img} alt={book.recipes[i]?.alt ?? ''} loading="lazy" width={96} height={96} />
                <div>
                  <b style={{ color: r.hex === '#f7c600' ? '#8a6d00' : r.hex }}>{book.recipes[i]?.color}</b>
                  <span>{book.recipes[i]?.name}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="fr-block" id="buy">
          <h2>{fill(c.buyTitle, { price: sale })}</h2>
          <p className="sl-code">✓ {c.codeNote}</p>
          <EbookBuyBox lang={lang} offer={BOOK_SALE.code} />
          <p className="sl-next">{c.next}</p>
        </section>
      </div>
    </div>
  );
}
