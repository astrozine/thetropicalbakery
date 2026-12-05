'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { trackMeta } from '@/lib/metaPixel';
import { COACHING_COPY, COACHING_PRICES, type CoachingLang, type CoachingScreen } from '@/lib/coachingCopy';

/** Five screens (Andrew, 2026-12-05: fewer pages, nothing to scroll): promise, problem + the Reset, method, Dolly, prices. */
const SCREENS: CoachingScreen[] = ['start', 'reset', 'method', 'dolly', 'options'];
/** Older addresses the menu, e-mails and other pages still use: all land on the prices + free call screen. */
const LEGACY: Record<string, CoachingScreen> = { valores: 'options', conversa: 'options', sos: 'options', prices: 'options', faq: 'options' };
import { BookCall, LangSwitch, PHOTOS, PILLAR_TONES, Price, ServingIdeas, WaButton } from './coachingParts';
import '@/components/courses/courseApp.css';

/**
 * The coaching page on a phone works like an app (Andrew, 2026-12-05, the same pattern as the workshop booking in
 * CourseFlow.tsx): full screen, progress pills on top (tap one to jump), one chapter per screen, and one big button at
 * the bottom that says where it goes next ("Next: The method"). The free call is one tap away on every screen.
 *   start → the problem and the Reset → the method (Create opens onto her treats) → Dolly → prices, questions, free call.
 * Longer text sits behind taps. Each screen has its own address (#method …) so the phone's back button steps back.
 */

