'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { trackMeta } from '@/lib/metaPixel';
import { useAuth } from '@/context/AuthContext';
import { PARTNER_KINDS, PartnerKind, partnerKind } from '@/lib/portals';
import { optimizedSrc } from '@/lib/thumbs';
import DietaryPicker, { DietaryValue } from '@/components/DietaryPicker';
import { dietSummary, matchDiet } from '@/lib/dietary';
import './partners.css';

interface PickTreat {
  id: string;
  name: string;
  image_url: string | null;
  emoji: string | null;
  contains: string[] | null;
  may_contain: string[] | null;
}

interface Props {
  /** Pre-picked on each B2B page, e.g. 'pousada' on the pousadas page. */
  defaultKind: PartnerKind;
  whatsappHref: string;
  /** 'en' on the hand-written English partner pages. */
  locale?: 'pt' | 'en';
}

const COPY = {
  pt: {
    picksLine: 'Itens que fariam meus clientes pirarem: ',
    dietLine: 'Restrições que o meu negócio precisa atender: ',
    errMissing: 'O cadastro de parceiros está sendo preparado. Fale com a gente no WhatsApp que resolvemos na hora.',
    errSend: 'Não conseguimos enviar. Confira o e-mail e tente de novo, ou fale com a gente no WhatsApp.',
    sentTitle: 'Pedido enviado',
    sentBefore: 'A Dolly vai confirmar sua parceria e te chamar no WhatsApp. Depois disso, entre com',
    sentAfter: 'no Portal do Parceiro para pedir reposição e acompanhar tudo.',
    toPortal: 'Ir para o portal', talkNow: 'Falar agora',
    railLabel: 'Como funciona e outras parcerias', howTitle: 'Como funciona',
    steps: ['Você preenche em 2 minutos', 'A Dolly te chama no WhatsApp', 'Portal liberado para pedir reposição'],
    others: 'Outras parcerias',
    kicker: 'Quero ser parceiro', title: 'Abrir minha parceria',
    intro: 'Preencha e a Dolly confirma com você. Depois de aprovado, você tem um portal próprio para pedir reposição, acompanhar a meta do mês e ver as condições combinadas.',
    business: 'Nome do seu negócio', businessPh: 'Ex: Pousada do Sol', kind: 'Tipo',
    contact: 'Seu nome', email: 'E-mail (será seu acesso ao portal)', emailPh: 'contato@seunegocio.com',
    hood: 'Bairro / praia', hoodPh: 'Itamambuca',
    picksTitle: 'Quais itens fariam seus clientes pirarem?',
    picksHint: 'Toque nos que você imagina vendendo ou servindo. Escolha quantos quiser: eles vão junto com a sua mensagem.',
    picksWarn: ' Os que contêm o que você marcou acima aparecem avisados.',
    contains: 'contém', mayContain: 'pode conter',
    noneYet: 'Nenhum escolhido ainda (opcional).',
    chosen: (n: number) => `${n} ${n === 1 ? 'item escolhido' : 'itens escolhidos'}`,
    notes: 'O que você tem em mente', notesPh: 'Ex: geladeira na recepção, sobremesa no cardápio, café da manhã…',
    sending: 'Enviando…', submit: 'Quero ser parceiro',
    already: 'Já é parceiro?', signIn: 'Entrar no portal',
  },
  en: {
    picksLine: 'Treats my guests would love: ',
    dietLine: 'Diets my business needs to cater for: ',
    errMissing: 'Partner sign-up is being set up. Message us on WhatsApp and we will sort it out right away.',
    errSend: 'We could not send this. Check the e-mail and try again, or message us on WhatsApp.',
    sentTitle: 'Application sent',
    sentBefore: 'Dolly will confirm your partnership and message you on WhatsApp. After that, sign in with',
    sentAfter: 'at the Partner Portal to place orders and follow everything.',
    toPortal: 'Go to the portal', talkNow: 'Message us now',
    railLabel: 'How it works and other partnerships', howTitle: 'How it works',
    steps: ['You fill it in, 2 minutes', 'Dolly messages you on WhatsApp', 'Portal unlocked for orders'],
    others: 'Other partnerships',
    kicker: 'Become a partner', title: 'Open my partnership',
    intro: 'Fill this in and Dolly confirms with you. Once approved you get your own portal to place orders, follow your monthly goal and see the terms we agreed.',
    business: 'Business name', businessPh: 'e.g. Paraty Sailing Charters', kind: 'Type',
    contact: 'Your name', email: 'E-mail (your portal login)', emailPh: 'hello@yourbusiness.com',
    hood: 'Marina / town', hoodPh: 'Paraty',
    picksTitle: 'Which treats would your guests love?',
    picksHint: 'Tap the ones you can picture serving. Pick as many as you like: they go along with your message.',
    picksWarn: '',
    contains: 'contains', mayContain: 'may contain',
    noneYet: 'None picked yet (optional).',
    chosen: (n: number) => `${n} ${n === 1 ? 'treat picked' : 'treats picked'}`,
    notes: 'What do you have in mind?', notesPh: 'e.g. a box for every private trip, welcome boxes for overnight charters…',
    sending: 'Sending…', submit: 'Become a partner',
    already: 'Already a partner?', signIn: 'Sign in to the portal',
  },
};

