'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { trackMeta } from '@/lib/metaPixel';
import {
  COACHING_COPY, COACHING_PRICES, COACHING_SCREENS, type CoachingLang, type CoachingScreen,
} from '@/lib/coachingCopy';
import { BookCall, LangSwitch, PHOTOS, PILLAR_TONES, Price, STAY_HREF, WaButton } from './coachingParts';
import '@/components/courses/courseApp.css';

/**
 * The coaching page on a phone works like an app (Andrew, 2026-12-05, the same pattern as the workshop booking in
 * CourseFlow.tsx): full screen, progress pills on top (tap one to jump), one chapter per screen, and one big button at
 * the bottom that says where it goes next ("Next: The method"). The free call is one tap away on every screen.
 *   start → who it's for → the Reset → the method → a taste → Dolly → prices → questions + the free call.
 * Longer text sits behind taps. Each screen has its own address (#method …) so the phone's back button steps back.
 */

export default function CoachingFlow({ lang }: { lang: CoachingLang }) {
  const t = COACHING_COPY[lang];
  const [screen, setScreen] = useState<CoachingScreen>('start');
  const depth = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace('#', '') as CoachingScreen;
      setScreen(COACHING_SCREENS.includes(h) ? h : 'start');
    };
    read();
    const onPop = () => { depth.current = Math.max(0, depth.current - 1); read(); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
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
  const i = COACHING_SCREENS.indexOf(screen);
  const back = () => {
    if (depth.current > 0) { history.back(); return; }
    go(COACHING_SCREENS[Math.max(0, i - 1)]);
  };
  const nextScreen = COACHING_SCREENS[i + 1];

  return (
    <div className="ca-app cc-app" role="main" aria-label="The Daily Tropical Reset">
      {/* Top: back, the chapters as pills (tap to jump), close */}
      <div className="ca-bar">
        {screen !== 'start'
          ? <button type="button" className="ca-round" onClick={back} aria-label={t.ui.back}>‹</button>
          : <span className="ca-round ca-round-ghost" aria-hidden />}
        <div className="ca-pills cc-pills" role="tablist" aria-label={`${t.ui.step} ${i + 1} ${t.ui.of} ${COACHING_SCREENS.length}`}>
          {COACHING_SCREENS.map((s, n) => (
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
        : <p className="cc-where">{t.ui.step} {i + 1} {t.ui.of} {COACHING_SCREENS.length} · <b>{t.ui.names[screen]}</b></p>}

      <div className="ca-body" ref={bodyRef}>
        {screen === 'start' && (
          <div className="ca-center cc-start">
            <img className="cc-start__img" src={optimizedSrc(PHOTOS.hero, 640)} alt={t.hero.dollyAlt} fetchPriority="high" />
            <span className="ca-kicker">{t.hero.brand}</span>
            <h1 className="ca-q">{t.hero.title}</h1>
            <p className="ca-sub cc-sub">{t.hero.sub}</p>
            <div className="ca-facts3">
              {t.hero.facts.map(f => <div key={f.big}><strong>{f.big}</strong><span>{f.small}</span></div>)}
            </div>
          </div>
        )}

        {screen === 'you' && (
          <div className="ca-center ca-left">
            <span className="ca-kicker">{t.you.kicker}</span>
            <h1 className="ca-q">{t.you.title}</h1>
            <ul className="cc-pains">{t.you.items.map(p => <li key={p}>{p}</li>)}</ul>
            <p className="cc-turn">{t.you.turn}</p>
          </div>
        )}

        {screen === 'reset' && (
          <div className="ca-center ca-left">
            <span className="ca-kicker">{t.reset.kicker}</span>
            <h1 className="ca-q notranslate" translate="no">{t.reset.title}</h1>
            <p className="cc-lead">{t.reset.lead}</p>
            <p className="cc-not">{t.reset.not}</p>
            <h2 className="cc-h3">{t.reset.gainTitle}</h2>
            <ul className="cc-gains">{t.reset.gains.map(g => <li key={g}>{g}</li>)}</ul>
            <ul className="cc-promise">{t.reset.promise.map(p => <li key={p}>{p}</li>)}</ul>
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
                </details>
              ))}
            </div>
          </div>
        )}

        {screen === 'taste' && (
          <div className="ca-center ca-left">
            <span className="ca-kicker">{t.taste.kicker}</span>
            <h1 className="ca-q">{t.taste.title}</h1>
            <p className="cc-hint">{t.taste.intro}</p>
            <div className="cc-strip">
              {PHOTOS.taste.map((src, n) => (
                <img key={src} src={optimizedSrc(src, 384)} alt={t.taste.alts[n]} width={1000} height={1333} loading="lazy" />
              ))}
            </div>
            <details className="cc-day">
              <summary>{t.taste.dayTitle}</summary>
              <dl>{t.taste.day.map(d => <React.Fragment key={d.title}><dt>{d.title}</dt><dd>{d.text}</dd></React.Fragment>)}</dl>
              <p>{t.taste.dayNote}</p>
            </details>
          </div>
        )}

        {screen === 'dolly' && (
          <div className="ca-center ca-left">
            <div className="cc-dolly-head">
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
            <div className="cc-plan">
              <div className="cc-plan__top">
                <div><h2>{t.options.session.name}</h2><small>{t.options.session.meta}</small></div>
                <Price brl={COACHING_PRICES.session} lang={lang} />
              </div>
              <p className="cc-plan__suits cc-plan__suits--short">{t.options.session.suits}</p>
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
            <p className="cc-hint cc-free">{t.options.free}</p>
          </div>
        )}

        {screen === 'faq' && (
          <div className="ca-center ca-left">
            <span className="ca-kicker">{t.faq.kicker}</span>
            <h1 className="ca-q">{t.faq.title}</h1>
            <div className="ca-faq">
              {t.faq.items.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            </div>
            <div className="cc-final">
              <h2>{t.final.title}</h2>
              <p>{t.final.text}</p>
            </div>
            <a className="cc-textlink cc-stay" href={STAY_HREF[lang]}>{t.options.stay} →</a>
          </div>
        )}
      </div>

      {/* Bottom: the one big button. The start, prices and last screens book the call; the others say where they go next. */}
      <div className="ca-foot cc-foot">
        {screen === 'start' ? (
          <>
            <BookCall className="ca-cta cc-cta" where="app: início" lang={lang} label={t.cta.short} />
            <button type="button" className="cc-cta2" onClick={() => go('you')}>{t.cta.how} ›</button>
            <p className="ca-foot-note">{t.cta.note} · {t.cta.gift}</p>
          </>
        ) : screen === 'options' || screen === 'faq' ? (
          <>
            <BookCall className="ca-cta cc-cta" where={`app: ${screen}`} lang={lang} label={t.cta.short} />
            {screen === 'faq' ? (
              <p className="ca-foot-note">
                {t.final.wa}{' '}
                <WaButton text={t.whatsapp.reset} topic="Coaching: The Daily Tropical Reset" lang={lang} className="cc-inline">{t.final.waLink}</WaButton>
              </p>
            ) : (
              <button type="button" className="cc-cta2" onClick={() => go('faq')}>{t.ui.next}: {t.ui.names.faq} ›</button>
            )}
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
