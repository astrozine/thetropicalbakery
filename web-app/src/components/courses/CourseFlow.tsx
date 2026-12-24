'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { pingAlerts } from '@/lib/pingAlerts';
import { trackMeta } from '@/lib/metaPixel';
import { optimizedSrc } from '@/lib/thumbs';
import { STORE_WHATSAPP } from '@/lib/siteContact';
import WhatsAppGate from '@/components/WhatsAppGate';
import { PRICE_FAQ, courseBySlug } from '@/lib/courseContent';
import {
  WORKSHOP_BREAK, WORKSHOP_HOURS, WORKSHOP_MAX_GUESTS, WORKSHOP_MIN_GUESTS, WORKSHOP_PRICE_BRL, WORKSHOP_START,
  todayIso, workshopDateError, workshopTotalBRL,
} from '@/lib/workshopDates';
import './courseApp.css';

/**
 * The course page on a phone works like an app (Andrew, 2026-12-04): people arrive from Instagram after scrolling all
 * day, so here they tap instead of scroll. Full screen, a row of progress pills on top, one question per screen and
 * one big button at the bottom (the pattern Andrew liked in his wedding project, in the bakery's own look):
 *   1 aula      photo, what it is, when / price / where   (side doors: "Como é a aula", "Dúvidas")
 *   2 pessoas   how many people, with the live total
 *   3 dia       the next two weeks (never past the last day before the break)
 *   4 nome      your name
 *   5 contato   WhatsApp + e-mail
 *   6 confirmar the summary and "Reservar"
 *   then pronto (sent).
 * Each screen has its own address (#dia...) so the phone's back button steps back. The booking saves the same
 * course_registrations row as the old form, so Admin › Inscrições and the team alert e-mail (pingAlerts) keep working.
 * Hours, price and the break come from src/lib/workshopDates.ts. Computers get CourseDesktop.tsx instead.
 */

type Screen = 'aula' | 'pessoas' | 'dia' | 'nome' | 'contato' | 'confirmar' | 'pronto' | 'como' | 'duvidas';
const STEPS: Screen[] = ['aula', 'pessoas', 'dia', 'nome', 'contato', 'confirmar'];
const ALL: Screen[] = [...STEPS, 'pronto', 'como', 'duvidas'];
const END_HOUR = `${parseInt(WORKSHOP_START, 10) + WORKSHOP_HOURS}h`;
const DAYS_SHOWN = 14;

/** Brazilians like to chat with Dolly before they pick a date (Andrew, 2026-12-07). Goes through WhatsAppGate (repo rule). */
function waHref(courseTitle: string) {
  return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(`Oi Dolly, quero saber do curso "${courseTitle}"`)}`;
}
function WaButton({ title }: { title: string }) {
  return (
    <WhatsAppGate className="ca-wa" href={waHref(title)} topic={`Curso: ${title} (dúvidas)`} tags={['cursos']} locale="pt">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
      <span>Dúvidas? Chame a Dolly no WhatsApp</span>
    </WhatsAppGate>
  );
}

/** Andrew, 2026-12-07: the step screens felt bare. One of the course's own food photos on top of each step, natural shape. */
function StepPhoto({ src, small }: { src?: string; small?: boolean }) {
  if (!src) return null;
  return <img className={`ca-step-img${small ? ' is-small' : ''}`} src={optimizedSrc(src, 750)} alt="Doce da aula da Dolly" />;
}

const WEEKDAY = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAY_LONG = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTH = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function parts(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`);
  return { wd: d.getUTCDay(), day: d.getUTCDate(), month: d.getUTCMonth() };
}
/** 'sábado, 5 de dez' */
function longDay(iso: string) {
  if (!iso) return '';
  const p = parts(iso);
  return `${WEEKDAY_LONG[p.wd]}, ${p.day} de ${MONTH[p.month]}`;
}
/** Two weeks of days from tomorrow, or from the return date once the break has started. */
function calendarDays(today: string): string[] {
  let start = addDays(today, 1);
  if (WORKSHOP_BREAK && start > WORKSHOP_BREAK.lastDayBefore && start < WORKSHOP_BREAK.firstDayAfter) {
    start = WORKSHOP_BREAK.firstDayAfter;
  }
  return Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(start, i));
}
const brl = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;