/** The kind names in English; the database and the admin keep the Portuguese ones. */
const KIND_EN: Record<PartnerKind, string> = {
  hotel: 'Hotel', pousada: 'Guesthouse (pousada)', airbnb: 'Airbnb / holiday rental', restaurante: 'Restaurant',
  padaria: 'Bakery / café', barco: 'Boat / charter / marina', bemestar: 'Yoga / pilates / gym / spa', afiliado: 'Affiliate (refer and earn)', outro: 'Other',
};

/** The other partnership pages, shown as a quiet rail beside the form on wide screens. */
const OTHER_PARTNERSHIPS: { kind: PartnerKind; href: string; label: string }[] = [
  { kind: 'hotel', href: '/b2b/hotels', label: 'Hotéis' },
  { kind: 'pousada', href: '/b2b/pousadas', label: 'Pousadas' },
  { kind: 'airbnb', href: '/b2b/airbnbs', label: 'Airbnbs' },
  { kind: 'restaurante', href: '/b2b/restaurants', label: 'Restaurantes' },
  { kind: 'padaria', href: '/b2b/bakeries', label: 'Padarias e cafés' },
  { kind: 'barco', href: '/b2b/barcos', label: 'Barcos e Marinas' },
  { kind: 'bemestar', href: '/b2b/bem-estar', label: 'Yoga, academias e spas' },
  { kind: 'afiliado', href: '/b2b/affiliates', label: 'Afiliados' },
  { kind: 'outro', href: '/b2b/travel-managers', label: 'Agências e grupos' },
];

/** Where each scattered photo sits in the right-hand gutter: [top %, side offset px, width px]. */
const PHOTO_SPOTS: [number, number, number][] = [
  [3, 6, 172],
  [21, 50, 150],
  [40, 4, 178],
  [60, 44, 152],
  [79, 10, 166],
];

const on0 = (chosen: string[]) => (chosen.length === 0 ? '#594a42' : '#86651a');

const input: React.CSSProperties = {
  width: '100%', minHeight: '54px', padding: '0.8rem 1rem', border: '1.5px solid #cdb98f',
  borderRadius: 0, background: '#fff', fontFamily: 'var(--font-body)', fontSize: '1.05rem', color: '#2a1a12',
};
const label: React.CSSProperties = {
  display: 'block', fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.35, color: '#2a1a12', marginBottom: '0.4rem',
};

/**
 * "Quero ser parceiro" — the form that opens an account in the partner portal.
 * Dolly approves it in /admin/parceiros; until then the portal shows "waiting".
 */
