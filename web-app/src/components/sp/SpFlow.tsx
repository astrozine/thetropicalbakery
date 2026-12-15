'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { pingAlerts } from '@/lib/pingAlerts';
import { trackMeta } from '@/lib/metaPixel';
import { optimizedSrc } from '@/lib/thumbs';
import { STORE_WHATSAPP } from '@/lib/siteContact';
import WhatsAppGate from '@/components/WhatsAppGate';
import { generatePixData } from '@/utils/pix';
import { SP_WORKSHOP as W, spTotalBRL } from '@/lib/spWorkshop';
import '@/components/courses/courseApp.css';
import './sp.css';

/**
 * /sp: Dolly's post-Christmas workshop in São Paulo (Sat Dec 26, 2026). Made to land ad clicks on.
 * Same tap-through pattern as the course pages (CourseFlow.tsx, Andrew 2026-12-04), on phones AND computers
 * (on a computer it is a phone-width column). One fixed date, so there is no calendar:
 *   aula -> pessoas -> nome -> contato -> confirmar -> pronto (Pix to pay now + "send the receipt to Dolly")
 * Side doors from the first screen: receitas (the two recipes), onde (address), duvidas.
 * Saves a course_registrations row like every course booking, so Admin › Inscrições and the team alert e-mail work.
 * Chat ads got 0 bookings in Dec 2026, so the page takes the booking itself; WhatsApp is only for questions.
 */

type Screen = 'aula' | 'pessoas' | 'nome' | 'contato' | 'confirmar' | 'pronto' | 'receitas' | 'onde' | 'duvidas';
const STEPS: Screen[] = ['aula', 'pessoas', 'nome', 'contato', 'confirmar'];
/** The wizard after the landing screen, with the names shown in the step bar. */
const WIZ: { s: Screen; label: string }[] = [
  { s: 'pessoas', label: 'Vagas' }, { s: 'nome', label: 'Nome' }, { s: 'contato', label: 'Contato' }, { s: 'confirmar', label: 'Revisar' },
];
const DOLLY_IMG = '/dolly/dolly-tray.jpg';
const DOLLY_FACE = '/dolly/dolly-face.jpg';
const SIDE: Screen[] = ['receitas', 'onde', 'duvidas'];
const ALL: Screen[] = [...STEPS, ...SIDE];
const brl = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;

function todaySP() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

