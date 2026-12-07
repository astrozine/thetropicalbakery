'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

/**
 * "Inscrições em aulas" at the top of the Overview (Andrew, 2026-12-07): workshop bookings are the money target, so they
 * sit first, big, with how many came in this week and the latest ones. Reads course_registrations (admins only, by RLS).
 */
interface Row {
  id: string;
  customer_name: string | null;
  customer_whatsapp: string | null;
  specific_interest: string | null;
  interest_type: string | null;
  requested_date: string | null;
  group_size: number | null;
  created_at: string;
}

const day = (v: string | null) =>
  v ? new Date(`${v.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }) : 'sem data';

const ago = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`;
};

const wa = (v: string | null) => {
  const d = (v || '').replace(/\D/g, '');
  return d ? `https://wa.me/${d.length <= 11 ? '55' + d : d}` : null;
};

export default function WorkshopSignups({ limit = 5 }: { limit?: number }) {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    supabase
      .from('course_registrations')
      .select('id, customer_name, customer_whatsapp, specific_interest, interest_type, requested_date, group_size, created_at')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => setRows((data || []) as Row[]), () => setRows([]));
  }, []);

  const week = (rows || []).filter(r => Date.now() - new Date(r.created_at).getTime() < 7 * 86400000).length;

  return (
    <section className="ws" aria-label="Inscrições em aulas">
      <div className="ws-head">
        <h2 className="ws-title">🍰 Inscrições em aulas</h2>
        <Link href="/admin/inscricoes" className="ws-all">Ver todas →</Link>
      </div>
      <p className="ws-sub">
        {rows === null ? 'Carregando...' : (
          <><strong className="ws-big">{week}</strong> {week === 1 ? 'pedido de aula' : 'pedidos de aula'} nos últimos 7 dias · {rows.length} no total</>
        )}
      </p>
      {rows && rows.length === 0 && <p className="ws-empty">Ninguém pediu uma aula ainda.</p>}
      {rows && rows.length > 0 && (
        <ul className="ws-list">
          {rows.slice(0, limit).map(r => {
            const link = wa(r.customer_whatsapp);
            return (
              <li key={r.id} className="ws-card">
                <div>
                  <strong>{r.customer_name || 'Sem nome'}</strong>
                  <span className="ws-meta">
                    {r.specific_interest || r.interest_type || 'Aula'} · {day(r.requested_date)}
                    {r.group_size ? ` · ${r.group_size} ${r.group_size === 1 ? 'pessoa' : 'pessoas'}` : ''} · {ago(r.created_at)}
                  </span>
                </div>
                {link && <a href={link} target="_blank" rel="noopener noreferrer" className="ws-wa">WhatsApp</a>}
              </li>
            );
          })}
        </ul>
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        .ws { background: #2a1a12; color: #faf5ec; border-radius: 18px; padding: 1.1rem 1.2rem 1rem; margin-bottom: 1.25rem; box-shadow: 0 6px 20px rgba(42,26,18,0.18); }
        .ws-head { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
        .ws-title { margin: 0; font-size: 1.3rem; color: #faf5ec; }
        .ws-all { color: #e8c877; font-weight: 700; text-decoration: none; white-space: nowrap; }
        .ws-sub { margin: .35rem 0 .8rem; font-size: 1.02rem; color: #eadfcb; }
        .ws-big { font-size: 1.8rem; color: #e8c877; margin-right: .2rem; }
        .ws-empty { margin: 0; color: #cdbfa8; }
        .ws-list { list-style: none; margin: 0; padding: 0; display: grid; gap: .5rem; }
        .ws-card { display: flex; justify-content: space-between; align-items: center; gap: .8rem; background: rgba(250,245,236,0.08); border-radius: 12px; padding: .65rem .8rem; }
        .ws-card strong { display: block; font-size: 1.02rem; }
        .ws-meta { display: block; font-size: .9rem; color: #d9ccb4; }
        .ws-wa { background: #1f7a4d; color: #fff; text-decoration: none; font-weight: 700; padding: .5rem .85rem; border-radius: 999px; white-space: nowrap; }
      ` }} />
    </section>
  );
}