export default function CoachingFlow({ lang }: { lang: CoachingLang }) {
  const t = COACHING_COPY[lang];
  const [screen, setScreen] = useState<CoachingScreen>('start');
  const depth = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => {
      const raw = window.location.hash.replace('#', '');
      const h = (LEGACY[raw] ?? raw) as CoachingScreen;
      setScreen(SCREENS.includes(h) ? h : 'start');
    };
    read();
    const onPop = () => { depth.current = Math.max(0, depth.current - 1); read(); };
    // The site menu links here with #valores, #sos or #conversa. A link to the page we are already on changes the
    // address without any event, so read the hash again right after such a click.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.('a');
      if (a && a.hash && a.pathname === window.location.pathname) setTimeout(read, 50);
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', read);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', read);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  // While open, the site's own bottom bar and footer step aside (phones only, see courseApp.css).
  useEffect(() => {
    document.body.classList.add('ca-flow-on');
    return () => document.body.classList.remove('ca-flow-on');
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    if (screen === 'options') trackMeta('ViewContent', { content_name: `coaching: valores (${lang})` });
  }, [screen, lang]);

  const go = useCallback((s: CoachingScreen) => {
    depth.current += 1;
    history.pushState(null, '', s === 'start' ? window.location.pathname + window.location.search : `#${s}`);
    setScreen(s);
  }, []);
  const i = SCREENS.indexOf(screen);
  const back = () => {
    if (depth.current > 0) { history.back(); return; }
    go(SCREENS[Math.max(0, i - 1)]);
  };
  const nextScreen = SCREENS[i + 1];

  return (
    <div className="ca-app cc-app" role="main" aria-label="The Daily Tropical Reset">
      {/* Top: back, the chapters as pills (tap to jump), close */}
      <div className="ca-bar">
        {screen !== 'start'
          ? <button type="button" className="ca-round" onClick={back} aria-label={t.ui.back}>‹</button>
          : <span className="ca-round ca-round-ghost" aria-hidden />}
        <div className="ca-pills cc-pills" role="tablist" aria-label={`${t.ui.step} ${i + 1} ${t.ui.of} ${SCREENS.length}`}>
          {SCREENS.map((s, n) => (
            <button
              key={s} type="button" role="tab" aria-selected={s === screen} aria-label={t.ui.names[s]}
              className={n <= i ? 'on' : ''} onClick={() => s !== screen && go(s)}
            />
          ))}
        </div>
        <Link href="/" className="ca-round" aria-label={t.ui.close}>×</Link>
      </div>
      {screen === 'start'
        ? <div className="cc-where cc-where--lang"><LangSwitch lang={lang} label={t.ui.langLabel} /></div>
        : <p className="cc-where">{t.ui.step} {i + 1} {t.ui.of} {SCREENS.length} · <b>{t.ui.names[screen]}</b></p>}

      <div className="ca-body" ref={bodyRef}>
        {screen === 'start' && (
          <div className="ca-center cc-start">
            <div className="cc-start__stage">
              <span className="cc-start__bed" aria-hidden />
              <img className="cc-start__img" src={optimizedSrc(PHOTOS.hero, 640)} alt={t.hero.dollyAlt} fetchPriority="high" />
            </div>
            <span className="ca-kicker">{t.hero.brand}</span>
            <h1 className="ca-q">{t.hero.title}</h1>
            <p className="ca-sub cc-sub">{t.hero.sub}</p>
            <div className="ca-facts3">
              {t.hero.facts.map(f => <div key={f.big}><strong>{f.big}</strong><span>{f.small}</span></div>)}
            </div>
          </div>
        )}

        {screen === 'reset' && (
          <div className="ca-center ca-left">
            <span className="ca-kicker">{t.you.kicker}</span>
            <h1 className="ca-q">{t.you.title}</h1>
            <ul className="cc-painchips">{t.you.short.map(p => <li key={p}>{p}</li>)}</ul>
            <p className="cc-bridge">{t.you.bridge} <span aria-hidden>↓</span></p>
            <div className="cc-resetcard">
              <span className="cc-resetcard__kicker">{t.reset.kicker}</span>
              <h2 className="notranslate" translate="no">{t.reset.title}</h2>
              <p>{t.reset.short}</p>
              <p className="cc-resetcard__not">{t.reset.not}</p>
              <ul className="cc-promise cc-promise--light">{t.reset.promise.map(p => <li key={p}>{p}</li>)}</ul>
            </div>
          </div>
        )}

        {screen === 'method' && (
          <div className="ca-center ca-left">
            <span className="ca-kicker">{t.method.kicker}</span>
            <h1 className="ca-q">{t.method.title}</h1>
            <p className="cc-hint">{t.method.intro}</p>
            <div className="cc-pillars">
              {t.method.pillars.map((p, n) => (
                <details key={p.name} className={`cc-pillar cc-tone--${PILLAR_TONES[n]}`}>
                  <summary>
                    <span className="cc-pillar__n" aria-hidden>{n + 1}</span>
                    <span className="cc-pillar__txt"><b>{p.name}</b><span>{p.line}</span></span>
                  </summary>
                  <p>{p.text}</p>
                  {/* Nourish opens onto serving ideas (generated, labelled as such). */}
                  {n === 1 && <ServingIdeas {...t.taste.serving} className="cc-serving--in" />}
                  {/* Create opens onto Dolly's own treats: the one photo moment, where it proves the point. */}
                  {n === 2 && (
                    <div className="cc-pillar__pics">
                      {PHOTOS.taste.slice(0, 3).map((src, k) => (
                        <img key={src} src={optimizedSrc(src, 256)} alt={t.taste.alts[k]} width={1000} height={1333} loading="lazy" />
                      ))}
                    </div>
                  )}
                </details>
              ))}
            </div>
          </div>
        )}

        {screen === 'dolly' && (
          <div className="ca-center ca-left">
            <div className="cc-dolly-head">
              <span className="cc-dolly-head__bed" aria-hidden />
              <img src={optimizedSrc(PHOTOS.face, 384)} alt={t.dolly.photoAlt} width={760} height={760} />
              <div>
                <span className="ca-kicker">{t.dolly.kicker}</span>
                <h1 className="ca-q">{t.dolly.title}</h1>
              </div>
            </div>
            <ul className="cc-chips">{t.dolly.chips.map(c => <li key={c}>{c}</li>)}</ul>
            <p className="cc-lead">{t.dolly.lines[0]}</p>
            <blockquote className="cc-quote">“{t.dolly.quote}”</blockquote>
            <details className="cc-more">
              <summary>{t.ui.more}</summary>
              {t.dolly.lines.slice(1).map(l => <p key={l}>{l}</p>)}
              <Link href="/dolly" className="cc-textlink">{t.dolly.story} →</Link>
            </details>
          </div>
        )}

        {screen === 'options' && (
          <div className="ca-center ca-left">
            <span className="ca-kicker">{t.options.kicker}</span>
            <h1 className="ca-q">{t.options.title}</h1>
            <div className="cc-plan cc-plan--main">
              <span className="cc-badge">{t.options.reset.badge}</span>
              <div className="cc-plan__top">
                <div><h2 className="notranslate" translate="no">{t.options.reset.name}</h2><small>{t.options.reset.meta}</small></div>
                <Price brl={COACHING_PRICES.reset} lang={lang} />
              </div>
              <ul className="cc-gains cc-plan__list">{t.options.reset.items.map(x => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className="cc-plan cc-plan--row">
              <div className="cc-plan__top">
                <div><h2>{t.options.session.name}</h2><small>{t.options.session.meta}</small></div>
                <Price brl={COACHING_PRICES.session} lang={lang} />
              </div>
              <WaButton text={t.whatsapp.session} topic={`Coaching: sessão avulsa R$ ${COACHING_PRICES.session}`} lang={lang} className="cc-textlink">
                {t.options.session.cta} →
              </WaButton>
            </div>
            <details className="cc-extra">
              <summary><span className="cc-extra__badge">{t.options.taste.badge}</span>{t.options.taste.name}</summary>
              <p>{t.options.taste.text}</p>
              <WaButton text={t.whatsapp.taste} topic="Coaching: Reset do Paladar 14 dias" lang={lang} className="cc-textlink">
                {t.options.taste.cta} →
              </WaButton>
            </details>
            <details className="cc-extra">
              <summary>{t.faq.title}</summary>
              <div className="ca-faq cc-faq-in">
                {t.faq.items.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
              </div>
            </details>
          </div>
        )}
      </div>

      {/* Bottom: the one big button. The start, prices and last screens book the call; the others say where they go next. */}
      <div className="ca-foot cc-foot">
        {screen === 'start' ? (
          <>
            <BookCall className="ca-cta cc-cta" where="app: início" lang={lang} label={t.cta.short} />
            <button type="button" className="cc-cta2" onClick={() => go('reset')}>{t.cta.how} ›</button>
            <p className="ca-foot-note">{t.cta.note} · {t.cta.gift}</p>
          </>
        ) : screen === 'options' ? (
          <>
            <BookCall className="ca-cta cc-cta" where="app: valores" lang={lang} label={t.cta.short} />
            <p className="ca-foot-note">
              {t.final.wa}{' '}
              <WaButton text={t.whatsapp.reset} topic="Coaching: The Daily Tropical Reset" lang={lang} className="cc-inline">{t.final.waLink}</WaButton>
            </p>
          </>
        ) : (
          <>
            <button type="button" className="ca-cta" onClick={() => go(nextScreen)}>{t.ui.next}: {t.ui.names[nextScreen]} ›</button>
            <p className="ca-foot-note">
              <BookCall className="cc-inline" where={`app: ${screen}`} lang={lang} label={t.ui.orBook} />
            </p>
          </>
        )}
      </div>
    </div>
  );
}
