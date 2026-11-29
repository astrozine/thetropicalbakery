'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { DIET_TAGS, allergensFrom, dietTagsFrom, tagsFromLegacy } from '@/lib/dietary';
import { ALLERGENS, normalizeAllergens } from '@/lib/allergens';
import AddPersonFlow from './AddPersonFlow';
import '../caixas/caixas.css';

interface CrmRow {
  id: string;
  full_name: string | null;
  whatsapp_number: string | null;
  location: string | null;
  email: string | null;
  auth_user_id: string | null;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_sugar_free: boolean;
  is_salt_free: boolean;
  is_oil_free: boolean;
  diet_tags?: string[] | null;
  allergens_avoid?: string[] | null;
  diet_notes?: string | null;
  /** 'manual' = Dolly added them in the admin (migration 45); null = came from the site. */
  source?: string | null;
  admin_notes?: string | null;
  created_at: string;
}

interface ProfileRow {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  auth_provider: string | null;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_sugar_free: boolean;
  is_salt_free: boolean;
  is_oil_free: boolean;
  diet_tags?: string[] | null;
  allergens_avoid?: string[] | null;
  diet_notes?: string | null;
  created_at: string;
}

/** One customer, however we came to know about them. */
interface Customer {
  key: string;
  name: string;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  provider: string | null;
  hasAccount: boolean;
  ordered: boolean;
  createdAt: string;
  /** Readable labels for the card. */
  dietary: string[];
  /** Ids, for the filters. */
  dietIds: string[];
  allergenIds: string[];
  allergies: string[];
  dietNotes: string | null;
  itamambuca: boolean;
  manual: boolean;
  adminNotes: string | null;
  /** They asked for the 2 free recipes (funnel_leads). */
  recipes: RecipesInfo | null;
}

interface RecipesInfo {
  at: string;
  lang: string;
  /** Where they came from: the ad's utm tags, or null for a direct visit. */
  ad: string | null;
  /** true = the PDF e-mail went out, false = it failed, null = no record (yet). */
  delivered: boolean | null;
  boughtBook: boolean;
  /** Two-letter country of the sign-up (migration 57), null for older ones. */
  country: string | null;
  /** Instagram handle they left (migration 59), without the @. */
  instagram: string | null;
  /** Our e-mails to them (recipes PDF + the follow-ups) and when they opened them (migration 58 + Resend webhook). */
  sent: number;
  opened: number;
  firstOpen: string | null;
  lastOpen: string | null;
  clicked: boolean;
}

interface FunnelLeadRow {
  id: string;
  created_at: string;
  email: string;
  first_name: string | null;
  lang: string;
  utm_source: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  country?: string | null;
  instagram?: string | null;
}

const LANG_LABEL: Record<string, string> = { en: '🇬🇧 Inglês', pt: '🇧🇷 Português', es: '🇪🇸 Espanhol', nl: '🇳🇱 Holandês', de: '🇩🇪 Alemão' };
const emailKey = (v: string | null | undefined) => (v || '').trim().toLowerCase();

/** 'US' -> '🇺🇸 Estados Unidos'. */
const flagOf = (code: string) => code.toUpperCase().replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
const countryName = (code: string) => {
  try { return new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(code) || code; } catch { return code; }
};
/** '28/11 14:05' in Brasília time. */
const openStamp = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const countryLabel = (code: string) => `${flagOf(code)} ${countryName(code)}`;
/** The language people get the recipes and e-mails in; 'pt' also covers Brazilian accounts and orders. */
const langOf = (c: { recipes: RecipesInfo | null }) => c.recipes?.lang || '';

const isItamambucaAddress = (address: string | null) => /itamambuca/i.test(address || '');

const PROVIDER_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  google: { label: 'Google', color: '#1a73e8', bg: '#e8f0fe' },
  facebook: { label: 'Facebook', color: '#1877F2', bg: '#e7f0fd' },
  email: { label: 'E-mail', color: '#7a4a00', bg: '#fff4e5' },
  phone: { label: 'Celular', color: '#0b6b3a', bg: '#e6f4ec' },
};

