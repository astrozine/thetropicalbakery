'use client';

import React from 'react';
import WhatsAppGate from '@/components/WhatsAppGate';
import { trackMeta } from '@/lib/metaPixel';
import { clearGoogleTranslate } from '@/lib/googleTranslate';
import { DOLLY_CALENDLY_URL, STORE_WHATSAPP } from '@/lib/siteContact';
import { COACHING_LANGS, COACHING_LANG_LABEL, COACHING_PATH, type CoachingLang } from '@/lib/coachingCopy';
import { formatForeign, useExchangeRates } from '@/lib/currency';

/* Pieces both versions of the coaching page share: the phone flow (CoachingFlow) and the computer page (CoachingDesktop). */

/** Real photos only (Dolly, 2026-12-05: no stock, nothing that looks AI-made). All are her own treats or her. */
export const PHOTOS = {
  hero: '/coaching/dolly-hero.webp', // 1000x1333, Dolly with a tray of her bonbons in the garden
  portrait: '/dolly/dolly-spatula.jpg', // 1200x1600
  face: '/dolly/dolly-face.jpg', // 760x760
  /** "A taste": Dolly's treats, all 3:4 portraits shown at their own shape. Lines up with copy.taste.alts. */
  taste: ['/b2b-hero/treat-4.jpg', '/b2b-hero/treat-1.jpg', '/b2b-hero/treat-2.jpg', '/b2b-hero/treat-8.jpg'],
  /** Generated serving ideas (2026-12-05), shown only under a "serving ideas" label. Lines up with copy.taste.serving.names. */
  serving: [
    { src: '/coaching/serving-ideas/buddha-bowl.webp', w: 1152, h: 1152, alt: 'Buddha bowl with chickpeas, kale, watermelon radish, sweet potato and turmeric tahini' },
    { src: '/coaching/serving-ideas/rainbow-salad-platter.webp', w: 1152, h: 1152, alt: 'Rainbow salad platter' },
    { src: '/coaching/serving-ideas/arugula-mushroom-walnut-salad.webp', w: 1200, h: 800, alt: 'Arugula salad with roasted mushrooms and walnuts' },
    { src: '/coaching/serving-ideas/pumpkin-lentil-curry.webp', w: 1200, h: 800, alt: 'Pumpkin and lentil curry in a cast-iron pan' },
  ],
};

/** The serving ideas as a small labelled set. */
export function ServingIdeas({ title, note, names, className }: { title: string; note: string; names: string[]; className?: string }) {
  return (
    <div className={`cc-serving ${className ?? ''}`}>
      <p className="cc-serving__title">{title}</p>
      <div className="cc-serving__grid">
        {PHOTOS.serving.map((p, k) => (
          <figure key={p.src}>
            <img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
            <figcaption>{names[k]}</figcaption>
          </figure>
        ))}
      </div>
      <p className="cc-serving__note">{note}</p>
    </div>
  );
}

/** The top rung under the prices: the lived-in retreat (Andrew, 2026-11-25). */
export const STAY_HREF: Record<CoachingLang, string> = { pt: '/retreats', en: '/en/retreats', es: '/es/retiros', nl: '/en/retreats' };

export const waLink = (text: string) => `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}`;
/** The WhatsApp sign-up speaks Portuguese, English and Spanish; Dutch readers get English. */
export const gateLocale = (lang: CoachingLang) => (lang === 'nl' ? 'en' : lang);

/** The one call to action: Dolly's free 30-minute call on Calendly. */
export function BookCall({ label, className, where, lang, children }: {
  label?: string; className?: string; where: string; lang: CoachingLang; children?: React.ReactNode;
}) {
  return (
    <a
      href={DOLLY_CALENDLY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackMeta('Schedule', { content_name: `Coaching: conversa grátis (${where}, ${lang})` })}
    >
      {children ?? label}
    </a>
  );
}

export function WaButton({ text, topic, lang, className, children }: {
  text: string; topic: string; lang: CoachingLang; className?: string; children: React.ReactNode;
}) {
  return (
    <WhatsAppGate href={waLink(text)} topic={`${topic} (${lang})`} tags={['cursos']} locale={gateLocale(lang)} className={className}>
      {children}
    </WhatsAppGate>
  );
}

/** "R$ 497", plus "≈ US$ 87" (or euros on the Dutch page) for visitors reading in another language. */
export function Price({ brl, lang, className }: { brl: number; lang: CoachingLang; className?: string }) {
  const { rates } = useExchangeRates();
  const cur = lang === 'nl' ? 'EUR' : 'USD';
  const foreign = lang === 'pt' ? '' : formatForeign(brl, cur === 'EUR' ? rates.eur : rates.usd, cur);
  return (
    <p className={className ?? 'cc-price'}>
      R$ {brl}
      {foreign && <span className="cc-price__foreign">{foreign}</span>}
    </p>
  );
}

/**
 * PT · EN · ES · NL, each a hand-written page. Google Translate's cookie is cleared on the way, or it would go on
 * "translating" the page someone just picked into whatever language they had chosen in the menu before.
 */
export function LangSwitch({ lang, label, dark }: { lang: CoachingLang; label: string; dark?: boolean }) {
  return (
    <nav className={`cc-lang${dark ? ' cc-lang--dark' : ''} notranslate`} translate="no" aria-label={label}>
      {COACHING_LANGS.map(l => (
        <a
          key={l}
          href={COACHING_PATH[l]}
          hrefLang={l}
          lang={l}
          title={COACHING_LANG_LABEL[l]}
          aria-current={l === lang ? 'page' : undefined}
          className={l === lang ? 'is-on' : undefined}
          onClick={e => { e.preventDefault(); if (l === lang) return; clearGoogleTranslate(); window.location.href = COACHING_PATH[l]; }}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}

/** Pillar colours: Burle Marx beds (teal, guava, mango, espresso), one per pillar. */
export const PILLAR_TONES = ['teal', 'guava', 'mango', 'espresso'] as const;
