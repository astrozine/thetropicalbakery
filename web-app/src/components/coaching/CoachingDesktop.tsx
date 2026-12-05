'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { COACHING_COPY, COACHING_PRICES, type CoachingLang, type CoachingScreen } from '@/lib/coachingCopy';
import { BookCall, LangSwitch, PHOTOS, PILLAR_TONES, Price, ServingIdeas, STAY_HREF, WaButton } from './coachingParts';

/**
 * The coaching page on a computer (Dolly's brief, 2026-12-05): short, editorial, Burle Marx. Each chapter has its own
 * layout so it never reads as one card grid repeated: split hero → four signposts → statement + numbered list → teal
 * band with the gains → four colour beds (the pillars) → photo garden + a day on the plate → Dolly → two plans →
 * questions + the closing teal bed. One call to action everywhere: the free 30-minute call.
 */

/** The numbered chapters of the page, in order. Every section carries its number, and ends with a cue to the next. */
const CHAPTERS: CoachingScreen[] = ['you', 'reset', 'method', 'taste', 'dolly', 'options'];
const num = (s: CoachingScreen) => CHAPTERS.indexOf(s) + 1;

/** "1 · Who it's for" over each section title. */
function Label({ s, names, light, center }: { s: CoachingScreen; names: Record<CoachingScreen, string>; light?: boolean; center?: boolean }) {
  return (
    <p className={`cc-label${light ? ' cc-label--light' : ''}${center ? ' cc-center' : ''}`}>
      <i>{num(s)}</i><span>{names[s]}</span>
    </p>
  );
}

/** "Next: 3 · The method ↓" at the foot of each section. */
function NextCue({ to, next, names, light }: { to: CoachingScreen; next: string; names: Record<CoachingScreen, string>; light?: boolean }) {
  return (
    <a href={`#cc-${to}`} className={`cc-nextcue${light ? ' cc-nextcue--light' : ''}`}>
      {next}: <b>{num(to)} · {names[to]}</b> <span aria-hidden>↓</span>
    </a>
  );
}
const BEDS = ['bm-bed-c', 'bm-bed-a', 'bm-bed-b', 'bm-bed-d'];