function WaButton({ text, label = 'Dúvidas? Chame a Dolly no WhatsApp' }: { text?: string; label?: string }) {
  const href = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text ?? 'Oi Dolly, quero saber da oficina de doces em São Paulo no dia 26/12')}`;
  return (
    <WhatsAppGate className="ca-wa" href={href} topic="Oficina SP 26/12 (dúvidas)" tags={['cursos', 'sp-26-12']} locale="pt">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
      <span>{label}</span>
    </WhatsAppGate>
  );
}

function Chip() {
  return <p className="sp-chip"><b>{W.dateShort}</b> · {W.start} às {W.end} · R$ {W.priceBRL}/pessoa</p>;
}

export default function SpFlow() {
  const [screen, setScreen] = useState<Screen>('aula');
  const [over, setOver] = useState(false);
  const [people, setPeople] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'email', string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [pix, setPix] = useState<{ payload: string; base64: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const depth = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  const full = W.spotsLeft <= 0;
  const closed = over || full;
  const maxPeople = Math.max(1, Math.min(W.maxPerBooking, W.spotsLeft));
  const total = spTotalBRL(people);
  const first = name.trim().split(' ')[0];

  useEffect(() => {
    setOver(todaySP() > W.date);
    const read = () => {
      const h = window.location.hash.replace('#', '') as Screen;
      setScreen(ALL.includes(h) ? h : 'aula');
    };
    read();
    const onPop = () => { depth.current = Math.max(0, depth.current - 1); read(); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.body.classList.add('ca-flow-on', 'sp-on');
    return () => document.body.classList.remove('ca-flow-on', 'sp-on');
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

  // A shared #contato link without a name typed starts at the name.
  useEffect(() => {
    if (['contato', 'confirmar'].includes(screen) && !name.trim()) setScreen('nome');
  }, [screen, name]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    if (screen === 'pessoas') trackMeta('ViewContent', { content_name: 'oficina sp 26-12' });
  }, [screen]);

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
    if (status === 'sending' || closed) return;
    setStatus('sending');
    const digits = phone.replace(/\D/g, '');
    const whatsapp = digits.length === 11 && !digits.startsWith('55') ? `55${digits}` : digits;
    const row = {
      customer_name: name.trim(),
      email: email.trim(),
      customer_whatsapp: whatsapp,
      interest_type: 'curso',
      specific_interest: W.enquiry,
      requested_date: W.date,
      focus_areas: [] as string[],
    };
    const extra = { group_size: people, message: [message.trim(), `Total ${brl(total)} por Pix`].filter(Boolean).join(' | ') };
    try {
      let { error } = await supabase.from('course_registrations').insert([{ ...row, ...extra }]);
      if (error) {
        const folded = [W.enquiry, `${people} pessoa(s)`, extra.message].filter(Boolean).join(' | ');
        ({ error } = await supabase.from('course_registrations').insert([{ ...row, specific_interest: folded }]));
      }
      if (error) throw error;
      pingAlerts();
      trackMeta('Lead', { content_name: 'oficina sp 26-12', value: total, currency: 'BRL' });
      supabase.rpc('email_contact_upsert', {
        p_email: email.trim(), p_full_name: name.trim(), p_tags: ['cursos', 'sp-26-12'], p_source: 'inscricao_oficina_sp',
      }).then(() => {}, () => {});
      try {
        const ref = `SP26${Date.now().toString(36).toUpperCase()}`.slice(0, 25);
        setPix(await generatePixData({ value: total, transactionId: ref }));
      } catch { /* the WhatsApp button below still works */ }
      setStatus('idle');
      depth.current += 1;
      history.pushState(null, '', '#pronto');
      setScreen('pronto');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const copyPix = async () => {
    if (!pix) return;
    try { await navigator.clipboard.writeText(pix.payload); setCopied(true); } catch { /* user can select the text */ }
  };

  const wizIndex = WIZ.findIndex(w => w.s === screen);
  const isSide = SIDE.includes(screen);

  const cta: { label: string; onClick: () => void; disabled?: boolean; note?: string } | null = (() => {
    if (closed && screen !== 'pronto') return null;
    switch (screen) {
      case 'aula': case 'receitas': case 'onde': case 'duvidas':
        return { label: 'Reservar minha vaga', onClick: () => go('pessoas'), note: screen === 'aula' ? 'Leva 1 minuto · pagamento por Pix' : undefined };
      case 'pessoas': return { label: 'Continuar →', onClick: () => go('nome'), note: `Total ${brl(total)} · próximo: seu nome` };
      case 'nome': return { label: 'Continuar →', onClick: checkName, note: 'Próximo: seu WhatsApp' };
      case 'contato': return { label: 'Continuar →', onClick: checkContact, note: 'Próximo: conferir e reservar' };
      case 'confirmar': return {
        label: status === 'sending' ? 'Enviando…' : `Reservar ${people === 1 ? '1 vaga' : `${people} vagas`}`,
        onClick: send, disabled: status === 'sending', note: 'Na próxima tela você paga por Pix e a vaga fica sua.',
      };
      default: return null;
    }
  })();

  return (
    <>
      <div className="sp-backdrop" aria-hidden />
      <div className={`ca-app sp-app${screen === 'aula' ? ' is-land' : ''}`} role="main" aria-label={W.title}>
        <div className="ca-bar">
          {screen !== 'aula' && screen !== 'pronto'
            ? <button type="button" className="ca-round" onClick={back} aria-label="Voltar">‹</button>
            : <span className="ca-round ca-round-ghost" aria-hidden />}
          {wizIndex >= 0 || screen === 'pronto' ? (
            <div className="sp-steps" aria-label={wizIndex >= 0 ? `Passo ${wizIndex + 1} de ${WIZ.length}: ${WIZ[wizIndex].label}` : 'Reserva feita'}>
              <span className="sp-steps-n">{screen === 'pronto' ? 'Reserva feita ✓' : `Passo ${wizIndex + 1} de ${WIZ.length}`}</span>
              <ol>
                {WIZ.map((w, i) => (
                  <li key={w.s} className={screen === 'pronto' || i < wizIndex ? 'done' : i === wizIndex ? 'now' : ''}>{w.label}</li>
                ))}
              </ol>
            </div>
          ) : (
            <span className="sp-bar-title">{isSide ? 'Oficina pós-Natal · SP' : 'The Tropical Bakery'}</span>
          )}
          <Link href="/" className="ca-round" aria-label="Fechar">×</Link>
        </div>

        <div className="ca-body" ref={bodyRef}>
          {screen === 'aula' && (
            <div className="sp-land">
              <section className="sp-top">
                <span className="sp-art" aria-hidden>
                  <span className="sp-bed sp-bed--teal" /><span className="sp-bed sp-bed--guava" />
                  <img className="sp-ph sp-ph--a" src={optimizedSrc(DOLLY_IMG, 640)} alt="" fetchPriority="high" />
                  <span className="sp-chef">Chef Dolly</span>
                  <img className="sp-ph sp-ph--b" src={optimizedSrc(W.recipes[0].image, 384)} alt="" />
                  <img className="sp-ph sp-ph--c" src={optimizedSrc(W.recipes[1].image, 384)} alt="" />
                  <span className="sp-seal"><b>26</b><small>dez</small></span>
                  <i className="sp-spark s1">✦</i><i className="sp-spark s2">✦</i><i className="sp-spark s3">✧</i>
                </span>
                <span className="sp-kick">Oficina pós-Natal · São Paulo</span>
                <h1 className="sp-title">Aprenda 2 doces <em>veganos de festa</em></h1>
                <p className="sp-after">Depois do Natal, antes do Ano Novo: uma tarde doce, mão na massa, com a Chef Dolly.</p>
              </section>
              <span className="sp-wave" aria-hidden />

              <div className="sp-pad">
                <div className="sp-facts">
                  <div><span>Quando</span><strong>{W.dateShort}</strong><small>{W.start} às {W.end}</small></div>
                  <div><span>Quanto</span><strong>R$ {W.priceBRL}</strong><small>por pessoa</small></div>
                  <div><span>Onde</span><strong>Vila Mariana</strong><small>São Paulo</small></div>
                </div>
                {closed
                  ? <p className="sp-flag">{over ? 'Essa oficina já aconteceu.' : 'Turma lotada.'}</p>
                  : <p className="sp-flag">Só {W.maxPeople} vagas{W.spotsLeft < W.maxPeople ? ` · restam ${W.spotsLeft}` : ''} · para iniciantes</p>}

                <h2 className="sp-h2">O que você vai aprender</h2>
                <div className="sp-learn">
                  {W.recipes.map((r, i) => (
                    <button type="button" key={r.name} className="sp-learn-card" onClick={() => go('receitas')}>
                      <img src={optimizedSrc(r.image, 384)} alt={r.name} loading="lazy" />
                      <span className={`sp-team ${i === 0 ? 'is-mara' : ''}`}>{r.team}</span>
                      <strong>{r.name}</strong>
                    </button>
                  ))}
                </div>
                <ul className="sp-ticks">
                  <li>100% vegetal, sem trigo</li>
                  <li>Adoçados de forma natural, quase sem açúcar refinado</li>
                  <li>Você faz, prova e leva as receitas para casa</li>
                </ul>

                <h2 className="sp-h2">Como reservar</h2>
                <ol className="sp-how">
                  <li><strong>Escolha quantas vagas</strong><span>Para você e quem quiser trazer.</span></li>
                  <li><strong>Deixe nome e WhatsApp</strong><span>Leva menos de 1 minuto.</span></li>
                  <li><strong>Pague por Pix na hora</strong><span>A vaga é sua quando o Pix chega.</span></li>
                </ol>

                <div className="sp-dolly">
                  <img src={optimizedSrc(DOLLY_FACE, 256)} alt="Chef Dolly" loading="lazy" />
                  <p><strong>Quem ensina: Chef Dolly</strong>Belga, mora com a família na praia de Itamambuca e faz doces de festa 100% vegetais. Ela acompanha cada passo: não precisa saber cozinhar.</p>
                </div>

                <div className="sp-doors2">
                  <button type="button" onClick={() => go('receitas')}><b>As 2 receitas</b><span>Ingredientes e fotos</span></button>
                  <button type="button" onClick={() => go('onde')}><b>Onde é</b><span>Endereço e mapa</span></button>
                  <button type="button" onClick={() => go('duvidas')}><b>Dúvidas</b><span>Respostas rápidas</span></button>
                </div>
                {closed ? (
                  <Link href="/cursos" className="ca-cta sp-link-cta">Ver outras aulas</Link>
                ) : <WaButton />}
                <p className="sp-small sp-center">Fotos dos doces ilustrativas.</p>
              </div>
            </div>
          )}

          {screen === 'receitas' && (
            <div className="ca-center ca-left">
              <h1 className="ca-q">Você é maracujá ou chocolate?</h1>
              <p className="ca-sub sp-center">Não precisa escolher: você faz os dois.</p>
              {W.recipes.map(r => (
                <div className="sp-recipe" key={r.name}>
                  <img src={optimizedSrc(r.image, 384)} alt={r.name} loading="lazy" />
                  <div>
                    <span className="sp-team">{r.team}</span>
                    <strong>{r.name}</strong>
                    <p>{r.text}</p>
                  </div>
                </div>
              ))}
              <ul className="sp-ticks">
                <li>100% vegetal, com ingredientes integrais</li>
                <li>Sem trigo</li>
                <li>Adoçados de forma natural, quase sem açúcar refinado</li>
                <li>Doces para a família toda, que agradam até quem não é vegano</li>
              </ul>
              <p className="sp-small">Fotos ilustrativas.</p>
            </div>
          )}

          {screen === 'onde' && (
            <div className="ca-center ca-left">
              <h1 className="ca-q">Onde é</h1>
              <dl className="ca-facts">
                <div><dt>Endereço</dt><dd>{W.address}<small>{W.district}</small></dd></div>
                <div><dt>Como achar</dt><dd>{W.addressNote}</dd></div>
                <div><dt>Quando</dt><dd>{W.dateLong}<small>das {W.start} às {W.end} ({W.hours} horas)</small></dd></div>
              </dl>
              <a className="ca-textlink sp-center-self" href={W.mapsUrl} target="_blank" rel="noopener noreferrer">Abrir no mapa →</a>
              <WaButton />
            </div>
          )}

          {screen === 'duvidas' && (
            <div className="ca-center ca-left">
              <h1 className="ca-q">Dúvidas</h1>
              <div className="ca-faq">
                <details><summary>Preciso saber cozinhar?</summary><p>Não. Não precisa de experiência, só vontade de aprender: a Dolly mostra cada passo e todo mundo põe a mão na massa.</p></details>
                <details><summary>É só para veganos?</summary><p>Não. É para quem ama doce, quer comer melhor no ano novo ou quer fazer doces mais saudáveis para a família.</p></details>
                <details><summary>Quanto custa e como pago?</summary><p>{brl(W.priceBRL)} por pessoa, pela tarde toda ({W.hours} horas). Você reserva aqui e paga por Pix na hora. A vaga é sua quando o Pix chega.</p></details>
                <details><summary>Quantas pessoas na turma?</summary><p>No máximo {W.maxPeople}, para a Dolly acompanhar todo mundo de perto.</p></details>
                <details><summary>Onde fica?</summary><p>{W.address}, {W.district}. {W.addressNote}</p></details>
              </div>
              <WaButton />
            </div>
          )}

          {screen === 'pessoas' && (
            <div className="ca-center">
              <Chip />
              <h1 className="ca-q">Quantas vagas?</h1>
              <p className="ca-sub">{brl(W.priceBRL)} por pessoa. A turma tem só {W.maxPeople} lugares.</p>
              <div className="ca-counter">
                <button type="button" aria-label="Menos uma pessoa" disabled={people <= 1} onClick={() => setPeople(p => Math.max(1, p - 1))}>−</button>
                <div>
                  <output aria-live="polite">{people}</output>
                  <span>{people === 1 ? 'pessoa' : 'pessoas'}</span>
                </div>
                <button type="button" aria-label="Mais uma pessoa" disabled={people >= maxPeople} onClick={() => setPeople(p => Math.min(maxPeople, p + 1))}>+</button>
                <p className="ca-counter-price">Total {brl(total)}</p>
              </div>
              <p className="ca-flag">{W.dateLong}, {W.start} às {W.end}</p>
            </div>
          )}

          {screen === 'nome' && (
            <div className="ca-center">
              <Chip />
              <h1 className="ca-q">Como você se chama?</h1>
              <p className="ca-sub">Para a Dolly saber quem vem. Só o primeiro nome já serve.</p>
              <input
                className="ca-big-input" type="text" autoComplete="name" enterKeyHint="next" aria-label="Seu nome" placeholder="Seu nome"
                value={name} aria-invalid={!!errors.name}
                onChange={e => { setName(e.target.value); setErrors({}); }}
                onKeyDown={e => { if (e.key === 'Enter') checkName(); }}
              />
              {errors.name && <em className="ca-err" role="alert">{errors.name}</em>}
            </div>
          )}

          {screen === 'contato' && (
            <div className="ca-center">
              <Chip />
              <h1 className="ca-q">Onde a Dolly te avisa?</h1>
              <p className="ca-sub">A Dolly manda os detalhes do dia pelo WhatsApp. Nada de spam.</p>
              <label className="ca-field">
                <span>WhatsApp com DDD</span>
                <input type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="11 99999-9999" value={phone} aria-invalid={!!errors.phone}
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
              <h1 className="ca-q">Tudo certo, {first}?</h1>
              <div className="ca-receipt">
                <div><span>Oficina</span><strong>Doces veganos pós-Natal</strong></div>
                <div><span>Dia</span><strong>{W.dateLong}</strong></div>
                <div><span>Horário</span><strong>{W.start} às {W.end}</strong></div>
                <div><span>Local</span><strong>{W.address}, Vila Mariana, SP<small className="sp-receipt-note">{W.addressNote}</small></strong></div>
                <div><span>Vagas</span><strong>{people}</strong><button type="button" onClick={() => go('pessoas')}>mudar</button></div>
                <div className="ca-receipt-total"><span>Total</span><strong>{brl(total)}</strong></div>
              </div>
              {showMessage ? (
                <label className="ca-field">
                  <span>Recado para a Dolly (opcional)</span>
                  <textarea rows={3} maxLength={1500} value={message} placeholder="Ex: alergia a castanhas…" onChange={e => setMessage(e.target.value)} />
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
              <span className="ca-kicker">Reserva recebida</span>
              <h1 className="ca-q">Agora é só pagar, {first}</h1>
              <p className="ca-sub">Pague <strong>{brl(total)}</strong> por Pix para garantir {people === 1 ? 'a sua vaga' : `as ${people} vagas`}. As vagas vão para quem paga primeiro.</p>
              {pix ? (
                <div className="sp-pix">
                  <img src={pix.base64} alt="QR Code Pix" width={220} height={220} />
                  <button type="button" className="ca-cta sp-copy" onClick={copyPix}>{copied ? 'Código copiado ✓' : 'Copiar código Pix'}</button>
                  <p className="sp-small">No app do banco: Pix › Copia e cola. Recebedor: The Tropical Bakery.</p>
                </div>
              ) : (
                <p className="ca-note">A Dolly te manda a chave Pix pelo WhatsApp.</p>
              )}
              <WaButton
                label="Mandar o comprovante para a Dolly"
                text={`Oi Dolly! Sou ${name.trim()}. Reservei ${people} vaga(s) na oficina de ${W.dateShort} em São Paulo e paguei ${brl(total)} por Pix. Segue o comprovante.`}
              />
              <p className="sp-small">{W.dateLong}, {W.start} às {W.end} · {W.address}, Vila Mariana</p>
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
    </>
  );
}
