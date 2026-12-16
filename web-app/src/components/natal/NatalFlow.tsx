'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { supabase } from '@/lib/supabase';
import { pingAlerts } from '@/lib/pingAlerts';
import { trackMeta } from '@/lib/metaPixel';
import { optimizedSrc } from '@/lib/thumbs';
import { STORE_WHATSAPP } from '@/lib/siteContact';
import WhatsAppGate from '@/components/WhatsAppGate';
import { generatePixData } from '@/utils/pix';
import { MINTY as M, MINTY_HANDOVER } from '@/lib/mintyNoel';
import '@/components/courses/courseApp.css';
import '@/components/sp/sp.css';
import './natal.css';

/**
 * /natal: Christmas orders for Dolly's Minty Noël chocolate tree, made to land the local Ubatuba ad on (Andrew 2026-12-16).
 * Same wizard as /sp (docs/mobile-landing-page-method.md): one small task per screen, Burle Marx look on every step.
 *   arvore -> dentro -> detalhes -> quantas -> como -> nome -> contato -> confirmar -> pronto (Pix + "send the receipt")
 * Saves the order as a lead in `orders` (no status/price: migration 22 only lets the public insert leads),
 * so it shows in the admin Inbox and Andrew + Dolly get the alert e-mail. Dolly confirms the day on WhatsApp.
 */

type Screen = 'arvore' | 'dentro' | 'detalhes' | 'quantas' | 'como' | 'nome' | 'contato' | 'confirmar' | 'pronto';
const WIZ: { s: Screen; label: string }[] = [
  { s: 'arvore', label: 'A árvore' }, { s: 'dentro', label: 'Por dentro' }, { s: 'detalhes', label: 'Preço e prazo' },
  { s: 'quantas', label: 'Quantas' }, { s: 'como', label: 'Retirada ou entrega' }, { s: 'nome', label: 'Seu nome' },
  { s: 'contato', label: 'Contato' }, { s: 'confirmar', label: 'Revisar' },
];
const STEPS = WIZ.map(w => w.s);
const ALL: Screen[] = [...STEPS, 'pronto'];
const brl = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;

function todaySP() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