export default function PartnerApply({ defaultKind, whatsappHref, locale = 'pt' }: Props) {
  const c = COPY[locale];
  const en = locale === 'en';
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    business_name: '', kind: defaultKind, contact_name: '', email: '', whatsapp: '', neighborhood: '', notes: '',
  });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // "What would drive your clients wild?": a photo picker over the treats that are on the menu.
  const [treats, setTreats] = useState<PickTreat[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  // What the business's own guests or clients need (diets and allergies).
  const [diet, setDiet] = useState<DietaryValue>({ tags: [], allergens: [], notes: '' });
  React.useEffect(() => {
    supabase.from('treats').select('id, name, image_url, emoji, contains, may_contain').eq('is_available', true).order('name')
      .then(({ data, error: e }) => { if (!e && data) setTreats(data as PickTreat[]); });
  }, []);
  const togglePick = (id: string) => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));
  const chosen = treats.filter(t => picked.includes(t.id)).map(t => t.name);
  const showPicker = treats.length > 0 && form.kind !== 'afiliado';
  // The diet vocabulary (DietaryPicker) only exists in Portuguese, so the English page leaves it to the notes.
  const showDiet = showPicker && !en;
  // The picks travel inside the message the partner sends, so Dolly reads them next to the note.
  const pickLine = showPicker && chosen.length > 0 ? `${c.picksLine}${chosen.join(', ')}` : '';
  const dietText = dietSummary(diet.tags, diet.allergens);
  const dietLine = showDiet && dietText ? `${c.dietLine}${dietText}` : '';
  const extraLines = [dietLine, pickLine].filter(Boolean);

  // Anything we already know about them is filled in.
  React.useEffect(() => {
    setForm(f => ({
      ...f,
      contact_name: f.contact_name || profile?.full_name || '',
      email: f.email || user?.email || '',
      whatsapp: f.whatsapp || profile?.phone || '',
    }));
  }, [user, profile]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    const apply = (kind: PartnerKind, lead: string[]) => supabase.rpc('partner_apply', {
      p_business_name: form.business_name.trim(),
      p_kind: kind,
      p_contact_name: form.contact_name.trim() || null,
      p_email: form.email.trim(),
      p_whatsapp: form.whatsapp.trim() || null,
      p_address: null,
      p_neighborhood: form.neighborhood.trim() || null,
      p_notes: [...lead, form.notes.trim(), ...extraLines].filter(Boolean).join('\n\n') || null,
    });
    let { error: err } = await apply(form.kind, []);
    // A kind newer than the database (e.g. 'barco' before migration 38): file it as 'outro' and say what it was.
    if (err && /check constraint/i.test(err.message) && form.kind !== 'outro') {
      ({ error: err } = await apply('outro', [`Tipo: ${partnerKind(form.kind).label}`]));
    }
    setSending(false);
    if (err) {
      setError(/function/.test(err.message) ? c.errMissing : c.errSend);
      return;
    }
    trackMeta('Lead', { content_name: `parceiro:${form.kind}` });
    setDone(true);
  };

  const whatsappWithPicks = extraLines.length > 0 && whatsappHref.includes('text=')
    ? `${whatsappHref}${encodeURIComponent('. ' + extraLines.join('. '))}`
    : whatsappHref;

  if (done) {
    return (
      <section className="pa">
        <div style={{ maxWidth: '620px', margin: '0 auto' }}>
          <h2 className="gd-h2">{c.sentTitle}</h2>
          <p className="gd-lead" style={{ marginBottom: '1.5rem' }}>
            {c.sentBefore}{' '}
            <strong>{form.email}</strong> {c.sentAfter}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link href="/parceiro" className="gd-btn gd-btn--ink">{c.toPortal}</Link>
            <a href={whatsappWithPicks} target="_blank" rel="noopener noreferrer" className="gd-btn gd-btn--gold">{c.talkNow}</a>
          </div>
        </div>
      </section>
    );
  }

  // A few treat photos for the gutter: spread through the menu so they are not all the same kind of sweet.
  const withPhoto = treats.filter(t => t.image_url);
  const step = Math.max(1, Math.floor(withPhoto.length / PHOTO_SPOTS.length));
  const gutterPhotos = PHOTO_SPOTS.map((_, i) => withPhoto[(i * step + 2) % Math.max(1, withPhoto.length)]).filter(Boolean);

  return (
    <section id="ser-parceiro" className="pa">
      <div className="pa-wrap">
        <aside className="pa-rail" aria-label={c.railLabel}>
          <div className="pa-rail-inner">
            <div>
              <h3>{c.howTitle}</h3>
              <ol className="pa-steps">
                {c.steps.map((s, i) => <li key={i}><b>{i + 1}</b><span>{s}</span></li>)}
              </ol>
            </div>
            <div>
              <h3>{c.others}</h3>
              <div className="pa-links">
                {OTHER_PARTNERSHIPS.filter(o => o.kind !== defaultKind).map(o => (
                  <Link key={o.kind} href={o.href}>{o.label}</Link>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {gutterPhotos.length > 0 && (
          <div className="pa-photos" aria-hidden>
            {gutterPhotos.map((t, i) => {
              const [top, side, w] = PHOTO_SPOTS[i];
              return (
                <figure key={t.id} className="gs-photo" style={{ top: `${top}%`, left: `${side}px`, width: `${w}px` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={optimizedSrc(t.image_url as string, 384)} alt="" loading="lazy" decoding="async" />
                  <figcaption>{t.name}</figcaption>
                </figure>
              );
            })}
          </div>
        )}

        <div style={{ marginBottom: '1.8rem' }}>
          <span className="gd-kicker">{c.kicker}</span>
          <h2 className="gd-h2">{c.title}</h2>
          <p className="gd-lead" style={{ maxWidth: '58ch' }}>{c.intro}</p>
        </div>

        <form onSubmit={submit} className="pa-form">
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '2 1 240px' }}>
              <label style={label} htmlFor="pa-name">{c.business}</label>
              <input id="pa-name" required type="text" value={form.business_name} onChange={e => setForm({ ...form, business_name: e.target.value })} placeholder={c.businessPh} style={input} />
            </div>
            <div style={{ flex: '1 1 180px' }}>
              <label style={label} htmlFor="pa-kind">{c.kind}</label>
              <select id="pa-kind" value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value as PartnerKind })} style={{ ...input, cursor: 'pointer' }}>
                {PARTNER_KINDS.map(k => <option key={k.id} value={k.id}>{en ? KIND_EN[k.id] : k.label}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label style={label} htmlFor="pa-contact">{c.contact}</label>
              <input id="pa-contact" type="text" value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })} style={input} />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label style={label} htmlFor="pa-wa">WhatsApp</label>
              <input id="pa-wa" type="tel" value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="(12) 99123-4567" style={input} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '2 1 240px' }}>
              <label style={label} htmlFor="pa-email">{c.email}</label>
              <input id="pa-email" required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder={c.emailPh} style={input} />
            </div>
            <div style={{ flex: '1 1 180px' }}>
              <label style={label} htmlFor="pa-hood">{c.hood}</label>
              <input id="pa-hood" type="text" value={form.neighborhood} onChange={e => setForm({ ...form, neighborhood: e.target.value })} placeholder={c.hoodPh} style={input} />
            </div>
          </div>

          {showDiet && (
            <div>
              <span style={label}>Que restrições alimentares e alergias o seu negócio precisa atender?</span>
              <p style={{ fontSize: '0.99rem', color: '#594a42', lineHeight: 1.6, margin: '0 0 0.75rem' }}>
                Pense nos seus hóspedes ou clientes. Marque o que se aplica (é opcional): a gente ajusta a proposta e avisa abaixo os doces que contêm o que você marcou.
              </p>
              <DietaryPicker value={diet} onChange={setDiet} compact showNotes={false} audience="business" />
            </div>
          )}

          {showPicker && (
            <div>
              <span style={label}>{c.picksTitle}</span>
              <p style={{ fontSize: '0.99rem', color: '#594a42', lineHeight: 1.6, margin: '0 0 0.75rem' }}>
                {c.picksHint}{diet.allergens.length > 0 && c.picksWarn}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: '0.6rem', maxHeight: '340px', overflowY: 'auto', padding: '2px' }}>
                {treats.map(t => {
                  const on = picked.includes(t.id);
                  const m = diet.allergens.length ? matchDiet(diet.allergens, t.contains, t.may_contain) : null;
                  const flag = m && m.status === 'unsafe' ? `⚠ ${c.contains} ${m.conflicts.map(a => a.label).join(', ')}`
                    : m && m.status === 'may' ? `🔸 ${c.mayContain} ${m.traces.map(a => a.label).join(', ')}` : '';
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => togglePick(t.id)}
                      style={{ position: 'relative', textAlign: 'center', padding: 0, borderRadius: 0, overflow: 'hidden', cursor: 'pointer', background: '#fff', border: `2px solid ${on ? '#c9a257' : '#e8e1d7'}`, opacity: m && m.status === 'unsafe' && !on ? 0.55 : 1 }}
                    >
                      <span style={{ display: 'block', aspectRatio: '1', background: '#f5efe2' }}>
                        {t.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={optimizedSrc(t.image_url, 256)} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        )}
                      </span>
                      <span style={{ display: 'block', padding: '0.35rem 0.4rem 0.45rem', fontSize: '0.95rem', lineHeight: 1.25, fontWeight: on ? 700 : 500, color: '#2a1a12' }}>{t.name}</span>
                      {flag && <span style={{ display: 'block', padding: '0 0.4rem 0.45rem', fontSize: '0.925rem', lineHeight: 1.25, color: m?.status === 'unsafe' ? '#b03a2e' : '#8a5a00', fontWeight: 700 }}>{flag}</span>}
                      {on && <span aria-hidden style={{ position: 'absolute', top: '6px', right: '6px', width: '24px', height: '24px', borderRadius: '50%', background: '#c9a257', color: '#2a1a12', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.975rem' }}>✓</span>}
                    </button>
                  );
                })}
              </div>
              <p style={{ fontSize: '0.975rem', color: on0(chosen), marginTop: '0.6rem', fontWeight: 600 }}>
                {chosen.length === 0 ? c.noneYet : `${c.chosen(chosen.length)}: ${chosen.join(', ')}`}
              </p>
            </div>
          )}

          <div>
            <label style={label} htmlFor="pa-notes">{c.notes}</label>
            <textarea id="pa-notes" rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder={c.notesPh} style={{ ...input, resize: 'vertical' }} />
          </div>

          {error && <p style={{ color: '#c0392b', fontSize: '1rem', lineHeight: 1.6 }}>{error}</p>}

          <button type="submit" disabled={sending} className="gd-btn gd-btn--ink">
            {sending ? c.sending : c.submit}
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.975rem', color: '#594a42' }}>
            {c.already} <Link href="/parceiro" style={{ color: '#86651a', fontWeight: 700, display: 'inline-block', padding: '0.6rem 0.25rem' }}>{c.signIn}</Link>
          </p>
        </form>
      </div>
    </section>
  );
}
