import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { supabaseAdmin } from '@/lib/payments/server';

/**
 * Resend webhook: "email.opened" and "email.clicked" (migration 58). Marks the e-mail's own email_sends row
 * (matched by Resend's id, stored as provider_id when we send) so Admin > Clientes shows who opened what, when.
 * Signed with Svix: RESEND_WEBHOOK_SECRET (whsec_...) from the webhook's page in Resend. Without the secret
 * every call is refused, so nobody can fake opens.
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

export async function POST(req: NextRequest) {
  const body = await req.text();
  if (!verified(req, body)) return NextResponse.json({ error: 'bad signature' }, { status: 401 });

  let event: { type?: string; created_at?: string; data?: { email_id?: string } };
  try { event = JSON.parse(body); } catch { return NextResponse.json({ ok: true }); }
  const emailId = event.data?.email_id;
  if (!emailId || (event.type !== 'email.opened' && event.type !== 'email.clicked')) return NextResponse.json({ ok: true });

  const at = event.created_at && !Number.isNaN(Date.parse(event.created_at)) ? new Date(event.created_at).toISOString() : new Date().toISOString();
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