function WaButton({ text, label = 'Dúvidas? Chame a Dolly no WhatsApp' }: { text?: string; label?: string }) {
  const href = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text ?? 'Oi Dolly! Quero saber da Minty Noël 🎄')}`;
  return (
    <WhatsAppGate className="ca-wa" href={href} topic="Minty Noël (Natal)" tags={['natal', 'minty-noel']} locale="pt">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
      <span>{label}</span>
    </WhatsAppGate>
  );
}

function Stage({ src, alt, pos = '50% 50%', short = false }: { src: string; alt: string; pos?: string; short?: boolean }) {
  return (
    <div className={`sp-stage${short ? ' is-short' : ''}`}>
      <span className="sp-stage-bed t" aria-hidden /><span className="sp-stage-bed g" aria-hidden />
      <img src={optimizedSrc(src, 750)} alt={alt} style={{ objectPosition: pos }} />
      <i className="sp-spark s1" aria-hidden>✦</i><i className="sp-spark s3" aria-hidden>✧</i>
      <p className="sp-chip"><b>{M.name}</b> · {brl(M.priceBRL)} · até {M.orderByText.split(', ')[1]}</p>
    </div>
  );
}

export default function NatalFlow() {
  const [screen, setScreen] = useState<Screen>('arvore');
  const [over, setOver] = useState(false);
  const [film, setFilm] = useState(false);
  const [qty, setQty] = useState(1);
  const [how, setHow] = useState<string>('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<'how' | 'name' | 'phone' | 'email', string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [pix, setPix] = useState<{ payload: string; base64: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const depth = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  const handover = MINTY_HANDOVER.find(h => h.id === how);
  const fee = handover?.fee ?? 0;
  const trees = qty * M.priceBRL;
  const total = trees + fee;
  const first = name.trim().split(' ')[0];
  const isPickup = how === 'retirada';

  useEffect(() => {
    setOver(todaySP() > M.orderBy);
    const read = () => {
      const h = window.location.hash.replace('#', '') as Screen;
      setScreen(ALL.includes(h) ? h : 'arvore');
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
    history.pushState(null, '', s === 'arvore' ? window.location.pathname + window.location.search : `#${s}`);
    setScreen(s);
  }, []);
  const back = () => {
    if (depth.current > 0) { history.back(); return; }
    const i = STEPS.indexOf(screen);
    go(i > 0 ? STEPS[i - 1] : 'arvore');
  };

  // A shared link deep into the form starts where the missing answer is.
  useEffect(() => {
    if (screen === 'pronto' && !pix && status === 'idle' && !name.trim()) { setScreen('arvore'); return; }
    if (['nome', 'contato', 'confirmar'].includes(screen) && !how) setScreen('como');
    else if (['contato', 'confirmar'].includes(screen) && !name.trim()) setScreen('nome');
  }, [screen, how, name, pix, status]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    if (screen === 'quantas') trackMeta('ViewContent', { content_name: 'minty noel natal' });
  }, [screen]);

  const checkHow = () => {
    if (!how) { setErrors({ how: 'Escolha retirada ou entrega.' }); return; }
    go('nome');
  };
  const checkName = () => {
    if (!name.trim()) { setErrors({ name: 'Escreva seu nome.' }); return; }
    go('contato');
  };
  const checkContact = () => {
    const errs: typeof errors = {};
    const digits = phone.replace(/\D/g, '');
    if (!digits) errs.phone = 'Escreva seu WhatsApp com DDD.';
    else if (digits.length < 10) errs.phone = 'Faltam números: DDD + número.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Esse e-mail parece incompleto.';
    setErrors(errs);
    if (!Object.keys(errs).length) go('confirmar');
  };

  const send = async () => {
    if (status === 'sending' || over) return;
    setStatus('sending');
    const digits = phone.replace(/\D/g, '');
    const whatsapp = digits.length === 11 && !digits.startsWith('55') ? `55${digits}` : digits;
    const where = handover ? `${handover.label} (${handover.detail})` : '';
    const summary = `${M.name}: ${qty} árvore${qty > 1 ? 's' : ''} · ${where} · total ${brl(total)}${message.trim() ? ` · ${message.trim()}` : ''}`;
    const items = { kind: 'natal_minty', qty, handover: how, handover_label: where, fee, total, email: email.trim() || null, note: message.trim() || null };
    // A LEAD, not a priced order: no status/total_price (migration 22 RLS). Fewer columns if the database is older.
    const base = { customer_name: name.trim(), customer_whatsapp: whatsapp, order_type: 'NATAL', items, requested_date: M.orderBy };
    try {
      let res = await supabase.from('orders').insert([{ ...base, order_kind: 'quote', items_summary: summary, customer_email: email.trim() || null }]);
      if (res.error) res = await supabase.from('orders').insert([{ ...base, order_kind: 'quote', items_summary: summary }]);
      if (res.error) res = await supabase.from('orders').insert([{ ...base, order_type: 'EVENTO' }]);
      if (res.error) res = await supabase.from('orders').insert([{ customer_name: base.customer_name, customer_whatsapp: whatsapp, order_type: 'EVENTO', items }]);
      if (res.error) throw res.error;
      pingAlerts();
      trackMeta('Lead', { content_name: 'minty noel natal', value: total, currency: 'BRL' });
      if (email.trim()) {
        supabase.rpc('email_contact_upsert', {
          p_email: email.trim(), p_full_name: name.trim(), p_tags: ['natal', 'minty-noel', 'ubatuba'], p_source: 'encomenda_natal',
        }).then(() => {}, () => {});
      }
      try {
        const ref = `NATAL${Date.now().toString(36).toUpperCase()}`.slice(0, 25);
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

  const cta: { label: string; onClick: () => void; disabled?: boolean; note?: string } | null = (() => {
    if (over && screen !== 'pronto') return null;
    switch (screen) {
      case 'arvore': return { label: 'Ver por dentro →', onClick: () => go('dentro'), note: `Pedido em 1 minuto · encomendas até ${M.orderByText.split(', ')[1]}` };
      case 'dentro': return { label: 'Continuar →', onClick: () => go('detalhes'), note: 'Próximo: preço e prazo' };
      case 'detalhes': return { label: 'Quero a minha →', onClick: () => go('quantas'), note: 'Próximo: quantas árvores' };
      case 'quantas': return { label: 'Continuar →', onClick: () => go('como'), note: `${brl(trees)} · próximo: retirada ou entrega` };
      case 'como': return { label: 'Continuar →', onClick: checkHow, note: 'Próximo: seu nome' };
      case 'nome': return { label: 'Continuar →', onClick: checkName, note: 'Próximo: seu WhatsApp' };
      case 'contato': return { label: 'Continuar →', onClick: checkContact, note: 'Próximo: conferir e encomendar' };
      case 'confirmar': return {
        label: status === 'sending' ? 'Enviando…' : `Encomendar ${qty === 1 ? 'minha árvore' : `${qty} árvores`}`,
        onClick: send, disabled: status === 'sending', note: 'Na próxima tela você paga por Pix e a árvore fica garantida.',
      };
      default: return null;
    }
  })();

  return (
    <>
      <div className="sp-backdrop" aria-hidden />
      <div className={`ca-app sp-app sp-dark nt-app${screen === 'arvore' ? ' is-land' : ''}`} role="main" aria-label={`${M.name}: encomenda de Natal`}>
        <div className="ca-bar">
          {screen !== 'arvore' && screen !== 'pronto'
            ? <button type="button" className="ca-round" onClick={back} aria-label="Voltar">‹</button>
            : <span className="ca-round ca-round-ghost" aria-hidden />}
          <div className="sp-steps" aria-label={wizIndex >= 0 ? `Passo ${wizIndex + 1} de ${WIZ.length}: ${WIZ[wizIndex].label}` : 'Encomenda feita'}>
            <span className="sp-steps-n">{screen === 'pronto' ? 'Encomenda feita ✓' : <>Passo {wizIndex + 1} de {WIZ.length} · <b>{WIZ[wizIndex]?.label}</b></>}</span>
            <ol>
              {WIZ.map((w, i) => (
                <li key={w.s} className={screen === 'pronto' || i < wizIndex ? 'done' : i === wizIndex ? 'now' : ''} />
              ))}
            </ol>
          </div>
          <Link href="/" className="ca-round" aria-label="Fechar">×</Link>
        </div>

        <div className="ca-body" ref={bodyRef}>
          {screen === 'arvore' && (
            <div className="sp-land">
              {film && typeof document !== 'undefined' && createPortal(
                <div className="nt-film" role="dialog" aria-label={`Vídeo da ${M.name}`} onClick={() => setFilm(false)}>
                  <video src={M.video.src} poster={M.video.poster} autoPlay controls playsInline onClick={e => e.stopPropagation()} onEnded={() => setFilm(false)} />
                  <button type="button" className="nt-film-x" aria-label="Fechar o vídeo" onClick={() => setFilm(false)}>×</button>
                </div>,
                document.body,
              )}
              <section className="sp-top">
                <span className="sp-art">
                  <span className="sp-bed sp-bed--teal" /><span className="sp-bed sp-bed--guava" />
                  <video className="sp-ph sp-ph--a nt-vid" src={M.video.src} poster={M.video.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden onClick={() => setFilm(true)} />
                  <button type="button" className="nt-play" onClick={() => setFilm(true)}>▶ Ver vídeo</button>
                  <span className="sp-chef">Chef Dolly</span>
                  <img className="sp-ph sp-ph--b" src={optimizedSrc(M.photos.pair, 384)} alt="" style={{ objectPosition: '50% 60%' }} />
                  <img className="sp-ph sp-ph--c" src={optimizedSrc(M.photos.side, 384)} alt="" style={{ objectPosition: '45% 55%' }} />
                  <span className="sp-seal nt-seal"><small>até</small><b>18</b><small>dez</small></span>
                  <i className="sp-spark s1">✦</i><i className="sp-spark s2">✦</i><i className="sp-spark s3">✧</i>
                </span>
                <span className="sp-kick">Encomendas de Natal · Ubatuba</span>
                <h1 className="sp-title">Uma árvore de Natal <em>que se come</em></h1>
                <p className="sp-after">{M.name}: chocolate 70% por fora, sorvete cremoso de caju com menta por dentro.</p>
              </section>
              {over && (
                <div className="sp-closed">
                  <p className="sp-flag">As encomendas de Natal fecharam em {M.orderByText}.</p>
                  <WaButton label="Falar com a Dolly no WhatsApp" />
                </div>
              )}
            </div>
          )}

          {screen === 'dentro' && (
            <div className="sp-step">
              <Stage src={M.photos.inside} alt="Minty Noël aberta: casquinha de chocolate e recheio verde de menta" pos="45% 45%" />
              <h1 className="ca-q">Fininha por fora, gelada por dentro</h1>
              <ul className="sp-ticks">
                <li>Casquinha de chocolate 70%</li>
                <li>Recheio de sorvete vegetal de caju com menta</li>
                <li>Grande: {M.size}, para dividir em família</li>
                <li>Vai para o congelador e dura até 4 semanas</li>
              </ul>
            </div>
          )}

          {screen === 'detalhes' && (
            <div className="sp-step">
              <Stage src={M.photos.pair} alt="Duas Minty Noël num prato com folha verde" pos="50% 60%" short />
              <h1 className="ca-q">Preço e prazo</h1>
              <div className="sp-rows">
                <div><span>Preço</span><strong>{brl(M.priceBRL)} cada árvore</strong><small>{M.size} · {M.subtitle.toLowerCase()}</small></div>
                <div><span>Pedido</span><strong>Até {M.orderByText}</strong><small>Pix na hora da encomenda</small></div>
                <div><span>Receber</span><strong>Até {M.lastHandoverText}</strong><small>Retirada em Itamambuca ou entrega em Ubatuba</small></div>
              </div>
              <p className="sp-flag">Feita à mão pela Chef Dolly, em Itamambuca</p>
            </div>
          )}

          {screen === 'quantas' && (
            <div className="sp-step">
              <Stage src={M.photos.side} alt="Minty Noël de lado, mostrando o chocolate" pos="45% 55%" />
              <h1 className="ca-q">Quantas árvores?</h1>
              <div className="ca-counter">
                <button type="button" aria-label="Menos uma árvore" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <div>
                  <output aria-live="polite">{qty}</output>
                  <span>{qty === 1 ? 'árvore' : 'árvores'}</span>
                </div>
                <button type="button" aria-label="Mais uma árvore" disabled={qty >= M.maxPerOrder} onClick={() => setQty(q => Math.min(M.maxPerOrder, q + 1))}>+</button>
                <p className="ca-counter-price">{brl(trees)}</p>
              </div>
              <p className="ca-flag">Dica: uma para a ceia, outra para presentear</p>
            </div>
          )}

          {screen === 'como' && (
            <div className="sp-step">
              <h1 className="ca-q">Retirada ou entrega?</h1>
              <p className="ca-sub">Até {M.lastHandoverText}. A Dolly combina o dia com você pelo WhatsApp.</p>
              <div className="nt-opts" role="radiogroup" aria-label="Retirada ou entrega">
                {MINTY_HANDOVER.map(h => (
                  <button key={h.id} type="button" role="radio" aria-checked={how === h.id} className={`nt-opt${how === h.id ? ' is-on' : ''}`}
                    onClick={() => { setHow(h.id); setErrors({}); }}>
                    <strong>{h.label}</strong>
                    <span>{h.detail}</span>
                  </button>
                ))}
              </div>
              {errors.how && <em className="ca-err" role="alert">{errors.how}</em>}
            </div>
          )}

          {screen === 'nome' && (
            <div className="sp-step">
              <Stage src={M.photos.inside} alt={M.name} pos="40% 50%" short />
              <h1 className="ca-q">Como você se chama?</h1>
              <p className="ca-sub">Para a Dolly saber de quem é a árvore. Só o primeiro nome já serve.</p>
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
            <div className="sp-step">
              <h1 className="ca-q">Onde a Dolly te avisa?</h1>
              <p className="ca-sub">Ela confirma o dia {isPickup ? 'da retirada' : 'da entrega'} pelo WhatsApp. Nada de spam.</p>
              <label className="ca-field">
                <span>WhatsApp com DDD</span>
                <input type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="12 99999-9999" value={phone} aria-invalid={!!errors.phone}
                  onChange={e => { setPhone(e.target.value); setErrors(x => ({ ...x, phone: undefined })); }} />
                {errors.phone && <em className="ca-err" role="alert">{errors.phone}</em>}
              </label>
              <label className="ca-field">
                <span>E-mail (opcional)</span>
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
                <div><span>Doce</span><strong>{M.name} ({M.size})</strong></div>
                <div><span>Quantas</span><strong>{qty} × {brl(M.priceBRL)}</strong><button type="button" onClick={() => go('quantas')}>mudar</button></div>
                <div><span>{isPickup ? 'Retirada' : 'Entrega'}</span><strong>{handover?.label}<small className="sp-receipt-note">{handover?.detail} · até {M.lastHandoverText}</small></strong><button type="button" onClick={() => go('como')}>mudar</button></div>
                <div className="ca-receipt-total"><span>Total</span><strong>{brl(total)}</strong></div>
              </div>
              {showMessage ? (
                <label className="ca-field">
                  <span>{isPickup ? 'Recado para a Dolly (opcional)' : 'Endereço ou recado (opcional)'}</span>
                  <textarea rows={3} maxLength={1500} value={message} placeholder={isPickup ? 'Ex: é para presente…' : 'Ex: Rua…, bairro…'} onChange={e => setMessage(e.target.value)} />
                </label>
              ) : (
                <button type="button" className="ca-textlink" onClick={() => setShowMessage(true)}>{isPickup ? '+ Recado para a Dolly' : '+ Endereço ou recado para a Dolly'}</button>
              )}
              {status === 'error' && <p className="ca-error" role="alert">Não conseguimos enviar. Confira a internet e tente de novo.</p>}
            </div>
          )}

          {screen === 'pronto' && (
            <div className="ca-center">
              <span className="ca-check" aria-hidden>✓</span>
              <span className="ca-kicker">Encomenda recebida</span>
              <h1 className="ca-q">Agora é só pagar, {first}</h1>
              <p className="ca-sub">Pague <strong>{brl(total)}</strong> por Pix e {qty === 1 ? 'a sua árvore fica garantida' : `as ${qty} árvores ficam garantidas`}. A Dolly confirma o dia pelo WhatsApp.</p>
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
                text={`Oi Dolly! Sou ${name.trim()}. Encomendei ${qty} Minty Noël (${handover?.label ?? ''}) e paguei ${brl(total)} por Pix. Segue o comprovante.`}
              />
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
