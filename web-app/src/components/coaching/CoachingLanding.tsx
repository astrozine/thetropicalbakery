'use client';

import React from 'react';
import Link from 'next/link';
import WhatsAppGate from '@/components/WhatsAppGate';
import { trackMeta } from '@/lib/metaPixel';
import { clearGoogleTranslate } from '@/lib/googleTranslate';
import { DOLLY_CALENDLY_URL, STORE_WHATSAPP } from '@/lib/siteContact';
import { COACHING_COPY, COACHING_LANGS, COACHING_LANG_LABEL, COACHING_PATH, COACHING_PRICES, type CoachingLang } from '@/lib/coachingCopy';
import { formatForeign, useExchangeRates } from '@/lib/currency';
import HandWrittenLang from '@/components/HandWrittenLang';

/*
 * The words come from Dolly herself: her Paradise Pantry guide (her basket question, the six building blocks, where
 * she shops, the "Food Healing Studio" pages) and the Food Healing ad inside Sweet Escape, written by hand in four
 * languages in src/lib/coachingCopy.ts. The page is about her whole way of eating, breakfast to dinner, told under her
 * own names only (see the note at the top of coachingCopy.ts), and it is written for women who may carry shame about
 * their weight, so there is no scale, no number and no before-and-after anywhere on it. The two prices (the 4-week
 * Reset and one session, Andrew 2026-11-25) live in COACHING_PRICES; the free call still comes first.
 */


/** The top rung under the prices: the lived-in retreat (Andrew, 2026-11-25). */
const STAY_LINK: Record<CoachingLang, { label: string; href: string }> = {
  pt: { label: 'Quer viver isso de perto? Venha passar uns dias na nossa casa em Itamambuca →', href: '/retreats' },
  en: { label: 'Want to live it up close? Come stay a few days in our home in Itamambuca →', href: '/en/retreats' },
  es: { label: '¿Quieres vivirlo de cerca? Ven unos días a nuestra casa en Itamambuca →', href: '/es/retiros' },
  nl: { label: 'Wil je het van dichtbij beleven? Kom een paar dagen bij ons logeren in Itamambuca →', href: '/en/retreats' },
};

/** "R$ 497", plus "≈ US$ 87" (or euros on the Dutch page) for visitors reading in another language. */
function Price({ brl, lang }: { brl: number; lang: CoachingLang }) {
  const { rates } = useExchangeRates();
  const cur = lang === 'nl' ? 'EUR' : 'USD';
  const foreign = lang === 'pt' ? '' : formatForeign(brl, cur === 'EUR' ? rates.eur : rates.usd, cur);
  return (
    <p className="fc-price__amount">
      R$ {brl}
      {foreign && <span className="fc-price__foreign">{foreign}</span>}
    </p>
  );
}

/** The seven colors of the plate (Dolly's own frame, from the seven colors of Sweet Escape). */
const COLOR_DOTS = ['#4f8a3a', '#d33a3a', '#6b3c8f', '#e67e22', '#e9c23a', '#f3ede0', '#8a5a2b'];
const FEEL_IMGS = ['/coaching/treat-raspberry.webp', '/coaching/people-garden.webp', '/coaching/people-street.webp'];
/** The six building blocks from Paradise Pantry, with the illustrations from the guide. */
const PANTRY_IMGS = ['fats', 'sweet', 'structure', 'flavors', 'toppings', 'color'].map(n => `/coaching/pantry-${n}.webp`);
/** The page is short now (Nov 2026): longer explanations sit behind these taps. */
const UI = {
  more: { pt: 'Ler mais', en: 'Read more', es: 'Leer más', nl: 'Lees meer' } as Record<CoachingLang, string>,
  moreQ: { pt: 'Mais perguntas', en: 'More questions', es: 'Más preguntas', nl: 'Meer vragen' } as Record<CoachingLang, string>,
};
const FAQ_SHOWN = 3;

const wa = (text: string) => `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}`;

function BookCall({ label, className, where, lang }: { label: string; className?: string; where: string; lang: CoachingLang }) {
  return (
    <a
      href={DOLLY_CALENDLY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackMeta('Schedule', { content_name: `Coaching: conversa grátis (${where}, ${lang})` })}
    >
      {label}
    </a>
  );
}

/**
 * PT · EN · ES · NL, each a hand-written page. Google Translate's cookie is cleared on the way, or it would go on
 * "translating" the page someone just picked into whatever language they had chosen in the menu before.
 */