export default function CourseFlow({ slug }: { slug: string }) {
  const c = courseBySlug(slug)!;
  const [screen, setScreen] = useState<Screen>('aula');
  const [today, setToday] = useState('');
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState(WORKSHOP_MIN_GUESTS);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'email', string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const depth = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Each screen is an address, so the phone's back button steps back one screen. pushState fires no hashchange,
  // and "pronto" is only reachable by sending, so reopening the address never shows it.
  useEffect(() => {
    setToday(todayIso());
    const read = () => {
      const h = window.location.hash.replace('#', '') as Screen;
      setScreen(ALL.includes(h) && h !== 'pronto' ? h : 'aula');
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

  const go = useCallback((s: Screen) => {
    depth.current += 1;
    history.pushState(null, '', s === 'aula' ? window.location.pathname + window.location.search : `#${s}`);
    setScreen(s);
  }, []);
  const back = () => {
    if (depth.current > 0) { history.back(); return; }
    const i = STEPS.indexOf(screen);
    go(i > 0 ? STEPS[i - 1] : 'aula');
  };

  // Someone who lands mid-way (a shared #contato link) without a day picked starts at the calendar.
  useEffect(() => {
    if (['nome', 'contato', 'confirmar'].includes(screen) && !date) setScreen('dia');
  }, [screen, date]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    if (screen === 'pessoas') trackMeta('ViewContent', { content_name: `curso: ${c.title}` });
  }, [screen, c.title]);

  const days = useMemo(() => (today ? calendarDays(today) : []), [today]);
  const total = workshopTotalBRL(guests);
  const priceLine = guests === 1
    ? `Aula particular: ${brl(total)} (paga ${WORKSHOP_MIN_GUESTS} vagas)`
    : `${brl(WORKSHOP_PRICE_BRL)} cada · ${brl(total)} no total`;

  const checkName = () => {
    if (!name.trim()) { setErrors({ name: 'Escreva seu nome.' }); return; }
    go('contato');
  };
  const checkContact = () => {
    const errs: typeof errors = {};
    const digits = phone.replace(/\D/g, '');
    if (!digits) errs.phone = 'Escreva seu WhatsApp com DDD.';
    else if (digits.length < 10) errs.phone = 'Faltam números: DDD + número.';
    if (!email.trim()) errs.email = 'Escreva seu e-mail.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Esse e-mail parece incompleto.';
    setErrors(errs);
    if (!Object.keys(errs).length) go('confirmar');
  };

  const send = async () => {
    if (status === 'sending') return;
    if (workshopDateError(date)) { go('dia'); return; }
    setStatus('sending');
    const digits = phone.replace(/\D/g, '');
    const whatsapp = digits.length === 11 && !digits.startsWith('55') ? `55${digits}` : digits;
    const row = {
      customer_name: name.trim(),
      email: email.trim(),
      customer_whatsapp: whatsapp,
      interest_type: 'curso',
      specific_interest: c.enquiry,
      requested_date: date,
      focus_areas: [] as string[],
    };
    const extra = { group_size: guests, message: message.trim() || null };
    try {
      let { error } = await supabase.from('course_registrations').insert([{ ...row, ...extra }]);
      // Never lose what they wrote if the newer columns are missing: fold it into the interest line.
      if (error) {
        const folded = [c.enquiry, `${guests} pessoa(s)`, extra.message ? `Mensagem: ${extra.message}` : ''].filter(Boolean).join(' | ');
        ({ error } = await supabase.from('course_registrations').insert([{ ...row, specific_interest: folded }]));
      }
      if (error) throw error;
      pingAlerts();
      trackMeta('Lead', { content_name: 'curso', value: total, currency: 'BRL' });
      supabase.rpc('email_contact_upsert', {
        p_email: email.trim(), p_full_name: name.trim(), p_tags: ['cursos'], p_source: 'inscricao_curso',
      }).then(() => {}, () => {});
      setStatus('idle');
      go('pronto');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const stepIndex = STEPS.indexOf(screen);
  const isSide = screen === 'como' || screen === 'duvidas';

  // The one big button at the bottom of each screen.
  const cta: { label: string; onClick: () => void; disabled?: boolean; note?: string } | null = (() => {
    switch (screen) {
      case 'aula': case 'como': case 'duvidas': return { label: 'Reservar minha aula', onClick: () => go('pessoas') };
      case 'pessoas': return { label: 'Continuar', onClick: () => go('dia') };
      case 'dia': return { label: date ? 'Continuar' : 'Toque num dia', onClick: () => go('nome'), disabled: !date };
      case 'nome': return { label: 'Continuar', onClick: checkName };
      case 'contato': return { label: 'Continuar', onClick: checkContact };
      case 'confirmar': return {
        label: status === 'sending' ? 'Enviando…' : `Reservar ${guests === 1 ? 'aula particular' : `${guests} vagas`}`,
        onClick: send, disabled: status === 'sending', note: 'Você só paga depois que a Dolly confirmar o dia.',
      };
      default: return null;
    }
  })();

  return (
    <div className="ca-app" role="main" aria-label={c.title}>
      {/* Top: back, progress pills, close */}
      <div className="ca-bar">
        {screen !== 'aula' && screen !== 'pronto'
          ? <button type="button" className="ca-round" onClick={back} aria-label="Voltar">‹</button>
          : <span className="ca-round ca-round-ghost" aria-hidden />}
        <div className="ca-pills" aria-label={stepIndex >= 0 ? `Passo ${stepIndex + 1} de ${STEPS.length}` : undefined}>
          {STEPS.map((s, i) => (
            <i key={s} className={screen === 'pronto' || (stepIndex >= 0 && i <= stepIndex) || (isSide && i === 0) ? 'on' : ''} />
          ))}
        </div>
        <Link href="/cursos" className="ca-round" aria-label="Fechar">×</Link>
      </div>

      <div className="ca-body" ref={bodyRef}>
        {screen === 'aula' && (
          <div className="ca-center">
            <img className="ca-hero-img" src={optimizedSrc(c.heroImage, 750)} alt={c.title} fetchPriority="high" />
            <span className="ca-kicker">Aula de confeitaria vegana · Chef Dolly</span>
            <h1 className="ca-q">{c.title}</h1>
            <p className="ca-sub">{c.short}</p>
            <div className="ca-facts3">
              <div><strong>{WORKSHOP_START}–{END_HOUR}</strong><span>todos os dias</span></div>
              <div><strong>{brl(WORKSHOP_PRICE_BRL)}</strong><span>por pessoa</span></div>
              <div><strong>Itamambuca</strong><span>Ubatuba</span></div>
            </div>
            {WORKSHOP_BREAK && today && today <= WORKSHOP_BREAK.lastDayBefore && (
              <p className="ca-flag">Última aula do ano: {longDay(WORKSHOP_BREAK.lastDayBefore)}</p>
            )}
            {WORKSHOP_BREAK && today && today > WORKSHOP_BREAK.lastDayBefore && today < WORKSHOP_BREAK.firstDayAfter && (
              <p className="ca-flag">Estamos fora agora. As aulas voltam em {longDay(WORKSHOP_BREAK.firstDayAfter)}</p>
            )}
            <div className="ca-doors">
              <button type="button" onClick={() => go('como')}>Como é a aula</button>
              <span aria-hidden>·</span>
              <button type="button" onClick={() => go('duvidas')}>Dúvidas</button>
            </div>
            <WaButton title={c.title} />
          </div>
        )}

        {screen === 'como' && (
          <div className="ca-center ca-left">
            <h1 className="ca-q">Como é a aula</h1>
            <div className="ca-strip">
              {c.gallery.map(src => <img key={src} src={optimizedSrc(src, 384)} alt="Doce feito na aula da Dolly" loading="lazy" />)}
            </div>
            <ol className="ca-steplist">
              {c.journey.map(s => <li key={s.title}><strong>{s.title}.</strong> {s.text}</li>)}
            </ol>
            <p className="ca-note"><strong>Você leva</strong> as receitas que preparou, para refazer em casa.</p>
            <WaButton title={c.title} />
          </div>
        )}

        {screen === 'duvidas' && (
          <div className="ca-center ca-left">
            <h1 className="ca-q">Dúvidas</h1>
            <div className="ca-faq">
              {[PRICE_FAQ, ...c.faq.filter(f => !/hospedagem|retiro/i.test(f.q))].map(f => (
                <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
              ))}
              {c.retreatText && (
                <details><summary>Dá para ficar hospedado?</summary><p>{c.retreatText} <Link href="/retreats">Ver o retiro →</Link></p></details>
              )}
            </div>
            <WaButton title={c.title} />
          </div>
        )}

        {screen === 'pessoas' && (
          <div className="ca-center">
            <StepPhoto src={c.gallery[0]} />
            <h1 className="ca-q">Quantas pessoas vêm?</h1>
            <p className="ca-sub">Grupos de {WORKSHOP_MIN_GUESTS} a {WORKSHOP_MAX_GUESTS}. Sozinho(a)? Dá: você paga {WORKSHOP_MIN_GUESTS} vagas.</p>
            <div className="ca-counter">
              <button type="button" aria-label="Menos uma pessoa" disabled={guests <= 1} onClick={() => setGuests(g => Math.max(1, g - 1))}>−</button>
              <div>
                <output aria-live="polite">{guests}</output>
                <span>{guests === 1 ? 'pessoa' : 'pessoas'}</span>
              </div>
              <button type="button" aria-label="Mais uma pessoa" disabled={guests >= WORKSHOP_MAX_GUESTS} onClick={() => setGuests(g => Math.min(WORKSHOP_MAX_GUESTS, g + 1))}>+</button>
              <p className="ca-counter-price">{priceLine}</p>
            </div>
          </div>
        )}

        {screen === 'dia' && (
          <div className="ca-center">
            <h1 className="ca-q">Qual dia?</h1>
            <p className="ca-sub">A aula começa às {WORKSHOP_START} e termina às {END_HOUR}.</p>
            <div className="ca-cal" role="radiogroup" aria-label="Dia da aula">
              {days.map(d => {
                const p = parts(d);
                const closed = !!workshopDateError(d, today);
                const on = d === date;
                return (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={closed ? `${longDay(d)}: fechado` : longDay(d)}
                    disabled={closed}
                    className={`ca-day${on ? ' is-on' : ''}${closed ? ' is-off' : ''}`}
                    onClick={() => setDate(d)}
                  >
                    <span className="ca-day-wd">{WEEKDAY[p.wd]}</span>
                    <span className="ca-day-n">{p.day}</span>
                    <span className="ca-day-m">{closed ? 'fechado' : MONTH[p.month]}</span>
                  </button>
                );
              })}
            </div>
            {WORKSHOP_BREAK && today && today <= WORKSHOP_BREAK.lastDayBefore && (
              <p className="ca-flag">Última aula do ano: {longDay(WORKSHOP_BREAK.lastDayBefore)}</p>
            )}
            {WORKSHOP_BREAK && today && today > WORKSHOP_BREAK.lastDayBefore && today < WORKSHOP_BREAK.firstDayAfter && (
              <p className="ca-flag">Estamos fora agora. As aulas voltam em {longDay(WORKSHOP_BREAK.firstDayAfter)}</p>
            )}
            <WaButton title={c.title} />
          </div>
        )}

        {screen === 'nome' && (
          <div className="ca-center">
            <StepPhoto src={c.gallery[1]} />
            <h1 className="ca-q">Como você se chama?</h1>
            <p className="ca-sub">Para a Dolly saber quem vem.</p>
            <input
              className="ca-big-input"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              aria-label="Seu nome"
              placeholder="Seu nome"
              value={name}
              aria-invalid={!!errors.name}
              onChange={e => { setName(e.target.value); setErrors({}); }}
              onKeyDown={e => { if (e.key === 'Enter') checkName(); }}
            />
            {errors.name && <em className="ca-err" role="alert">{errors.name}</em>}
          </div>
        )}

        {screen === 'contato' && (
          <div className="ca-center">
            <StepPhoto src={c.gallery[2]} />
            <h1 className="ca-q">Onde a Dolly te confirma?</h1>
            <p className="ca-sub">Ela responde pelo WhatsApp.</p>
            <label className="ca-field">
              <span>WhatsApp com DDD</span>
              <input type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="12 99999-9999" value={phone} aria-invalid={!!errors.phone}
                onChange={e => { setPhone(e.target.value); setErrors(x => ({ ...x, phone: undefined })); }} />
              {errors.phone && <em className="ca-err" role="alert">{errors.phone}</em>}
            </label>
            <label className="ca-field">
              <span>E-mail</span>
              <input type="email" inputMode="email" autoComplete="email" enterKeyHint="done" placeholder="voce@email.com" value={email} aria-invalid={!!errors.email}
                onChange={e => { setEmail(e.target.value); setErrors(x => ({ ...x, email: undefined })); }}
                onKeyDown={e => { if (e.key === 'Enter') checkContact(); }} />
              {errors.email && <em className="ca-err" role="alert">{errors.email}</em>}
            </label>
          </div>
        )}

        {screen === 'confirmar' && (
          <div className="ca-center">
            <StepPhoto src={c.gallery[3]} small />
            <h1 className="ca-q">Tudo certo, {name.trim().split(' ')[0]}?</h1>
            <div className="ca-receipt">
              <div><span>Aula</span><strong>{c.title}</strong></div>
              <div><span>Dia</span><strong>{longDay(date)}</strong><button type="button" onClick={() => go('dia')}>mudar</button></div>
              <div><span>Horário</span><strong>{WORKSHOP_START} às {END_HOUR}</strong></div>
              <div><span>Pessoas</span><strong>{guests}</strong><button type="button" onClick={() => go('pessoas')}>mudar</button></div>
              <div className="ca-receipt-total"><span>Total</span><strong>{brl(total)}</strong></div>
            </div>
            {showMessage ? (
              <label className="ca-field">
                <span>Recado para a Dolly (opcional)</span>
                <textarea rows={3} maxLength={1500} value={message} placeholder="Ex: alergia a castanhas, vamos com crianças…" onChange={e => setMessage(e.target.value)} />
              </label>
            ) : (
              <button type="button" className="ca-textlink" onClick={() => setShowMessage(true)}>+ Alergia ou recado para a Dolly</button>
            )}
            {status === 'error' && <p className="ca-error" role="alert">Não conseguimos enviar. Confira a internet e tente de novo.</p>}
          </div>
        )}

        {screen === 'pronto' && (
          <div className="ca-center">
            <span className="ca-check" aria-hidden>✓</span>
            <span className="ca-kicker">Pedido enviado</span>
            <h1 className="ca-q">Obrigada, {name.trim().split(' ')[0]}!</h1>
            <p className="ca-sub">A Dolly vai te chamar no WhatsApp para confirmar a sua aula de {longDay(date)}, às {WORKSHOP_START}.</p>
            <div className="ca-receipt">
              <div><span>Pessoas</span><strong>{guests}</strong></div>
              <div className="ca-receipt-total"><span>Total</span><strong>{brl(total)}</strong></div>
            </div>
            <Link href="/" className="ca-textlink">Voltar ao site</Link>
          </div>
        )}
      </div>

      {cta && (
        <div className="ca-foot">
          <button type="button" className="ca-cta" onClick={cta.onClick} disabled={cta.disabled}>{cta.label}</button>
          {cta.note && <p className="ca-foot-note">{cta.note}</p>}
        </div>
      )}
    </div>
  );
}
