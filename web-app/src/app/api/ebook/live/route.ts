import { NextRequest, NextResponse } from 'next/server';
import { alertAfterResponse } from '@/lib/email/alerts';
import { OrderError } from '@/lib/payments/order';
import { createLiveClassOrder, ebookCheckoutUrl, thanksUrl, unavailableMethod } from '@/lib/payments/ebook';
import { siteUrl } from '@/lib/payments/server';
import { isEbookLang } from '@/lib/ebookCopy';

export const dynamic = 'force-dynamic';

/**
 * The one-time offer on a sale buyer's thank-you page. Body: { ref, k, lang }. Buys the live class with Dolly with
 * the details of that book order (its key proves it is theirs) and answers with the card page to send them to.
 */
export async function POST(req: NextRequest) {
  let body: { ref?: string; k?: string; lang?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid order.' }, { status: 400 }); }
  const lang = body.lang === 'nl' ? 'nl' : isEbookLang(body.lang) ? body.lang : 'en';
  const off = unavailableMethod(lang === 'nl' ? 'stripe-eur' : 'stripe');
  if (off) return NextResponse.json({ error: off }, { status: 503 });
  try {
    const order = await createLiveClassOrder(String(body.ref || ''), String(body.k || ''), lang);
    alertAfterResponse();
    const url = await ebookCheckoutUrl(order, order.email, thanksUrl(siteUrl(), order.reference, order.lang));
    return NextResponse.json({ ok: true, url });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('POST /api/ebook/live:', e);
    return NextResponse.json({ error: 'The payment page did not open. Please try again.' }, { status: 500 });
  }
}