function LangSwitch({ lang, label, dark }: { lang: CoachingLang; label: string; dark?: boolean }) {
  return (
    <nav className={`fc-lang${dark ? ' fc-lang--dark' : ''} notranslate`} translate="no" aria-label={label}>
      <span className="fc-lang__globe" aria-hidden>🌐</span>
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

/** Photos for "A day in the Reset" (2026-11-28). The two real ones are Dolly's own treats; the rest are the
 *  Paradise Pantry illustrations until Dolly sends photos of her own plates. */
const DAY_PHOTOS = [
  '/coaching/day-breakfast.webp', '/coaching/day-snack-am.webp', '/coaching/day-lunch.webp',
  '/coaching/day-snack-pm.webp', '/coaching/day-dinner.webp', '/coaching/day-sweet.webp',
];

export default function CoachingLanding({ lang = 'pt' }: { lang?: CoachingLang }) {
  const t = COACHING_COPY[lang];
  // The WhatsApp sign-up speaks Portuguese, English and Spanish; Dutch readers get English.
  const gateLocale = lang === 'nl' ? 'en' : lang;
  return (
    <main className="fc" lang={lang}>
      <HandWrittenLang lang={lang} paths={COACHING_PATH} />
      {/* ── HERO: Dolly over the Mata Atlântica, one clear next step ── */}
      <section className="fc-hero">
        <div className="fc-hero__bg" />
        <div className="fc-hero__inner">
          <div className="fc-hero__stage">
            <figure className="fc-hero__dolly">
              <img src="/coaching/dolly-hero.webp" alt={t.hero.dollyAlt} />
              <figcaption className="fc-hero__tag">
                <b>Dolly Van Dam</b>
                <span>{t.hero.tag}</span>
              </figcaption>
            </figure>
          </div>
          <div className="fc-hero__content">
            <LangSwitch lang={lang} label={t.langLabel} dark />
            <span className="fc-hero__kicker">{t.hero.kicker}</span>
            <h1 className="fc-hero__title notranslate" translate="no">The Daily<br />Tropical Reset</h1>
            <p className="fc-hero__text">{t.hero.text}</p>
            <p className="fc-hero__hi">{t.hero.hi}</p>
            <BookCall label={t.hero.cta} className="btn btn-secondary fc-hero__cta" where="topo" lang={lang} />
            <p className="fc-hero__note">{t.hero.note}</p>
            <span className="fc-hero__gift"><span aria-hidden>🎁</span> {t.hero.gift}</span>
          </div>
        </div>
      </section>

      {/* ── The feeling: her words, on a swipeable row of the women it is for ── */}
      <section className="fc-sec fc-feel">
        <p className="fc-feel__lead">{t.feel.lead}</p>
        <div className="fc-swipe">
          {t.feel.cards.map((p, i) => (
            <figure key={p.text} className="fc-feel__card">
              <img src={FEEL_IMGS[i]} alt={p.alt} loading="lazy" />
              <figcaption>{p.text}</figcaption>
            </figure>
          ))}
        </div>
        <h2 className="fc-feel__q">{t.feel.q[0]}<em>{t.feel.q[1]}</em>{t.feel.q[2]}</h2>
        <p className="fc-feel__not">{t.feel.not}</p>
      </section>

      {/* ── The promise (no scale, no counting, no before-and-after, no guilt) and the Marie Kondo method ── */}
      <section className="fc-sec fc-calm">
        <p className="fc-kicker" data-sign="🤍">{t.safe.kicker}</p>
        <h2 className="fc-h2">{t.safe.title}</h2>
        <p className="fc-intro">{t.safe.intro}</p>
        <ul className="fc-pills">{t.safe.items.map(s => <li key={s.title}>{s.title}</li>)}</ul>
        <details className="fc-more">
          <summary>{UI.more[lang]}</summary>
          <dl className="fc-dl">{t.safe.items.map(s => <React.Fragment key={s.title}><dt>{s.title}</dt><dd>{s.text}</dd></React.Fragment>)}</dl>
          <p>{t.safe.end}</p>
        </details>

        <div className="fc-rule" />
        <p className="fc-kicker" data-sign="✨">{t.kondo.kicker}</p>
        <h2 className="fc-h2">{t.kondo.title}</h2>
        <p className="fc-intro">{t.kondo.intro}</p>
        <details className="fc-more">
          <summary>{UI.more[lang]}</summary>
          <dl className="fc-dl">{t.kondo.items.map(k => <React.Fragment key={k.title}><dt>{k.title}</dt><dd>{k.text}</dd></React.Fragment>)}</dl>
        </details>
      </section>

      {/* ── Dolly's way: three rules, the seven colors, and a day in the Reset ── */}
      <section className="fc-band">
        <div className="fc-sec">
          <p className="fc-kicker fc-kicker--light" data-sign="🌿">{t.way.kicker}</p>
          <h2 className="fc-h2 fc-h2--light">{t.way.title}</h2>
          <p className="fc-intro fc-intro--light">{t.way.intro}</p>
          <ol className="fc-steps fc-steps--light">
            {t.way.items.map(w => (
              <li key={w.title}>
                <details>
                  <summary>{w.title}</summary>
                  <p>{w.text}</p>
                </details>
              </li>
            ))}
          </ol>

          <h3 className="fc-h3 fc-h3--light">{t.colors.title}</h3>
          <ul className="fc-dots">
            {t.colors.items.map((c, i) => (
              <li key={c.name} title={c.foods}><span style={{ background: COLOR_DOTS[i] }} aria-hidden />{c.name}</li>
            ))}
          </ul>
          <details className="fc-more fc-more--light">
            <summary>{t.colors.kicker}</summary>
            <p>{t.colors.intro}</p>
            <dl className="fc-dl">{t.colors.items.map(c => <React.Fragment key={c.name}><dt>{c.name}</dt><dd>{c.foods}</dd></React.Fragment>)}</dl>
          </details>
        </div>
      </section>

      <section className="fc-sec fc-day">
        <p className="fc-kicker" data-sign="🍽️">{t.day.kicker}</p>
        <h2 className="fc-h2">{t.day.title}</h2>
        <p className="fc-intro">{t.day.intro}</p>
        <div className="fc-swipe fc-swipe--cards">
          {t.day.items.map((d, i) => (
            <div key={d.title} className="fc-day__card">
              {/* Same order in every language: breakfast, morning snack, lunch, afternoon snack, dinner, the sweet. */}
              {DAY_PHOTOS[i] && <img className="fc-day__photo" src={DAY_PHOTOS[i]} alt="" loading="lazy" width={720} height={480} />}
              <h3>{d.title}</h3>
              <p>{d.text}</p>
            </div>
          ))}
        </div>
        <p className="fc-day__note">{t.day.note}</p>
      </section>

      {/* ── How it works, and a real slice of Paradise Pantry ── */}
      <section className="fc-sec fc-calm">
        <p className="fc-kicker" data-sign="🪜">{t.steps.kicker}</p>
        <h2 className="fc-h2">{t.steps.title}</h2>
        <ol className="fc-steps">
          {t.steps.items.map(s => (
            <li key={s.title}>
              <details>
                <summary>{s.title}</summary>
                <p>{s.text}</p>
              </details>
            </li>
          ))}
        </ol>

        <div className="fc-rule" />
        <p className="fc-kicker" data-sign="🧺">{t.pantry.kicker}</p>
        <h2 className="fc-h2">{t.pantry.title}</h2>
        <p className="fc-intro">{t.pantry.intro}</p>
        <div className="fc-swipe">
          {t.pantry.blocks.map((b, i) => (
            <figure key={b.title} className="fc-block">
              <img src={PANTRY_IMGS[i]} alt={b.title} loading="lazy" />
              <figcaption>{b.title}</figcaption>
            </figure>
          ))}
        </div>
        <details className="fc-more">
          <summary>{UI.more[lang]}</summary>
          <h3 className="fc-h3">{t.pantry.daily.kicker}</h3>
          <dl className="fc-dl">{t.pantry.daily.items.map(d => <React.Fragment key={d.title}><dt>{d.title}</dt><dd>{d.text}</dd></React.Fragment>)}</dl>
          <h3 className="fc-h3">{t.pantry.sweet}</h3>
          <dl className="fc-dl">{t.pantry.blocks.map(b => <React.Fragment key={b.title}><dt>{b.title}</dt><dd>{b.text}</dd></React.Fragment>)}</dl>
          {t.pantry.shop.map(sh => <p key={sh.lead}><b>{sh.lead}</b> {sh.text}</p>)}
          <p>{t.pantry.more}</p>
        </details>
      </section>

      {/* ── Dolly: a face and a few lines; her story is one tap away ── */}
      <section className="fc-sec fc-dolly">
        <div className="fc-dolly__head">
          <img className="fc-dolly__face" src="/coaching/dolly-spatula.webp" alt={t.dolly.photoAlt} loading="lazy" />
          <div>
            <p className="fc-kicker fc-kicker--start" data-sign="👩‍🍳">{t.dolly.kicker}</p>
            <h2 className="fc-h2 fc-h2--start">{t.dolly.title}</h2>
          </div>
        </div>
        <p className="fc-dolly__p3">{t.dolly.p3}</p>
        <details className="fc-more fc-more--start">
          <summary>{UI.more[lang]}</summary>
          <p>{t.dolly.p1}</p>
          <p>{t.dolly.p2}</p>
        </details>
        <Link href="/dolly" className="fc-link">{t.dolly.link}</Link>
      </section>

      {/* ── The way in: what's included, the two gifts, the free call ── */}
      <section id="conversa" className="fc-final">
        <div className="fc-final__bg" />
        <div className="fc-final__inner">
          <p className="fc-final__kicker">{t.final.kicker}</p>
          <h2 className="fc-final__title">{t.final.title}</h2>
          <ul className="fc-gifts">
            {t.final.gifts.map(g => <li key={g.title}><b>{g.title}</b><span>{g.text}</span></li>)}
          </ul>
          <BookCall label={t.final.cta} className="btn btn-secondary fc-final__cta" where="final" lang={lang} />
          <p className="fc-final__or">
            {t.final.or}{' '}
            <WhatsAppGate href={wa(t.whatsapp.reset)} topic={`Coaching: The Daily Tropical Reset (${lang})`} tags={['cursos']} locale={gateLocale} className="fc-final__wa">
              {t.final.wa}
            </WhatsAppGate>
          </p>
          <details className="fc-more fc-more--light fc-inc">
            <summary>{t.inc.title}</summary>
            <ul className="fc-inc__list">{t.inc.items.map(item => <li key={item}>{item}</li>)}</ul>
            <p>{t.inc.end}</p>
          </details>
        </div>
      </section>

      {/* ── The two prices: the 4-week Reset (through the free call) and one session ── */}
      <section id="valores" className="fc-sec fc-prices">
        <p className="fc-kicker" data-sign="🌿">{t.prices.kicker}</p>
        <h2 className="fc-h2">{t.prices.title}</h2>
        <div className="fc-prices__grid">
          <div className="fc-price fc-price--main">
            <span className="fc-sos__badge">{t.prices.reset.badge}</span>
            <h3 className="fc-price__name">{t.prices.reset.name}</h3>
            <Price brl={COACHING_PRICES.reset} lang={lang} />
            <p className="fc-price__text">{t.prices.reset.text}</p>
            <ul className="fc-price__list">{t.prices.reset.items.map(i => <li key={i}>{i}</li>)}</ul>
            <BookCall label={t.prices.reset.cta} className="btn btn-primary fc-price__cta" where="valores" lang={lang} />
          </div>
          <div className="fc-price">
            <h3 className="fc-price__name">{t.prices.session.name}</h3>
            <Price brl={COACHING_PRICES.session} lang={lang} />
            <p className="fc-price__text">{t.prices.session.text}</p>
            <WhatsAppGate href={wa(t.whatsapp.session)} topic={`Coaching: sessão avulsa R$ ${COACHING_PRICES.session} (${lang})`} tags={['cursos']} locale={gateLocale} className="btn btn-secondary fc-price__cta">
              {t.prices.session.cta}
            </WhatsAppGate>
          </div>
        </div>
        <p className="fc-prices__note">{t.prices.note}</p>
        <a className="fc-prices__stay" href={STAY_LINK[lang].href}>{STAY_LINK[lang].label}</a>
      </section>

      {/* ── The separate 2-week package ── */}
      <section id="sos" className="fc-sec fc-sos">
        <div className="fc-sos__card">
          <span className="fc-sos__badge">{t.sos.badge}</span>
          <h2 className="fc-h2 fc-h2--start">{t.sos.title}</h2>
          <p className="fc-sos__lead">{t.sos.lead}</p>
          <details className="fc-more fc-more--start">
            <summary>{UI.more[lang]}</summary>
            <dl className="fc-dl">{t.sos.weeks.map(w => <React.Fragment key={w.title}><dt>{w.title}</dt><dd>{w.text}</dd></React.Fragment>)}</dl>
          </details>
          <WhatsAppGate href={wa(t.whatsapp.sos)} topic={`Coaching: Reset SOS 2 semanas (${lang})`} tags={['cursos']} locale={gateLocale} className="btn btn-primary fc-sos__cta">
            {t.sos.cta}
          </WhatsAppGate>
        </div>
      </section>

      {/* ── FAQ: the first questions, the rest behind one tap ── */}
      <section className="fc-sec fc-faq">
        <h2 className="fc-h2">{t.faq.title}</h2>
        <div className="fc-faq__list">
          {t.faq.items.slice(0, FAQ_SHOWN).map(f => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        {t.faq.items.length > FAQ_SHOWN && (
          <details className="fc-more">
            <summary>{UI.moreQ[lang]}</summary>
            <div className="fc-faq__list">
              {t.faq.items.slice(FAQ_SHOWN).map(f => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </details>
        )}
        <div className="fc-faq__lang"><LangSwitch lang={lang} label={t.langLabel} /></div>
      </section>

      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </main>
  );
}

const CSS = `
.fc { background: var(--color-background); color: var(--color-text); overflow-x: hidden; }
.fc img { max-width: 100%; }
.fc-sec { padding: clamp(3.5rem, 8vw, 6rem) 1.25rem; max-width: 1100px; margin: 0 auto; }
.fc-kicker { display: flex; align-items: center; justify-content: center; gap: 0.6rem; color: #86651a; letter-spacing: 3px; text-transform: uppercase; font-size: 0.95rem; font-weight: 700; margin: 0 0 0.9rem; }
.fc-kicker--light { color: #e7c75a; }
.fc-h2 { font-family: var(--font-heading); font-size: clamp(1.45rem, 3.6vw, 2.5rem); line-height: 1.2; text-align: center; color: var(--color-primary); margin: 0 auto 1.1rem; max-width: 760px; }
.fc-h2--start { text-align: left; margin-left: 0; }
.fc-h2--light { color: #faf5ec; }
.fc-intro { text-align: center; max-width: 680px; margin: 0 auto 2.5rem; line-height: 1.75; color: #594a42; font-size: 1.05rem; }
.fc-intro--light { color: rgba(253,250,243,0.85); }

/* Hero */
.fc-hero { position: relative; min-height: 100vh; display: flex; align-items: center; overflow: hidden; background: #16201a; }
.fc-hero__bg { position: absolute; inset: 0; background: url("/dolly/hero-mata.webp") center / cover; filter: brightness(0.38) saturate(1.1); transform: scale(1.05); }
.fc-hero__inner { position: relative; z-index: 2; width: 100%; max-width: 1240px; margin: 0 auto; padding: 7rem 2rem 4.5rem; display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: center; }
/* Dolly in an arched frame, with the people she cooks for pinned around her like photos on a fridge. */
.fc-hero__stage { position: relative; width: min(100%, 470px); justify-self: center; padding: 2.5rem 3.5rem 3.5rem; }
.fc-hero__dolly { position: relative; margin: 0; z-index: 2; }
.fc-hero__dolly img { display: block; width: 100%; aspect-ratio: 3 / 4; object-fit: cover; object-position: center 20%; border-radius: 999px 999px 26px 26px; border: 6px solid #faf5ec; box-shadow: 0 34px 70px rgba(0,0,0,0.55); }
.fc-hero__tag { position: absolute; left: 50%; bottom: -1.4rem; transform: translateX(-50%) rotate(-2deg); background: #faf5ec; border: 1px solid rgba(212,175,55,0.7); border-radius: 14px; padding: 0.6rem 1.2rem; text-align: center; white-space: nowrap; box-shadow: 0 14px 30px rgba(0,0,0,0.4); }
.fc-hero__tag b { display: block; font-family: var(--font-heading); color: #2a1a12; font-size: 1rem; }
.fc-hero__tag span { font-size: 0.91rem; letter-spacing: 1.5px; text-transform: uppercase; color: #86651a; font-weight: 700; }
.fc-pol { position: absolute; z-index: 3; object-fit: cover; border: 5px solid #faf5ec; border-radius: 16px; box-shadow: 0 22px 44px rgba(0,0,0,0.5); }
.fc-pol--talk { top: 0; left: -1rem; width: 40%; aspect-ratio: 1; transform: rotate(-8deg); }
.fc-pol--studio { bottom: 3.5rem; right: -1.5rem; width: 38%; aspect-ratio: 4 / 5; transform: rotate(7deg); }
.fc-pol--table { top: 1.5rem; right: 0; width: 25%; aspect-ratio: 1; border-radius: 50%; transform: rotate(6deg); object-position: 50% 62%; }
.fc-hero__content { text-align: left; display: flex; flex-direction: column; align-items: flex-start; }
.fc-hero__hi { display: flex; gap: 0.8rem; align-items: center; background: rgba(253,250,243,0.1); border: 1px solid rgba(212,175,55,0.35); border-radius: 18px; padding: 0.7rem 1rem 0.7rem 0.7rem; margin: 0 0 1.6rem; max-width: 500px; backdrop-filter: blur(4px); }
.fc-hero__hi img { width: 54px; height: 54px; border-radius: 50%; object-fit: cover; border: 2px solid #c9a257; flex-shrink: 0; }
.fc-hero__hi p { margin: 0; color: #faf5ec; font-style: italic; font-size: 1rem; line-height: 1.5; }
.fc-hero__kicker { color: #c9a257; letter-spacing: 3px; text-transform: uppercase; font-size: 0.95rem; font-weight: 700; padding-bottom: 0.55rem; border-bottom: 1px solid rgba(212,175,55,0.45); margin-bottom: 1.4rem; }
.fc-hero__title { font-family: var(--font-heading); color: #fff; font-size: clamp(2.2rem, 7vw, 5.2rem); line-height: 1.08; margin: 0 0 1.3rem; text-shadow: 0 4px 30px rgba(0,0,0,0.5); }
.fc-hero__text { color: rgba(255,255,255,0.88); font-size: clamp(1.02rem, 2vw, 1.25rem); line-height: 1.75; font-weight: 300; max-width: 540px; margin: 0 0 1.6rem; }
.fc-hero__cta { padding: 1rem 2.4rem; font-size: 1.05rem; letter-spacing: 1px; }
.fc-hero__note { color: rgba(255,255,255,0.7); font-size: 0.975rem; margin: 0.8rem 0 1.2rem; }
.fc-hero__gift { display: inline-flex; gap: 0.5rem; align-items: center; background: rgba(253,250,243,0.96); color: #2a1a12; border: 1px solid rgba(212,175,55,0.7); border-radius: 999px; padding: 0.5rem 1.1rem; font-size: 0.99rem; font-weight: 600; box-shadow: 0 10px 24px rgba(0,0,0,0.35); }

/* The feeling */
.fc-feel { text-align: center; }
.fc-feel__lead { font-family: var(--font-heading); font-size: clamp(1.15rem, 2.6vw, 1.6rem); color: #2a1a12; margin: 0 0 2rem; }
.fc-feel__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; margin: 0 0 3rem; }
.fc-feel__card { position: relative; margin: 0; border-radius: 24px; overflow: hidden; box-shadow: 0 24px 50px -24px rgba(42,26,18,0.55); }
.fc-feel__card img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; }
.fc-feel__card figcaption { position: absolute; inset: auto 0 0 0; padding: 3.5rem 1.2rem 1.2rem; background: linear-gradient(to top, rgba(30,20,15,0.85), transparent); color: #fff; font-family: var(--font-heading); font-size: 1rem; line-height: 1.35; text-align: left; }
.fc-feel__q { font-family: var(--font-heading); font-size: clamp(1.6rem, 4.4vw, 2.8rem); line-height: 1.2; color: #1e5d54; margin: 0 0 1rem; }
.fc-feel__q em { font-style: normal; color: #86651a; }
.fc-feel__not { color: #8a6a3c; font-style: italic; font-size: 1.1rem; margin: 0; }

/* The promise: a soft card, four quiet points, no numbers anywhere */
.fc-safe { max-width: 980px; padding-top: 0; }
.fc-safe__card { background: #faf5ec; border: 1px solid rgba(212,175,55,0.45); border-radius: 30px; padding: clamp(1.8rem, 4vw, 3rem); box-shadow: 0 30px 60px -34px rgba(42,26,18,0.45); }
.fc-safe .fc-intro { margin-bottom: 1.8rem; }
.fc-safe__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.fc-safe__item { display: flex; gap: 0.9rem; align-items: flex-start; background: #fff; border-radius: 18px; padding: 1.1rem; border: 1px solid rgba(42,26,18,0.06); }
.fc-safe__item b { font-family: var(--font-heading); font-size: 1rem; color: #1e5d54; }
.fc-safe__item p { margin: 0.3rem 0 0; color: #594a42; line-height: 1.6; font-size: 1rem; }
.fc-safe__end { text-align: center; font-family: var(--font-heading); color: #2a1a12; font-size: 1.1rem; margin: 1.8rem 0 0; }

/* Cards */
.fc-kondo__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; }
.fc-card { background: #fff; border: 1px solid rgba(42,26,18,0.08); border-radius: 22px; padding: 1.8rem 1.5rem; height: 100%; box-shadow: 0 14px 34px -18px rgba(42,26,18,0.3); }
.fc-card h3 { font-family: var(--font-heading); font-size: 1.1rem; color: #2a1a12; margin: 1rem 0 0.5rem; }
.fc-card p { margin: 0; color: #594a42; line-height: 1.65; }

/* Steps */
.fc-steps { max-width: 820px; }
.fc-steps__list { list-style: none; padding: 0; margin: 1.5rem 0 0; display: grid; gap: 0.9rem; }
.fc-step { position: relative; display: grid; grid-template-columns: auto 1fr; gap: 1rem; align-items: start; background: #fff; border-radius: 18px; padding: 1.2rem 1.2rem 1.2rem 1.4rem; border: 1px solid rgba(42,26,18,0.08); }
.fc-step__n { position: absolute; top: -0.55rem; left: -0.55rem; width: 1.7rem; height: 1.7rem; border-radius: 50%; background: #c9a257; color: #2a1a12; font-weight: 800; font-size: 0.975rem; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.15); }
.fc-step h3 { font-family: var(--font-heading); font-size: 1.02rem; margin: 0.2rem 0 0.35rem; color: #2a1a12; }
.fc-step p { margin: 0; color: #594a42; line-height: 1.6; }

/* Pantry */
.fc-pantry { max-width: 1180px; }
.fc-pantry__sub { display: flex; align-items: center; justify-content: center; gap: 0.6rem; text-align: center; font-family: var(--font-heading); color: #1e5d54; font-size: 1.05rem; margin: 0 auto 1.1rem; max-width: 720px; line-height: 1.4; }
.fc-pantry__sub::before { content: attr(data-sign); font-size: 1.2rem; }
.fc-daily { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem; margin: 0 auto 2.4rem; max-width: 980px; }
.fc-daily__card { display: flex; gap: 1rem; align-items: flex-start; background: #fff; border: 1px solid rgba(42,26,18,0.08); border-radius: 22px; padding: 1.4rem 1.3rem; box-shadow: 0 14px 34px -18px rgba(42,26,18,0.3); }
.fc-daily__card b { font-family: var(--font-heading); font-size: 1.02rem; color: #1e5d54; }
.fc-daily__card p { margin: 0.35rem 0 0; color: #594a42; line-height: 1.6; font-size: 1rem; }
.fc-pantry__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.1rem; }
.fc-block { margin: 0; background: #fff; border-radius: 20px; overflow: hidden; border: 1px solid rgba(42,26,18,0.08); height: 100%; display: flex; flex-direction: column; }
.fc-block img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
.fc-block figcaption { padding: 1rem 1.1rem 1.2rem; display: grid; gap: 0.3rem; position: relative; }
.fc-block b { font-family: var(--font-heading); font-size: 1rem; color: #1e5d54; }
.fc-block span { color: #594a42; font-size: 1rem; line-height: 1.5; }
.fc-block .fc-block__n { position: absolute; top: -1.1rem; right: 1rem; width: 2rem; height: 2rem; border-radius: 50%; background: #1e5d54; color: #faf5ec; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 2px solid #faf5ec; }
.fc-shop { margin-top: 2.2rem; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.fc-shop > div { display: flex; gap: 0.9rem; align-items: flex-start; background: #f4ecdc; border-radius: 18px; padding: 1.1rem; }
.fc-shop p { margin: 0; line-height: 1.55; color: #2a1a12; font-size: 1rem; }
.fc-pantry__more { text-align: center; margin: 1.6rem 0 0; color: #8a6a3c; font-weight: 600; }

/* Dolly's way: three rules on the dark green, then the seven colors */
.fc-way { max-width: none; background: linear-gradient(160deg, #1e5d54 0%, #22342a 100%); }
.fc-way > * { max-width: 1040px; margin-left: auto; margin-right: auto; }
.fc-way__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.1rem; }
.fc-way__card { position: relative; height: 100%; background: rgba(253,250,243,0.07); border: 1px solid rgba(212,175,55,0.35); border-radius: 22px; padding: 1.8rem 1.4rem 1.6rem; }
.fc-way__n { position: absolute; top: -0.7rem; left: 1.2rem; width: 1.8rem; height: 1.8rem; border-radius: 50%; background: #c9a257; color: #2a1a12; font-weight: 800; font-size: 0.975rem; display: flex; align-items: center; justify-content: center; }
.fc-way__card h3 { font-family: var(--font-heading); font-size: 1.08rem; line-height: 1.3; color: #faf5ec; margin: 1rem 0 0.55rem; }
.fc-way__card p { margin: 0; color: rgba(253,250,243,0.8); line-height: 1.65; font-size: 1rem; }
.fc-colors { margin-top: 3.2rem; padding-top: 2.6rem; border-top: 1px solid rgba(212,175,55,0.25); }
.fc-colors__title { font-family: var(--font-heading); text-align: center; color: #faf5ec; font-size: clamp(1.3rem, 3vw, 2rem); margin: 0 0 0.9rem; }
.fc-colors__intro { margin-bottom: 1.8rem; }
.fc-colors__grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.75rem; }
.fc-colors__item { text-align: center; background: rgba(253,250,243,0.06); border: 1px solid rgba(212,175,55,0.3); border-radius: 18px; padding: 1.1rem 0.5rem; display: grid; justify-items: center; gap: 0.4rem; height: 100%; }
.fc-colors__item b { color: #faf5ec; font-family: var(--font-heading); font-size: 1rem; margin-top: 0.25rem; display: inline-flex; align-items: center; gap: 0.4rem; }
.fc-colors__dot { width: 0.7rem; height: 0.7rem; border-radius: 50%; display: inline-block; border: 1px solid rgba(253,250,243,0.5); }
.fc-colors__item > span { color: rgba(253,250,243,0.72); font-size: 0.94rem; line-height: 1.4; }

/* A day in the Reset */
.fc-day { max-width: 1100px; }
.fc-day__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.1rem; }
.fc-day__card { background: #f8f3e8; border-color: rgba(212,175,55,0.35); }
.fc-day__note { text-align: center; color: #8a6a3c; font-style: italic; margin: 1.6rem 0 0; }

/* Includes */
.fc-inc__wrap { display: grid; grid-template-columns: 0.85fr 1.15fr; gap: clamp(1.5rem, 5vw, 4rem); align-items: center; }
.fc-inc__photo { width: 100%; border-radius: 26px; transform: rotate(-2.5deg); box-shadow: 0 30px 60px -20px rgba(42,26,18,0.5); border: 6px solid #fff; }
.fc-inc .fc-kicker { justify-content: flex-start; }
.fc-inc__list { list-style: none; padding: 0; margin: 0 0 1.4rem; display: grid; gap: 0.55rem; }
.fc-inc__list li { position: relative; padding-left: 1.9rem; line-height: 1.55; color: #2a1a12; }
.fc-inc__list li::before { content: '✓'; position: absolute; left: 0; top: 0.05rem; width: 1.3rem; height: 1.3rem; border-radius: 50%; background: #1e5d54; color: #faf5ec; font-size: 0.925rem; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.fc-inc__end { font-style: italic; color: #8a6a3c; line-height: 1.7; margin: 0; }

/* SOS package */
.fc-sos { max-width: 900px; }
.fc-sos__card { position: relative; background: #fff; border: 2px solid #c9a257; border-radius: 28px; padding: clamp(1.6rem, 4vw, 2.8rem); box-shadow: 0 30px 60px -30px rgba(42,26,18,0.45); }
.fc-sos__badge { display: inline-block; background: #2a1a12; color: #e7c75a; font-size: 0.925rem; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; border-radius: 999px; padding: 0.4rem 0.95rem; margin-bottom: 1rem; }
.fc-sos__lead { color: #594a42; line-height: 1.7; margin: 0 0 1.5rem; }
.fc-sos__weeks { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.8rem; }
.fc-sos__week { display: flex; gap: 0.9rem; align-items: flex-start; background: #f8f3e8; border-radius: 18px; padding: 1.1rem; }
.fc-sos__week b { font-family: var(--font-heading); font-size: 1rem; color: #1e5d54; }
.fc-sos__week p { margin: 0.35rem 0 0; color: #594a42; line-height: 1.55; font-size: 1rem; }
.fc-sos__cta { display: inline-flex; }

/* Dolly */
.fc-dolly__wrap { display: grid; grid-template-columns: 0.8fr 1.2fr; gap: clamp(1.5rem, 5vw, 4rem); align-items: center; }
.fc-dolly__photo { width: 100%; border-radius: 26px; transform: rotate(2deg); box-shadow: 0 30px 60px -20px rgba(42,26,18,0.5); border: 6px solid #fff; }
.fc-dolly .fc-kicker { justify-content: flex-start; }
.fc-dolly p { line-height: 1.75; color: #594a42; }
.fc-dolly__p3 { font-family: var(--font-heading); color: #1e5d54; font-size: 1.08rem; }
.fc-link { color: #1e5d54; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }

/* Final */
.fc-final { position: relative; padding: clamp(4rem, 9vw, 7rem) 1.25rem; overflow: hidden; background: #2a1d16; text-align: center; }
.fc-final { background: #1e5d54; box-shadow: inset 0 0 0 0 transparent; }
/* A Burle Marx bed instead of the stretched forest photo (too small for wide screens, looked pixelated): teal ground,
   the Copacabana wave along the top, a guava stripe bed and a deep-green leaf bed in two corners. */
.fc-final__bg { position: absolute; inset: 0; background:
  radial-gradient(120% 90% at 105% 105%, #14453e 0 38%, transparent 38.2%),
  repeating-linear-gradient(135deg, rgba(238,140,156,0.9) 0 10px, transparent 10px 22px) left -70px bottom -70px / 240px 240px no-repeat; }
.fc-final__bg::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 28px;
  background: url("/email/calcadao.png") left top / auto 28px repeat-x; opacity: 0.9; }
.fc-final__bg::after { content: ''; position: absolute; left: -70px; bottom: -70px; width: 240px; height: 240px; border-radius: 0 999px 0 0;
  box-shadow: 0 0 0 4px #1e5d54, 0 0 0 6px #c9a257; }
@media (max-width: 699px) { .fc-final__bg { background: radial-gradient(120% 60% at 110% 108%, #14453e 0 30%, transparent 30.2%); } .fc-final__bg::after { display: none; } }
.fc-final__inner { position: relative; max-width: 760px; margin: 0 auto; }
.fc-final__kicker { color: #c9a257; letter-spacing: 4px; text-transform: uppercase; font-size: 0.96rem; font-weight: 700; margin: 0 0 0.8rem; }
.fc-final__title { font-family: var(--font-heading); color: #fff; font-size: clamp(1.6rem, 4.4vw, 2.8rem); margin: 0 0 2rem; }
.fc-gifts { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 2.2rem; }
.fc-gift { background: rgba(253,250,243,0.97); color: #2a1a12; border: 1px solid rgba(212,175,55,0.7); border-radius: 20px; padding: 1.4rem 1.2rem; display: grid; justify-items: center; gap: 0.5rem; }
.fc-gift b { font-family: var(--font-heading); font-size: 1rem; margin-top: 0.3rem; }
.fc-gift span { color: #594a42; font-size: 1rem; line-height: 1.5; }
.fc-final__cta { padding: 1rem 2.4rem; font-size: 1.05rem; }
.fc-final__or { color: rgba(255,255,255,0.8); margin: 1.3rem 0 0; font-size: 1rem; }
.fc-final__wa { color: #e7c75a; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; background: none; border: 0; cursor: pointer; font: inherit; padding: 0; }

/* Prices */
.fc-prices { max-width: 900px; }
.fc-prices__grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 1rem; margin-top: 1.4rem; align-items: start; }
.fc-price { background: #fff; border: 1px solid rgba(42,26,18,0.14); border-radius: 20px; padding: 1.4rem 1.3rem; text-align: left; display: flex; flex-direction: column; gap: 0.5rem; }
.fc-price--main { border: 2px solid #c9a257; }
.fc-price .fc-sos__badge { align-self: flex-start; margin-bottom: 0.2rem; }
.fc-price__name { font-family: var(--font-heading); color: #1e5d54; font-size: 1.15rem; margin: 0; }
.fc-price__amount { font-family: var(--font-heading); color: #2a1a12; font-size: 2rem; margin: 0; display: flex; align-items: baseline; gap: 0.6rem; flex-wrap: wrap; }
.fc-price__foreign { font-family: inherit; font-size: 1rem; color: #8a7a70; }
.fc-price__text { color: #594a42; line-height: 1.6; margin: 0; }
.fc-price__list { list-style: disc; margin: 0.2rem 0 0.4rem; padding-left: 1.2rem; color: #594a42; line-height: 1.6; }
.fc-price__cta { display: flex; justify-content: center; align-items: center; text-align: center; margin-top: 0.4rem; }
.fc-prices__note { text-align: center; color: #594a42; margin: 1.2rem auto 0; max-width: 620px; line-height: 1.6; font-size: 1rem; }
.fc-prices__stay { display: block; text-align: center; margin: 1rem auto 0; max-width: 620px; color: #1e5d54; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; line-height: 1.5; }
@media (max-width: 700px) { .fc-prices__grid { grid-template-columns: 1fr; } }

/* FAQ */
.fc-faq { max-width: 780px; }
.fc-faq__list { display: grid; gap: 0.7rem; margin-top: 1.4rem; }
.fc-faq details { background: #fff; border: 1px solid rgba(42,26,18,0.1); border-radius: 16px; padding: 1rem 1.2rem; }
.fc-faq summary { cursor: pointer; font-weight: 700; color: #2a1a12; }
.fc-faq details p { margin: 0.7rem 0 0; color: #594a42; line-height: 1.65; }

/* Language switch: PT · EN · ES · NL */
.fc-lang { display: inline-flex; align-items: center; gap: 0.2rem; padding: 0.25rem; border-radius: 999px; background: #fff; border: 1px solid rgba(42,26,18,0.12); margin: 0 0 1.4rem; }
.fc-lang__globe { font-size: 1rem; padding: 0 0.35rem 0 0.45rem; }
.fc-lang a { min-width: 2.6rem; padding: 0.42rem 0.7rem; border-radius: 999px; text-align: center; font-size: 0.95rem; font-weight: 800; letter-spacing: 1px; color: #2a1a12; text-decoration: none; }
.fc-lang a:hover { background: rgba(212,175,55,0.15); }
.fc-lang a.is-on { background: #c9a257; color: #2a1a12; }
.fc-lang--dark { background: rgba(253,250,243,0.1); border-color: rgba(212,175,55,0.45); backdrop-filter: blur(4px); }
.fc-lang--dark a { color: #faf5ec; }
.fc-lang--dark a.is-on { color: #2a1a12; }
.fc-faq__lang { display: flex; justify-content: center; margin-top: 2.5rem; }

/* Tablets */
@media (max-width: 900px) {
  .fc-pantry__grid { grid-template-columns: repeat(2, 1fr); }
  .fc-colors__grid { grid-template-columns: repeat(4, 1fr); }
  .fc-way__grid { grid-template-columns: 1fr; max-width: 560px; margin: 0 auto; }
  .fc-day__grid { grid-template-columns: 1fr 1fr; }
  .fc-shop { grid-template-columns: 1fr; }
}

/* Phones: the photos get their own little collage above the words, so nothing covers the text. */
@media (max-width: 767px) {
  .fc-hero { display: block; min-height: 0; }
  .fc-hero__inner { grid-template-columns: 1fr; gap: 2.2rem; padding: 6rem 1.25rem 3rem; }
  .fc-hero__stage { width: min(100%, 360px); padding: 1.5rem 2.6rem 2.4rem; }
  .fc-pol { border-width: 4px; border-radius: 12px; }
  .fc-pol--talk { left: -0.25rem; }
  .fc-pol--studio { right: -0.5rem; bottom: 2.6rem; }
  .fc-hero__tag { padding: 0.5rem 1rem; }
  .fc-hero__tag b { font-size: 1rem; }
  .fc-hero__tag span { font-size: 0.86rem; letter-spacing: 1px; }
  .fc-hero__content { text-align: center; align-items: center; }
  .fc-hero__hi { text-align: left; }
  .fc-hero__kicker { font-size: 0.9rem; letter-spacing: 2px; }
  .fc-feel__grid { grid-template-columns: 1fr; gap: 1rem; max-width: 380px; margin-left: auto; margin-right: auto; }
  .fc-feel__card img { aspect-ratio: 4 / 3; }
  .fc-hero__cta { width: 100%; max-width: 340px; padding: 1rem 1.2rem; }
  .fc-pantry__grid { grid-template-columns: 1fr 1fr; gap: 0.75rem; }
  .fc-block figcaption { padding: 0.85rem 0.8rem 1rem; }
  .fc-block b { font-size: 0.975rem; }
  .fc-block span { font-size: 0.95rem; }
  .fc-colors__grid { grid-template-columns: repeat(2, 1fr); }
  .fc-safe__grid, .fc-day__grid, .fc-daily { grid-template-columns: 1fr; }
  .fc-safe__card { border-radius: 22px; }
  .fc-inc__wrap, .fc-dolly__wrap { grid-template-columns: 1fr; }
  .fc-inc__photo, .fc-dolly__photo { max-width: 300px; margin: 0 auto; display: block; }
  .fc-h2--start { text-align: center; }
  .fc-inc .fc-kicker, .fc-dolly .fc-kicker { justify-content: center; }
  .fc-sos__weeks, .fc-gifts { grid-template-columns: 1fr; }
  .fc-sos__cta { width: 100%; justify-content: center; }
  .fc-final__cta { width: 100%; max-width: 340px; }
}

/* ══ CALMER, SHORTER PAGE (Andrew + Dolly, 2026-11-13): fewer sections, no emoji tiles, nothing tilted. ══ */
.fc-hero { min-height: 0; }
.fc-hero__inner { padding-top: 5.5rem; padding-bottom: 3.5rem; }
.fc-hero__stage { padding: 0 0 2rem; width: min(100%, 380px); }
.fc-hero__hi { background: none; border: 0; padding: 0; backdrop-filter: none; font-style: italic; color: rgba(253,250,243,0.8); font-size: 1rem; line-height: 1.6; margin: 0 0 1.6rem; display: block; }
.fc-kicker--start { justify-content: flex-start; }
.fc-h3 { font-family: var(--font-heading); font-weight: 700; font-size: 1.2rem; text-align: center; margin: 2rem 0 0.9rem; color: var(--color-primary); }
.fc-h3--light { color: #faf5ec; }
.fc-intro { margin-bottom: 1.4rem; }
.fc-rule { width: 48px; height: 1px; background: rgba(42,26,18,0.2); margin: 3rem auto; }

.fc-swipe { display: flex; gap: 0.8rem; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 -1.25rem 1.6rem; padding: 0.2rem 1.25rem 0.6rem; scrollbar-width: none; }
.fc-swipe::-webkit-scrollbar { display: none; }
.fc-swipe > * { scroll-snap-align: start; }
.fc-feel__card { flex: 0 0 72%; max-width: 300px; margin: 0; }
.fc-feel__card img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 14px; }
.fc-feel__card { background: #fffdf8; border-radius: 18px; overflow: visible; box-shadow: 0 18px 40px -24px rgba(42,26,18,0.45); }
.fc-feel__card img { border-radius: 18px 18px 0 0; }
/* Captions were clipped by the rounded corner (Dolly, 2026-12-05): roomy padding, upright text, no clipping. */
.fc-feel__card figcaption { position: static; background: none; color: #3d2f27; padding: 0.9rem 1.15rem 1.2rem; font-family: var(--font-heading); font-size: 1.12rem; line-height: 1.5; font-style: normal; text-align: left; overflow: visible; }
.fc-feel__q { margin-top: 0.6rem; }

.fc-pills { list-style: none; padding: 0; margin: 0 auto 0.6rem; display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; max-width: 640px; }
.fc-pills li { padding: 0.5rem 1rem; border-radius: 999px; border: 1px solid rgba(42,26,18,0.18); font-weight: 600; font-size: 1rem; color: #2a1a12; background: #fff; }

.fc-more { max-width: 680px; margin: 0.4rem auto 0; text-align: center; }
.fc-more[open] { text-align: left; }
.fc-more > summary { display: inline-flex; align-items: center; gap: 0.4rem; min-height: 44px; cursor: pointer; list-style: none; font-weight: 700; color: #1e5d54; text-decoration: underline; text-underline-offset: 4px; }
.fc-more > summary::-webkit-details-marker { display: none; }
.fc-more > summary::after { content: '+'; font-size: 1.2rem; text-decoration: none; transition: transform 0.2s ease; }
.fc-more[open] > summary::after { transform: rotate(45deg); }
.fc-more p { line-height: 1.75; color: #594a42; }
.fc-more--light > summary { color: #e7c75a; }
.fc-more--light p, .fc-more--light dd { color: rgba(253,250,243,0.82); }
.fc-more--light dt { color: #faf5ec; }
.fc-more--start { margin-left: 0; text-align: left; }
.fc-dl { margin: 0.4rem 0 1rem; display: grid; gap: 0.7rem; }
.fc-dl dt { font-weight: 700; color: #2a1a12; }
.fc-dl dd { margin: 0.1rem 0 0; line-height: 1.65; color: #594a42; }

.fc-band { background: #1f3326; }
.fc-band .fc-sec { padding-top: clamp(3.5rem, 8vw, 5.5rem); padding-bottom: clamp(3.5rem, 8vw, 5.5rem); }
.fc-rules { list-style: none; counter-reset: r; padding: 0; margin: 0 auto; max-width: 680px; display: grid; gap: 1.2rem; }
.fc-rules li { counter-increment: r; display: grid; grid-template-columns: 2.2rem 1fr; column-gap: 0.6rem; color: rgba(253,250,243,0.82); line-height: 1.65; }
.fc-rules li::before { content: counter(r); grid-row: span 2; font-family: var(--font-heading); font-size: 1.6rem; line-height: 1; color: #e7c75a; }
.fc-rules b { color: #faf5ec; font-family: var(--font-heading); font-weight: 700; font-size: 1.1rem; margin-bottom: 0.2rem; }
.fc-dots { list-style: none; padding: 0; margin: 0 auto 0.4rem; display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem 1rem; color: #faf5ec; font-size: 1rem; }
.fc-dots li { display: inline-flex; align-items: center; gap: 0.4rem; }
.fc-dots span { width: 12px; height: 12px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(255,255,255,0.3); }

.fc-swipe--cards .fc-day__card { flex: 0 0 74%; max-width: 280px; background: #fff; border: 1px solid rgba(42,26,18,0.1); border-radius: 4px; padding: 0 0 1.1rem; overflow: hidden; }
.fc-day__card h3, .fc-day__card p { padding: 0 1.2rem; }
.fc-day__photo { display: block; width: 100%; max-width: 100%; margin: 0 0 0.9rem; aspect-ratio: 3 / 2; object-fit: cover; }
.fc-day__card:nth-child(3n + 1) .fc-day__photo { border-radius: 0 0 999px 0 / 0 0 40% 0; }
.fc-day__card:nth-child(3n + 2) .fc-day__photo { border-radius: 0 0 0 999px / 0 0 0 40%; }
.fc-day__card h3 { font-family: var(--font-heading); font-weight: 700; font-size: 1.1rem; margin: 0 0 0.4rem; color: #2a1a12; }
.fc-day__card p { margin: 0; font-size: 1rem; line-height: 1.6; color: #594a42; }

.fc-steps { list-style: none; counter-reset: st; padding: 0; margin: 0 auto; max-width: 620px; border-top: 1px solid rgba(42,26,18,0.12); }
.fc-steps li { counter-increment: st; border-bottom: 1px solid rgba(42,26,18,0.12); }
.fc-steps summary { display: flex; align-items: center; gap: 0.8rem; min-height: 52px; cursor: pointer; list-style: none; font-weight: 600; color: #2a1a12; }
.fc-steps summary::-webkit-details-marker { display: none; }
.fc-steps summary::before { content: counter(st); font-family: var(--font-heading); color: #b8921f; width: 1.4rem; }
.fc-steps summary::after { content: '+'; margin-left: auto; color: #b8921f; font-size: 1.2rem; }
.fc-steps details[open] summary::after { content: '–'; }
.fc-steps p { margin: 0 0 1rem 2.2rem; line-height: 1.65; color: #594a42; }

.fc-block { flex: 0 0 42%; max-width: 200px; margin: 0; }
.fc-block img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 12px; }
.fc-block figcaption { padding: 0.45rem 0.1rem 0; font-size: 0.99rem; font-weight: 600; color: #2a1a12; }

.fc-dolly__head { display: flex; gap: 1rem; align-items: center; margin-bottom: 0.9rem; }
.fc-dolly__face { width: 92px; height: 92px; flex-shrink: 0; border-radius: 50%; object-fit: cover; }
.fc-dolly .fc-h2 { margin: 0; font-size: clamp(1.3rem, 4.6vw, 2rem); }
.fc-dolly .fc-kicker { margin-bottom: 0.3rem; }
.fc-dolly { max-width: 760px; }

.fc-gifts { list-style: none; padding: 0; margin: 0 auto 2rem; max-width: 520px; display: grid; gap: 0.8rem; text-align: left; }
.fc-gifts li { display: grid; gap: 0.15rem; padding: 0 0 0.8rem; border-bottom: 1px solid rgba(253,250,243,0.14); color: rgba(253,250,243,0.8); font-size: 1rem; line-height: 1.55; }
.fc-gifts b { color: #faf5ec; font-family: var(--font-heading); font-weight: 700; font-size: 1.05rem; }
.fc-final__title { font-weight: 500; }
.fc-inc { margin-top: 1.5rem; }
.fc-inc .fc-inc__list { color: rgba(253,250,243,0.85); }
.fc-sos__card { border: 1px solid rgba(42,26,18,0.14); border-radius: 20px; box-shadow: none; }
.fc-sos__cta { margin-top: 0.6rem; }
.fc-faq__list { gap: 0.5rem; }
.fc-faq details { border-radius: 12px; padding: 0.85rem 1.1rem; }

@media (min-width: 768px) {
  .fc-swipe { justify-content: center; flex-wrap: wrap; overflow: visible; margin: 0 0 1.8rem; padding: 0; }
  .fc-feel__card { flex: 0 0 calc(33.333% - 0.8rem); }
  .fc-swipe--cards .fc-day__card { flex: 0 0 calc(33.333% - 0.8rem); max-width: 320px; }
  .fc-block { flex: 0 0 calc(16.666% - 0.8rem); }
}
@media (max-width: 767px) {
  .fc-hero__inner { padding-top: 5rem; padding-bottom: 2.5rem; gap: 1.6rem; }
  .fc-hero__stage { width: min(100%, 230px); padding: 0 0 1.6rem; }
  .fc-sec { padding-top: 2.8rem; padding-bottom: 2.8rem; }
  .fc-rule { margin: 2.2rem auto; }
}
.fc-steps--light { border-color: rgba(253,250,243,0.16); }
.fc-steps--light li { border-color: rgba(253,250,243,0.16); }
.fc-steps--light summary { color: #faf5ec; font-family: var(--font-heading); font-weight: 700; font-size: 1.05rem; }
.fc-steps--light summary::before, .fc-steps--light summary::after { color: #e7c75a; }
.fc-steps--light p { color: rgba(253,250,243,0.82); }
.fc-faq .fc-more { background: none; border: 0; padding: 0; margin-top: 0.6rem; }
.fc-faq__list details > summary { list-style: none; display: flex; justify-content: space-between; gap: 1rem; }
.fc-faq__list details > summary::-webkit-details-marker { display: none; }
.fc-faq__list details > summary::after { content: '+'; color: #b8921f; font-size: 1.2rem; line-height: 1; }
.fc-faq__list details[open] > summary::after { content: '–'; }
`;
