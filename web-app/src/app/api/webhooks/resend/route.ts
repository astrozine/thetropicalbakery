import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { supabaseAdmin } from '@/lib/payments/server';

/**
 * Resend webhook: "email.opened" and "email.clicked" (migration 58). Marks the e-mail's own email_sends row
 * (matched by Resend's id, stored as provider_id when we send) so Admin > Clientes shows who opened what, when.
 * Trust: with RESEND_WEBHOOK_SECRET (whsec_..., Svix signature) set, the signature is checked. Without it, the
 * site asks Resend itself (GET /emails/<id> with RESEND_API_KEY) whether that e-mail really was opened/clicked,
 * so nobody can fake opens either way.
 */
export const runtime = 'nodejs';

function verified(req: NextRequest, body: string): boolean {
  const secret = process.env.RESEND_WEBHOOK_SECRET || '';
  const id = req.headers.get('svix-id');
  const ts = req.headers.get('svix-timestamp');
  const sigs = req.headers.get('svix-signature');
  if (!secret || !id || !ts || !sigs) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 5 * 60) return false;   // replayed or stale
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const want = createHmac('sha256', key).update(`${id}.${ts}.${body}`).digest();
  return sigs.split(' ').some(part => {
    const got = Buffer.from(part.split(',')[1] || '', 'base64');
    return got.length === want.length && timingSafeEqual(got, want);
  });
}

/** Asks Resend whether this e-mail's latest event really is an open (or a click, which comes after one). */
async function resendConfirms(emailId: string, type: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch(`https://api.resend.com/emails/${encodeURIComponent(emailId)}`, { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
    if (!res.ok) { console.warn('resend webhook: Resend API said', res.status, '(a send-only key cannot read e-mails)'); return false; }
    const last = String(((await res.json()) as { last_event?: string }).last_event || '');
    return type === 'email.clicked' ? last === 'clicked' : last === 'opened' || last === 'clicked';
  } catch { return false; }
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signed = Boolean(process.env.RESEND_WEBHOOK_SECRET);
  if (signed && !verified(req, body)) {
    console.error('resend webhook: bad signature (does RESEND_WEBHOOK_SECRET match the one in Resend > Webhooks?)');
    return NextResponse.json({ error: 'bad signature' }, { status: 401 });
  }

  let event: { type?: string; created_at?: string; data?: { email_id?: string } };
  try { event = JSON.parse(body); } catch { return NextResponse.json({ ok: true }); }
  const emailId = event.data?.email_id;
  if (!emailId || !/^[\w-]{8,80}$/.test(emailId) || (event.type !== 'email.opened' && event.type !== 'email.clicked')) return NextResponse.json({ ok: true });

  // Not confirmed: skip it, but still answer 200. A non-2xx makes Resend retry and, after days of that,
  // switch the whole webhook off (it did on 2026-12-04: the send-only API key can't read e-mails back).
  if (!signed && !(await resendConfirms(emailId, event.type))) {
    console.warn('resend webhook: open/click not confirmed by Resend, skipped', emailId);
    return NextResponse.json({ ok: true, skipped: 'not confirmed' });
  }

  // An unsigned call's own clock is not trusted: then the moment we heard about it is the time.
  const at = signed && event.created_at && !Number.isNaN(Date.parse(event.created_at)) ? new Date(event.created_at).toISOString() : new Date().toISOString();
  const db = supabaseAdmin();
  const { data: rows } = await db.from('email_sends').select('id, opened_at, open_count, clicked_at').eq('provider_id', emailId).limit(5);
  for (const r of (rows || []) as { id: string; opened_at: string | null; open_count: number | null; clicked_at: string | null }[]) {
    // A click means they opened it too, even when the open pixel was blocked.
    const patch: Record<string, unknown> = {
      opened_at: r.opened_at && r.opened_at < at ? r.opened_at : at,
      last_opened_at: at,
    };
    if (event.type === 'email.opened') patch.open_count = (r.open_count || 0) + 1;
    if (event.type === 'email.clicked' && !r.clicked_at) patch.clicked_at = at;
    const { error } = await db.from('email_sends').update(patch).eq('id', r.id);
    if (error) console.error('resend webhook: update failed (run migration 58?):', error.message);
  }
  return NextResponse.json({ ok: true });
}