export default function CoachingDesktop({ lang }: { lang: CoachingLang }) {
  const t = COACHING_COPY[lang];
  const n = t.ui.names;
  // The booking button follows the reader once the hero's own button has scrolled away.
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    const on = () => setSticky(window.scrollY > 650);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="cc-d">
      <BookCall className={`cc-sticky${sticky ? ' is-on' : ''}`} where="botão fixo" lang={lang} label={t.cta.short} />
      {/* ── 1. Hero: the promise on the left, Dolly in a gold-ringed garden bed on the right ── */}
      <section className="cc-hero">
        <div className="cc-hero__bed" aria-hidden />
        <div className="cc-wrap cc-hero__grid">
          <div className="cc-hero__text">
            <LangSwitch lang={lang} label={t.ui.langLabel} dark />
            <p className="cc-kicker cc-kicker--gold">{t.hero.brand}</p>
            <h1 className="cc-hero__title">{t.hero.title}</h1>
            <p className="cc-hero__sub">{t.hero.sub}</p>
            <BookCall className="cc-btn cc-btn--gold" where="topo" lang={lang} label={t.cta.label} />
            <p className="cc-hero__note">{t.cta.note} · {t.cta.gift}</p>
          </div>
          <figure className="cc-hero__fig">
            <img className="bm-bed-c" src={optimizedSrc(PHOTOS.hero, 640)} alt={t.hero.dollyAlt} width={1000} height={1333} fetchPriority="high" />
          </figure>
        </div>
      </section>

      {/* ── 2. Four signposts: who, what, how, why Dolly; then the chapters as jump links ── */}
      <section className="cc-signs">
        <div className="cc-wrap">
          <ul className="cc-signs__grid">
            {t.hero.signs.map(s => <li key={s.label}><span>{s.label}</span><b>{s.text}</b></li>)}
          </ul>
          <nav className="cc-jumps" aria-label={t.ui.step}>
            {CHAPTERS.map(j => <a key={j} href={`#cc-${j}`}><i>{num(j)}</i>{n[j]}</a>)}
          </nav>
        </div>
      </section>

      {/* ── 3. Who it's for: a big statement beside the four familiar struggles ── */}
      <section id="cc-you" className="cc-sec cc-you">
        <div className="cc-wrap cc-you__grid">
          <div>
            <Label s="you" names={n} />
            <h2 className="cc-h2">{t.you.title}</h2>
            <p className="cc-you__turn">{t.you.turn}</p>
          </div>
          <ol className="cc-you__list">{t.you.items.map(p => <li key={p}>{p}</li>)}</ol>
        </div>
        <div className="cc-wrap"><NextCue to="reset" next={t.ui.next} names={n} /></div>
      </section>

      {/* ── 4. The Reset: teal band under the Copacabana wave, the gains on a linen card ── */}
      <div className="bm-calcadao bm-calcadao--gold" aria-hidden />
      <section id="cc-reset" className="cc-sec cc-reset">
        <div className="cc-wrap cc-reset__grid">
          <div>
            <Label s="reset" names={n} light />
            <h2 className="cc-h2 cc-h2--light notranslate" translate="no">{t.reset.title}</h2>
            <p className="cc-reset__lead">{t.reset.lead}</p>
            <p className="cc-reset__not">{t.reset.not}</p>
            <ul className="cc-promise cc-promise--light">{t.reset.promise.map(p => <li key={p}>{p}</li>)}</ul>
            <p className="cc-reset__line">{t.reset.promiseLine}</p>
          </div>
          <div className="cc-gaincard">
            <h3>{t.reset.gainTitle}</h3>
            <ul className="cc-gains">{t.reset.gains.map(g => <li key={g}>{g}</li>)}</ul>
          </div>
        </div>
        <div className="cc-wrap"><NextCue to="method" next={t.ui.next} names={n} light /></div>
      </section>

      {/* ── 5. The method: four colour beds, one per pillar ── */}
      <section id="cc-method" className="cc-sec cc-method">
        <div className="cc-wrap">
          <Label s="method" names={n} center />
          <h2 className="cc-h2 cc-center">{t.method.title}</h2>
          <ol className="cc-beds">
            {t.method.pillars.map((p, n) => (
              <li key={p.name} className={`cc-bed cc-tone--${PILLAR_TONES[n]}`}>
                <div className="cc-bed__head"><i>{n + 1}</i><b>{p.name}</b></div>
                <p className="cc-bed__line">{p.line}</p>
                <p className="cc-bed__text">{p.text}</p>
              </li>
            ))}
          </ol>
          <NextCue to="taste" next={t.ui.next} names={n} />
        </div>
      </section>

      {/* ── 6. A taste: Dolly's real treats in garden beds, and a day on the plate as a timeline ── */}
      <section id="cc-taste" className="cc-sec cc-taste">
        <div className="cc-wrap">
          <div className="cc-taste__head">
            <div>
              <Label s="taste" names={n} />
              <h2 className="cc-h2">{t.taste.title}</h2>
            </div>
            <p className="cc-taste__intro">{t.taste.intro}</p>
          </div>
          <div className="cc-garden">
            {PHOTOS.taste.map((src, n) => (
              <img key={src} className={`${BEDS[n]} bm-ring`} src={optimizedSrc(src, 640)} alt={t.taste.alts[n]} width={1000} height={1333} loading="lazy" />
            ))}
          </div>
          <ServingIdeas {...t.taste.serving} />
          <h3 className="cc-h3 cc-center">{t.taste.dayTitle}</h3>
          <ol className="cc-timeline">
            {t.taste.day.map(d => <li key={d.title}><b>{d.title}</b><span>{d.text}</span></li>)}
          </ol>
          <p className="cc-hint cc-center">{t.taste.dayNote}</p>
          <NextCue to="dolly" next={t.ui.next} names={n} />
        </div>
      </section>

      {/* ── 7. Meet Dolly: portrait bed on the left, her words on the right ── */}
      <section id="cc-dolly" className="cc-sec cc-dolly">
        <div className="cc-wrap cc-dolly__grid">
          <figure className="cc-dolly__fig">
            <img className="bm-bed-a bm-ring" src={optimizedSrc(PHOTOS.portrait, 640)} alt={t.dolly.photoAlt} width={1200} height={1600} loading="lazy" />
          </figure>
          <div>
            <Label s="dolly" names={n} />
            <h2 className="cc-h2">{t.dolly.title}</h2>
            <ul className="cc-chips">{t.dolly.chips.map(c => <li key={c}>{c}</li>)}</ul>
            {t.dolly.lines.map(l => <p key={l} className="cc-dolly__p">{l}</p>)}
            <blockquote className="cc-quote">“{t.dolly.quote}”</blockquote>
            <Link href="/dolly" className="cc-textlink">{t.dolly.story} →</Link>
          </div>
        </div>
        <div className="cc-wrap"><NextCue to="options" next={t.ui.next} names={n} /></div>
      </section>

      {/* ── 8. The two plans, the optional 14-day extra underneath ── */}
      <section id="cc-options" className="cc-sec cc-options">
        {/* Older addresses (site menu, Recipe Journal, e-mails): #valores and #conversa land on the prices. */}
        <span id="valores" className="cc-anchor" aria-hidden />
        <span id="conversa" className="cc-anchor" aria-hidden />
        <div className="cc-wrap cc-options__wrap">
          <Label s="options" names={n} center />
          <h2 className="cc-h2 cc-center">{t.options.title}</h2>
          <div className="cc-plans">
            <div className="cc-plan cc-plan--main">
              <span className="cc-badge">{t.options.reset.badge}</span>
              <h3 className="notranslate" translate="no">{t.options.reset.name}</h3>
              <small>{t.options.reset.meta}</small>
              <Price brl={COACHING_PRICES.reset} lang={lang} />
              <p className="cc-plan__suits">{t.options.reset.suits}</p>
              <ul className="cc-gains">{t.options.reset.items.map(x => <li key={x}>{x}</li>)}</ul>
              <BookCall className="cc-btn cc-btn--dark" where="valores" lang={lang} label={t.options.reset.cta} />
            </div>
            <div className="cc-plan">
              <h3>{t.options.session.name}</h3>
              <small>{t.options.session.meta}</small>
              <Price brl={COACHING_PRICES.session} lang={lang} />
              <p className="cc-plan__suits">{t.options.session.suits}</p>
              <WaButton text={t.whatsapp.session} topic={`Coaching: sessão avulsa R$ ${COACHING_PRICES.session}`} lang={lang} className="cc-btn cc-btn--line">
                {t.options.session.cta}
              </WaButton>
            </div>
          </div>
          <p className="cc-hint cc-center cc-free">{t.options.free}</p>
          <div id="sos" className="cc-extra-row">
            <span className="cc-extra__badge">{t.options.taste.badge}</span>
            <div>
              <h3>{t.options.taste.name}</h3>
              <p>{t.options.taste.text}</p>
            </div>
            <WaButton text={t.whatsapp.taste} topic="Coaching: Reset do Paladar 14 dias" lang={lang} className="cc-textlink">
              {t.options.taste.cta} →
            </WaButton>
          </div>
          <a className="cc-textlink cc-center cc-stay" href={STAY_HREF[lang]}>{t.options.stay} →</a>

          {/* The page ends here (Andrew, 2026-12-05): a few quick answers, then the footer. */}
          <h3 className="cc-faq__title">{t.faq.title}</h3>
          <div className="cc-faq">
            {t.faq.items.filter((_, k) => k !== 4).map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
          <p className="cc-faq__wa">
            {t.final.wa}{' '}
            <WaButton text={t.whatsapp.reset} topic="Coaching: The Daily Tropical Reset" lang={lang} className="cc-inline">{t.final.waLink}</WaButton>
          </p>
        </div>
      </section>

    </div>
  );
}