const digitsOnly = (v: string | null | undefined) => (v || '').replace(/\D/g, '');

/** Brazilian numbers are stored a few different ways; compare the last 8 digits. */
const phoneKey = (v: string | null | undefined) => {
  const d = digitsOnly(v);
  return d.length >= 8 ? d.slice(-8) : '';
};

/**
 * What this person eats. Prefers the detailed list (migration 19) and falls
 * back to the five old booleans for anyone recorded before that.
 */
const dietOf = (r: {
  is_vegan: boolean; is_gluten_free: boolean; is_sugar_free: boolean;
  is_salt_free: boolean; is_oil_free: boolean;
  diet_tags?: string[] | null; allergens_avoid?: string[] | null; diet_notes?: string | null;
}) => {
  const ids = r.diet_tags?.length ? r.diet_tags : tagsFromLegacy(r);
  const allergenIds = normalizeAllergens(r.allergens_avoid);
  return {
    dietIds: ids,
    allergenIds,
    dietary: dietTagsFrom(ids).map(t => `${t.emoji} ${t.label}`),
    allergies: allergensFrom(allergenIds).map(a => `${a.emoji} ${a.label}`),
    dietNotes: r.diet_notes || null,
  };
};

const formatPhone = (v: string | null) => {
  const d = digitsOnly(v).replace(/^55/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return v || '—';
};

export default function CRMAdmin() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [onlyItamambuca, setOnlyItamambuca] = useState(false);
  const [dietFilter, setDietFilter] = useState('');
  const [allergenFilter, setAllergenFilter] = useState('');
  const [onlyRecipes, setOnlyRecipes] = useState(false);
  const [langFilter, setLangFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  /** 'new' newest first · 'opened' latest e-mail open first · 'country' by country · 'country-opened' country, then latest open. */
  const [sortBy, setSortBy] = useState<'new' | 'opened' | 'country' | 'country-opened'>('new');
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState('');

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    setError('');

    // Two sources of truth, deliberately: `users` is everyone who has ordered,
    // `user_profiles` is everyone who has created an account. Plenty of people
    // are in one and not the other, so we merge rather than pick.
    const [crmRes, profileRes, ordersRes, leadsRes, pdfRes] = await Promise.all([
      supabase.from('users').select('*').order('created_at', { ascending: false }),
      supabase.from('user_profiles').select('*'),
      // To tell whether someone added by hand has ordered since, and who paid for the e-book.
      supabase.from('orders').select('*'),
      // Free-recipes sign-ups (migration 43). Missing table = just no recipes info.
      supabase.from('funnel_leads').select('*').order('created_at', { ascending: false }).limit(5000),
      // The recipes PDF e-mail (funnelMail.ts, 'receitas-gratis:pdf') and the follow-ups ('receitas-d1'...), with opens.
      supabase.from('email_sends').select('*').like('message_key', 'receitas-%').limit(5000),
    ]);

    if (crmRes.error) {
      console.error('Error fetching CRM users:', crmRes.error);
      setError('Não foi possível carregar a lista de clientes.');
      setLoading(false);
      return;
    }

    const crm = (crmRes.data || []) as CrmRow[];
    // A missing auth_provider column just means the migration hasn't run yet.
    const profiles = (profileRes.error ? [] : (profileRes.data || [])) as ProfileRow[];

    const profileById = new Map(profiles.map(p => [p.id, p]));
    const profileByPhone = new Map(
      profiles.filter(p => phoneKey(p.phone)).map(p => [phoneKey(p.phone), p]),
    );
    const usedProfileIds = new Set<string>();
    const orders = (ordersRes.error ? [] : (ordersRes.data || [])) as { id: string; customer_whatsapp: string | null; customer_email: string | null; status?: string | null; order_kind?: string | null }[];
    const orderedPhones = new Set(orders.map(o => phoneKey(o.customer_whatsapp)).filter(Boolean));
    const orderedEmails = new Set(orders.map(o => (o.customer_email || '').trim().toLowerCase()).filter(Boolean));

    const merged: Customer[] = crm.map(c => {
      const profile =
        (c.auth_user_id && profileById.get(c.auth_user_id)) ||
        profileByPhone.get(phoneKey(c.whatsapp_number)) ||
        null;

      if (profile) usedProfileIds.add(profile.id);

      const address = c.location || profile?.address || null;
      const manual = c.source === 'manual';
      return {
        key: `crm-${c.id}`,
        name: c.full_name || profile?.full_name || 'Sem nome',
        whatsapp: c.whatsapp_number || profile?.phone || null,
        email: c.email || profile?.email || null,
        address,
        provider: profile?.auth_provider || null,
        hasAccount: Boolean(profile),
        // Site rows are written at order time; a hand-added one counts once an order matches it.
        ordered: !manual
          || orderedPhones.has(phoneKey(c.whatsapp_number))
          || orderedEmails.has((c.email || '').trim().toLowerCase()),
        createdAt: c.created_at,
        // The CRM row is written at order time, so it's the fresher record.
        ...dietOf(c),
        itamambuca: isItamambucaAddress(address),
        manual,
        adminNotes: c.admin_notes || null,
        recipes: null,
      };
    });

    // Anyone who made an account but hasn't ordered yet — a warm lead.
    for (const p of profiles) {
      if (usedProfileIds.has(p.id)) continue;
      merged.push({
        key: `profile-${p.id}`,
        name: p.full_name || 'Sem nome',
        whatsapp: p.phone,
        email: p.email,
        address: p.address,
        provider: p.auth_provider,
        hasAccount: true,
        ordered: false,
        createdAt: p.created_at,
        ...dietOf(p),
        itamambuca: isItamambucaAddress(p.address),
        manual: false,
        adminNotes: null,
        recipes: null,
      });
    }

    // Free-recipes sign-ups: shown on the person's card if we already know them, else as their own card.
    const leads = (leadsRes.error ? [] : (leadsRes.data || [])) as FunnelLeadRow[];
    if (leads.length) {
      const pdf = new Map<string, boolean>();
      const opens = new Map<string, { sent: number; opened: number; first: string | null; last: string | null; clicked: boolean }>();
      type SendRow = { email: string; status: string; message_key: string; opened_at?: string | null; last_opened_at?: string | null; clicked_at?: string | null };
      for (const r of (pdfRes.error ? [] : (pdfRes.data || [])) as SendRow[]) {
        const k = emailKey(r.email);
        if (r.message_key === 'receitas-gratis:pdf') pdf.set(k, pdf.get(k) || r.status !== 'failed');
        if (r.status === 'failed') continue;
        const o = opens.get(k) || { sent: 0, opened: 0, first: null, last: null, clicked: false };
        o.sent += 1;
        // A click counts as an open (some mail apps block the open pixel).
        const seen = r.opened_at || r.clicked_at || null;
        if (seen) {
          o.opened += 1;
          if (!o.first || seen < o.first) o.first = seen;
          const latest = r.last_opened_at || seen;
          if (!o.last || latest > o.last) o.last = latest;
        }
        if (r.clicked_at) o.clicked = true;
        opens.set(k, o);
      }
      // E-book paid = status PAID, or a Pix confirmed by hand in the inbox (moved past 'new').
      const books = orders.filter(o => o.order_kind === 'ebook');
      const open = books.filter(o => String(o.status || '').toUpperCase() !== 'PAID').map(o => String(o.id));
      const confirmed = new Set<string>();
      for (let i = 0; i < open.length; i += 200) {
        const { data } = await supabase.from('inbox_status').select('source_id, status').eq('source_table', 'orders').in('source_id', open.slice(i, i + 200));
        (data || []).forEach(x => { if (x.status !== 'new' && x.status !== 'cancelled') confirmed.add(String(x.source_id)); });
      }
      const bookBuyers = new Set(books
        .filter(o => String(o.status || '').toUpperCase() === 'PAID' || confirmed.has(String(o.id)))
        .map(o => emailKey(o.customer_email)).filter(Boolean));

      const byEmail = new Map(merged.filter(c => c.email).map(c => [emailKey(c.email), c]));
      // Oldest first, so a person who signed up twice keeps their first date.
      for (const l of [...leads].reverse()) {
        const k = emailKey(l.email);
        const ad = [l.utm_source, l.utm_campaign, l.utm_content].filter(Boolean).join(' · ') || null;
        const info: RecipesInfo = { at: l.created_at, lang: l.lang, ad, delivered: pdf.has(k) ? pdf.get(k)! : null, boughtBook: bookBuyers.has(k), country: l.country || null, instagram: l.instagram || null,
          sent: opens.get(k)?.sent || 0, opened: opens.get(k)?.opened || 0, firstOpen: opens.get(k)?.first || null,
          lastOpen: opens.get(k)?.last || null, clicked: opens.get(k)?.clicked || false };
        const known = byEmail.get(k);
        if (known) { if (!known.recipes) known.recipes = info; continue; }
        const c: Customer = {
          key: `recipes-${l.id}`,
          name: l.first_name || l.email,
          whatsapp: null,
          email: l.email,
          address: null,
          provider: null,
          hasAccount: false,
          ordered: info.boughtBook,
          createdAt: l.created_at,
          dietary: [], dietIds: [], allergenIds: [], allergies: [], dietNotes: null,
          itamambuca: false,
          manual: false,
          adminNotes: null,
          recipes: info,
        };
        merged.push(c);
        byEmail.set(k, c);
      }
    }

    // Our own team (the admins list: Andrew, Dolly, Jess) signs up to test things: never a customer card.
    const { data: admins } = await supabase.from('admins').select('email');
    const team = new Set(((admins || []) as { email: string }[]).map(a => emailKey(a.email)));
    const people = merged.filter(c => !c.email || !team.has(emailKey(c.email)));

    people.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    setCustomers(people);
    setLoading(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = customers;
    if (onlyItamambuca) list = list.filter(c => c.itamambuca);
    if (onlyRecipes) list = list.filter(c => c.recipes);
    if (dietFilter) list = list.filter(c => c.dietIds.includes(dietFilter));
    if (langFilter) list = list.filter(c => langOf(c) === langFilter);
    if (countryFilter) list = list.filter(c => (countryFilter === '?' ? c.recipes && !c.recipes.country : c.recipes?.country === countryFilter));
    if (allergenFilter) list = list.filter(c => c.allergenIds.includes(allergenFilter));
    const byOpen = (a: Customer, b: Customer) => (b.recipes?.lastOpen || '').localeCompare(a.recipes?.lastOpen || '');
    const byCountry = (a: Customer, b: Customer) =>
      (a.recipes?.country ? countryName(a.recipes.country) : '\uffff').localeCompare(b.recipes?.country ? countryName(b.recipes.country) : '\uffff', 'pt-BR');
    if (sortBy === 'opened') list = [...list].sort(byOpen);
    if (sortBy === 'country') list = [...list].sort((a, b) => byCountry(a, b) || (b.createdAt || '').localeCompare(a.createdAt || ''));
    if (sortBy === 'country-opened') list = [...list].sort((a, b) => byCountry(a, b) || byOpen(a, b));
    if (!q) return list;
    return list.filter(c =>
      [c.name, c.email, c.recipes?.instagram, c.address, c.whatsapp, c.dietNotes, c.adminNotes, c.recipes?.ad, ...c.dietary, ...c.allergies]
        .filter(Boolean)
        .some(v => String(v).toLowerCase().includes(q)),
    );
  }, [customers, search, onlyItamambuca, onlyRecipes, dietFilter, allergenFilter, langFilter, countryFilter, sortBy]);

  // Only the languages and countries that are really there, with how many people each.
  const langOptions = useMemo(() => {
    const n = new Map<string, number>();
    customers.forEach(c => { const l = langOf(c); if (l) n.set(l, (n.get(l) || 0) + 1); });
    return [...n.entries()].sort((a, b) => b[1] - a[1]);
  }, [customers]);
  const countryOptions = useMemo(() => {
    const n = new Map<string, number>();
    customers.forEach(c => { if (c.recipes) { const k = c.recipes.country || '?'; n.set(k, (n.get(k) || 0) + 1); } });
    return [...n.entries()].sort((a, b) => (a[0] === '?' ? 1 : b[0] === '?' ? -1 : b[1] - a[1]));
  }, [customers]);

  // Only offer a filter for something at least one person actually marked.
  const dietOptions = useMemo(
    () => DIET_TAGS.map(t => ({ ...t, n: customers.filter(c => c.dietIds.includes(t.id)).length })).filter(o => o.n > 0),
    [customers],
  );
  const allergenOptions = useMemo(
    () => ALLERGENS.map(a => ({ ...a, n: customers.filter(c => c.allergenIds.includes(a.id)).length })).filter(o => o.n > 0),
    [customers],
  );

  const stats = useMemo(() => ({
    total: customers.length,
    withAccount: customers.filter(c => c.hasAccount).length,
    ordered: customers.filter(c => c.ordered).length,
    leads: customers.filter(c => c.hasAccount && !c.ordered).length,
    itamambuca: customers.filter(c => c.itamambuca).length,
    recipes: customers.filter(c => c.recipes).length,
  }), [customers]);

  if (adding) {
    return (
      <AddPersonFlow
        onCancel={() => setAdding(false)}
        onDone={(name, status) => {
          setAdding(false);
          setAdded(status === 'updated'
            ? `${name} já estava no CRM: completamos a ficha com o que você escreveu.`
            : `${name} entrou no CRM.`);
          setSearch('');
          load();
        }}
      />
    );
  }

  if (loading) return <div style={{ padding: '2rem' }}>Carregando CRM...</div>;

  return (
    <div className="bx" style={{ maxWidth: 'none' }}>
      <div className="bx-head" style={{ marginBottom: '0.5rem' }}>
        <h1 style={{ fontSize: '2rem', color: '#2c3e50', margin: 0 }}>CRM &amp; Base de Clientes</h1>
        <button type="button" className="bx-btn bx-btn--dark" onClick={() => { setAdded(''); setAdding(true); }}>+ Adicionar pessoa</button>
      </div>
      <p style={{ color: '#7f8c8d', marginBottom: '2rem', lineHeight: 1.7 }}>
        Todo mundo que fez um pedido, criou uma conta ou pediu as receitas grátis no site, e quem você adicionou à mão. Quem tem conta não precisa
        digitar nome, WhatsApp e endereço de novo — já vem preenchido no próximo pedido.
      </p>

      {added && (
        <div className="bx-banner bx-banner--ok" role="status">
          <span>✓ {added}</span>
          <button type="button" className="bx-link" onClick={() => setAdded('')}>Fechar</button>
        </div>
      )}

      {error && (
        <div style={{ background: '#fdecea', border: '1px solid #f5c6cb', color: '#a03027', padding: '1rem 1.25rem', borderRadius: '8px', marginBottom: '2rem', lineHeight: 1.6 }}>
          {error} Se isso acabou de começar, confirme que seu e-mail está na lista de
          administradores (tabela <code>admins</code> no Supabase).
        </div>
      )}

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Clientes', value: stats.total },
          { label: 'Já pediram', value: stats.ordered },
          { label: 'Com conta', value: stats.withAccount },
          { label: 'Conta sem pedido', value: stats.leads },
          { label: '📍 Em Itamambuca', value: stats.itamambuca },
          { label: '📗 Receitas grátis', value: stats.recipes },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', padding: '1.25rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#2c3e50' }}>{s.value}</div>
            <div style={{ fontSize: '0.8rem', color: '#95a5a6', textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="search"
          placeholder="Buscar por nome, e-mail, endereço, telefone ou restrição..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: '1 1 320px', padding: '0.9rem 1rem', border: '1px solid #dfe4ea', borderRadius: '8px', fontSize: '1rem', outline: 'none' }}
        />
        <button
          type="button"
          onClick={() => setOnlyItamambuca(v => !v)}
          style={{
            padding: '0.9rem 1.4rem',
            borderRadius: '8px',
            border: onlyItamambuca ? '1px solid #c9a257' : '1px solid #dfe4ea',
            background: onlyItamambuca ? '#fdf7ee' : 'white',
            color: onlyItamambuca ? '#8a6d1f' : '#7f8c8d',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          📍 Só Itamambuca{onlyItamambuca ? ' ✓' : ''}
        </button>
        <button
          type="button"
          onClick={() => setOnlyRecipes(v => !v)}
          style={{
            padding: '0.9rem 1.4rem',
            borderRadius: '8px',
            border: onlyRecipes ? '1px solid #2e8b57' : '1px solid #dfe4ea',
            background: onlyRecipes ? '#e9f7ef' : 'white',
            color: onlyRecipes ? '#1e6b40' : '#7f8c8d',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          📗 Só receitas grátis{onlyRecipes ? ' ✓' : ''}
        </button>
        <select
          value={dietFilter}
          onChange={e => setDietFilter(e.target.value)}
          style={{ padding: '0.9rem 1rem', borderRadius: '8px', border: dietFilter ? '1px solid #c9a257' : '1px solid #dfe4ea', background: dietFilter ? '#fdf7ee' : 'white', fontSize: '0.9rem', fontWeight: 700, color: dietFilter ? '#8a6d1f' : '#7f8c8d', cursor: 'pointer' }}
        >
          <option value="">🍽️ Todo jeito de comer</option>
          {dietOptions.map(o => <option key={o.id} value={o.id}>{o.emoji} {o.label} ({o.n})</option>)}
        </select>
        <select
          value={allergenFilter}
          onChange={e => setAllergenFilter(e.target.value)}
          style={{ padding: '0.9rem 1rem', borderRadius: '8px', border: allergenFilter ? '1px solid #c0392b' : '1px solid #dfe4ea', background: allergenFilter ? '#fdecea' : 'white', fontSize: '0.9rem', fontWeight: 700, color: allergenFilter ? '#a03027' : '#7f8c8d', cursor: 'pointer' }}
        >
          <option value="">🚫 Qualquer alergia</option>
          {allergenOptions.map(o => <option key={o.id} value={o.id}>Evita {o.label} ({o.n})</option>)}
        </select>
        <select
          value={langFilter}
          onChange={e => setLangFilter(e.target.value)}
          aria-label="Filtrar por idioma"
          style={{ padding: '0.9rem 1rem', borderRadius: '8px', border: langFilter ? '1px solid #2f6f9f' : '1px solid #dfe4ea', background: langFilter ? '#eaf2f8' : 'white', fontSize: '0.9rem', fontWeight: 700, color: langFilter ? '#1a5276' : '#7f8c8d', cursor: 'pointer' }}
        >
          <option value="">🗣️ Todos os idiomas</option>
          {langOptions.map(([l, n]) => <option key={l} value={l}>{LANG_LABEL[l] || l} ({n})</option>)}
        </select>
        <select
          value={countryFilter}
          onChange={e => setCountryFilter(e.target.value)}
          aria-label="Filtrar por país"
          style={{ padding: '0.9rem 1rem', borderRadius: '8px', border: countryFilter ? '1px solid #2f6f9f' : '1px solid #dfe4ea', background: countryFilter ? '#eaf2f8' : 'white', fontSize: '0.9rem', fontWeight: 700, color: countryFilter ? '#1a5276' : '#7f8c8d', cursor: 'pointer' }}
        >
          <option value="">🌎 Todos os países</option>
          {countryOptions.map(([k, n]) => <option key={k} value={k}>{k === '?' ? '❔ País não registrado' : countryLabel(k)} ({n})</option>)}
        </select>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as typeof sortBy)}
          aria-label="Ordenar"
          style={{ padding: '0.9rem 1rem', borderRadius: '8px', border: sortBy !== 'new' ? '1px solid #6c3483' : '1px solid #dfe4ea', background: sortBy !== 'new' ? '#f4ecf7' : 'white', fontSize: '0.9rem', fontWeight: 700, color: sortBy !== 'new' ? '#5b2c6f' : '#7f8c8d', cursor: 'pointer' }}
        >
          <option value="new">↕️ Mais novos primeiro</option>
          <option value="opened">👀 Abriu e-mail por último</option>
          <option value="country">🌎 Por país</option>
          <option value="country-opened">🌎 + 👀 País, depois quem abriu</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: 'white', padding: '3rem', borderRadius: '12px', textAlign: 'center', color: '#7f8c8d', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          {customers.length === 0 ? 'Ainda não há clientes cadastrados.' : 'Nenhum cliente encontrado para essa busca.'}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {filtered.map(c => {
            const provider = c.provider ? PROVIDER_LABELS[c.provider] : null;
            return (
              <div key={c.key} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>

                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                    <h3 style={{ fontSize: '1.15rem', margin: 0, color: '#2c3e50' }}>{c.name}</h3>
                    {provider && (
                      <span style={{ background: provider.bg, color: provider.color, padding: '0.15rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {provider.label}
                      </span>
                    )}
                    {c.manual && (
                      <span style={{ background: '#f3e8f8', color: '#7d3c98', padding: '0.15rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        ✍️ Cadastro manual
                      </span>
                    )}
                    {!c.hasAccount && (
                      <span style={{ background: '#f1f2f6', color: '#7f8c8d', padding: '0.15rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Sem conta
                      </span>
                    )}
                    {!c.ordered && (
                      <span style={{ background: '#fff4e5', color: '#7a4a00', padding: '0.15rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Sem pedido
                      </span>
                    )}
                    {c.recipes && (
                      <span style={{ background: '#e9f7ef', color: '#1e6b40', padding: '0.15rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        📗 Receitas grátis
                      </span>
                    )}
                    {c.itamambuca && (
                      <span style={{ background: '#fdf7ee', color: '#8a6d1f', padding: '0.15rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        📍 Itamambuca
                      </span>
                    )}
                  </div>

                  <div style={{ color: '#7f8c8d', fontSize: '0.92rem', lineHeight: 1.9, wordBreak: 'break-word' }}>
                    <div>📱 {formatPhone(c.whatsapp)}</div>
                    {c.recipes && c.email ? (
                      // The free-recipes people are the list we own: their e-mail stands out.
                      <div><a href={`mailto:${c.email}`} style={{ display: 'inline-block', background: '#fff3c4', color: '#7a4f00', border: '1px solid #f0c94a', borderRadius: '999px', padding: '0.1rem 0.7rem', fontWeight: 800, textDecoration: 'none', overflowWrap: 'anywhere' }}>✉️ {c.email}</a></div>
                    ) : (
                      <div>✉️ {c.email || '—'}</div>
                    )}
                    {c.recipes?.instagram && (
                      <div><a href={`https://www.instagram.com/${c.recipes.instagram}/`} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: '0.25rem', background: '#fde7f3', color: '#a0185f', border: '1px solid #f3b4d6', borderRadius: '999px', padding: '0.1rem 0.7rem', fontWeight: 800, textDecoration: 'none' }}>📸 @{c.recipes.instagram}</a></div>
                    )}
                    <div>📍 {c.address || 'Endereço não informado'}</div>
                    {c.recipes && (
                      <div style={{ background: '#f4fbf7', border: '1px solid #cfe9da', borderRadius: '8px', padding: '0.5rem 0.75rem', margin: '0.35rem 0', lineHeight: 1.7, color: '#2c3e50' }}>
                        <div>📗 Pediu as receitas grátis em {new Date(c.recipes.at).toLocaleDateString('pt-BR')} · {LANG_LABEL[c.recipes.lang] || c.recipes.lang}{c.recipes.country ? ` · ${countryLabel(c.recipes.country)}` : ''}</div>
                        <div>📣 {c.recipes.ad ? `Veio de: ${c.recipes.ad}` : 'Veio direto (sem anúncio)'}</div>
                        <div>
                          {c.recipes.opened
                            ? `👀 Abriu ${c.recipes.opened} de ${c.recipes.sent} e-mails · última vez ${openStamp(c.recipes.lastOpen!)}${c.recipes.clicked ? ' · 🖱️ clicou num link' : ''}`
                            : c.recipes.sent ? `🙈 Ainda não abriu nenhum dos ${c.recipes.sent} e-mails` : null}
                        </div>
                        <div>
                          {c.recipes.delivered === true ? '✅ E-mail com as receitas enviado'
                            : c.recipes.delivered === false ? '⚠️ O e-mail com as receitas falhou'
                            : '⏳ Sem registro do e-mail das receitas'}
                        </div>
                        <div>{c.recipes.boughtBook ? '💰 Comprou o e-book Sweet Escape' : '📕 Ainda não comprou o e-book'}</div>
                      </div>
                    )}
                    {c.adminNotes && <div style={{ whiteSpace: 'pre-line', color: '#5d4a3a' }}>📝 {c.adminNotes}</div>}
                    {c.createdAt && (
                      <div style={{ fontSize: '0.8rem', color: '#b2bec3' }}>
                        Desde {new Date(c.createdAt).toLocaleDateString('pt-BR')}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ flex: '1 1 220px', background: '#fdf7ee', border: '1px solid #e8e1d7', borderRadius: '10px', padding: '1rem 1.1rem' }}>
                  <h4 style={{ fontSize: '0.75rem', color: '#b9870e', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.6rem', marginTop: 0 }}>Restrições Alimentares</h4>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {c.dietary.length > 0 ? c.dietary.map(tag => (
                      <span key={tag} style={{ background: 'white', color: '#8a6d1f', border: '1px solid #e8e1d7', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 'bold' }}>
                        {tag}
                      </span>
                    )) : (
                      <span style={{ color: '#c8a96b', fontSize: '0.88rem' }}>Nenhuma registrada.</span>
                    )}
                  </div>
                  {c.allergies.length > 0 && (
                    <div style={{ background: '#fdecea', border: '1px solid #f5c6cb', borderRadius: '8px', padding: '0.6rem 0.8rem', marginTop: '0.75rem' }}>
                      <p style={{ fontSize: '0.75rem', color: '#c0392b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 0.4rem' }}>⚠️ Evita</p>

                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {c.allergies.map(a => (
                          <span key={a} style={{ background: 'white', color: '#a03027', border: '1px solid #f5c6cb', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 'bold' }}>
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {c.dietNotes && (
                    <p style={{ fontSize: '0.83rem', color: '#7f8c8d', lineHeight: 1.6, marginTop: '0.6rem', fontStyle: 'italic' }}>“{c.dietNotes}”</p>

                  )}
                </div>

                {digitsOnly(c.whatsapp) && (
                  <div style={{ flex: '0 0 auto' }}>
                    <a
                      href={`https://wa.me/${digitsOnly(c.whatsapp).length <= 11 ? '55' + digitsOnly(c.whatsapp) : digitsOnly(c.whatsapp)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ background: '#25D366', color: 'white', padding: '0.8rem 1.4rem', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}
                    >
                      Abrir WhatsApp
                    </a>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
