import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SITE_URL, button, copyBox, esc, kicker, orderTable, paragraphs, bulletList, type BuiltEmail, type LayoutOptions } from './layout';
import { deliver } from './send';
import { formatBRL } from '@/lib/deliveryZones';
import { EBOOK, offerForBRL, usdForBRL } from '@/lib/ebook';
import { PERK_COPY } from '@/lib/bookPerk';
import { EBOOK_COPY, LANG_LABEL, fill, type EbookLang } from '@/lib/ebookCopy';
import { BONUS_CALL_COPY, claimPath } from '@/lib/bonusCall';
import { bonusCallOn } from '@/lib/payments/bonusCall';

/**
 * The e-book's two e-mails, in the language the buyer read the page in (the book comes in English, Português,
 * Español and Nederlands; the e-mail names the edition they bought): "we got your order" (with the Pix code and the personal download
 * link, which unlocks itself once the payment is confirmed) and "your book is ready". Words in ebookCopy.ts.
 * Transactional (topic `pedido`), one per order each, like the box receipts in ./receipts.ts.
 */

export interface EbookReceipt {
  reference: string;
  customerName: string;
  customerEmail: string | null;
  total: number;
  method: string;
  pixPayload?: string | null;
  /** The download key for this order (lib/payments/ebook.ts). */
  key: string;
  lang?: EbookLang;
  /** Which language of the book they bought. */
  book?: EbookLang;
  /** What Stripe charges, as a person reads it (US$ 9, € 9). */
  charged?: string;
}

/** What they were actually charged: dollars for Stripe, reais for everything else. */
const money = (o: EbookReceipt) => (o.method === 'stripe' ? o.charged ?? `US$ ${usdForBRL(o.total)}` : formatBRL(o.total));

const hello = (template: string, name: string) => {
  const first = (name || '').trim().split(' ')[0];
  // The copy's own "Hi {name}," wording, in the frame's font (was Georgia, which no other e-mail uses).
  return first
    ? `<p style="color:#2a1a12;font-family:'Outfit',Helvetica,Arial,sans-serif;font-size:17px;font-weight:bold;margin:0 0 12px;">${esc(fill(template, { name: first }))}</p>`
    : '';
};

/**
 * Dressed like /sweet-escape, the page they bought on: the book on its jungle background (a capture of that page's
 * header, public/email/hero-ebook-<lang>.jpg) and the book's orange (sweetEscape.css), the same look as the
 * free-recipes e-mails (funnelMail.ts). The frame speaks the buyer's language.
 */
const bookLook = (o: EbookReceipt): Pick<LayoutOptions, 'look' | 'lang'> => ({
  lang: o.lang ?? 'en',
  look: { hero: `hero-ebook-${o.lang ?? 'en'}.jpg`, heroAlt: 'Sweet Escape', heroHeight: 431, kicker: 'Sweet Escape', accent: '#d93d00' },
});

const link = (o: EbookReceipt) => `${SITE_URL}${EBOOK.thanksPath}?ref=${o.reference}&k=${o.key}&lang=${o.lang ?? 'en'}`;

async function send(db: SupabaseClient, o: EbookReceipt, { messageKey, subject, layout }: BuiltEmail) {
  const email = (o.customerEmail || '').trim().toLowerCase();
  if (!email.includes('@')) return;
  try {
    await deliver(db, { email, token: '', messageKey, subject, topic: 'pedido', template: messageKey.split(':')[0], transactional: true, layout });
  } catch (err) {
    console.error('e-book receipt failed for', o.reference, err);
  }
}

export async function sendEbookOrderReceived(db: SupabaseClient, o: EbookReceipt) {
  await send(db, o, ebookReceivedEmail(o));
}

export function ebookReceivedEmail(o: EbookReceipt): BuiltEmail {
  const m = EBOOK_COPY[o.lang ?? 'en'].mail;
  const v = { price: money(o), ref: o.reference };
  const isPix = o.method === 'pix';
  const body =
    hello(m.hi, o.customerName) +
    paragraphs(fill(isPix ? m.receivedPix : m.receivedCard, v)) +
    kicker(m.yourOrder) +
    orderTable([{ label: `${EBOOK.lineName} · ${LANG_LABEL[o.book ?? 'en']}`, amount: money(o) }, { label: 'Total', amount: money(o), strong: true }]) +
    (isPix && o.pixPayload ? copyBox('Pix copia e cola', o.pixPayload) : '');

  return { messageKey: `ebook-received:${o.reference}`, subject: fill(m.receivedSubject, v), layout: {
    preheader: fill(isPix ? m.receivedPreheaderPix : m.receivedPreheaderCard, v),
    heading: m.receivedHeading,
    body,
    cta: { label: m.myPage, href: link(o) },
    note: fill(m.receivedNote, v),
    ...bookLook(o),
  } };
}

/** The free call with Dolly (lib/bonusCall.ts): her photo, two lines and a button to the claim page. */
const callBlock = (o: EbookReceipt) => {
  const lang = o.lang ?? 'en';
  const c = BONUS_CALL_COPY[lang];
  return (
    kicker(c.paidTitle) +
    `<img src="${SITE_URL}/dolly/dolly-portrait.jpg" alt="Dolly" width="520" style="display:block;width:100%;max-width:520px;height:auto;border-radius:14px;margin:0 0 16px;">` +
    paragraphs(c.paidText) +
    button(c.paidCta, `${SITE_URL}${claimPath(lang, o.reference, o.key)}`, '#d93d00', '#ffffff')
  );
};

export async function sendEbookPaid(db: SupabaseClient, o: EbookReceipt) {
  // Sale buyers (US$ 3) were offered the paid live class instead; the free call would undercut it.
  await send(db, o, ebookPaidEmail(o, offerForBRL(o.total) !== 'sale' && await bonusCallOn(db)));
}

/** `call`: whether the free call with Dolly is on (Admin › Ligação grátis above 0). */
export function ebookPaidEmail(o: EbookReceipt, call: boolean): BuiltEmail {
  const m = EBOOK_COPY[o.lang ?? 'en'].mail;
  const v = { price: money(o), ref: o.reference };
  const body =
    hello(m.hi, o.customerName) +
    paragraphs(m.paidText) +
    kicker(m.edition) +
    paragraphs(LANG_LABEL[o.book ?? 'en']) +
    (call ? callBlock(o) : '') +
    kicker(m.whereToStart) +
    bulletList(m.tips) +
    paragraphs(m.paidLink) +
    // The reader's gift (lib/bookPerk.ts): 15% off their first purchase of anything else.
    kicker(PERK_COPY[o.lang ?? 'en'].title) +
    paragraphs(PERK_COPY[o.lang ?? 'en'].text);

  return { messageKey: `ebook-paid:${o.reference}`, subject: m.paidSubject, layout: {
    preheader: m.paidPreheader,
    heading: m.paidHeading,
    body,
    cta: { label: m.paidCta, href: link(o) },
    note: fill(m.paidNote, v),
    ...bookLook(o),
  } };
}

/** The live class with Dolly (the one-time offer after the sale): what they bought and what happens next. English or Dutch. */
const LIVE_MAIL = {
  en: {
    subject: 'You’re booked: a live class with Dolly',
    preheader: 'Dolly will write to you within a day to pick a time.',
    heading: 'Your live class with Dolly',
    hi: 'Hi {name},',
    text: [
      'Thank you! You just booked a 45-minute live video class with Dolly. Pick any recipe from Sweet Escape and you cook it together, step by step, with your kids in the kitchen if you like.',
      'Dolly will write to you within one day (by e-mail, or WhatsApp if you gave us your number) to pick a day and time that suits you. Classes run in English, Dutch, Portuguese or German.',
      'Tip: choose your recipe beforehand so you have the ingredients ready.',
    ],
    note: 'You paid {price}. Order {ref}.',
  },
  nl: {
    subject: 'Geboekt: een live les met Dolly',
    preheader: 'Dolly schrijft je binnen een dag om een moment te kiezen.',
    heading: 'Je live les met Dolly',
    hi: 'Hoi {name},',
    text: [
      'Dank je wel! Je hebt net een live videoles van 45 minuten met Dolly geboekt. Kies een recept uit Sweet Escape en jullie maken het samen, stap voor stap, gerust met de kinderen erbij.',
      'Dolly schrijft je binnen één dag (per e-mail, of via WhatsApp als je je nummer gaf) om samen een dag en uur te kiezen. De les kan in het Nederlands, Engels, Portugees of Duits.',
      'Tip: kies je recept vooraf, dan liggen de ingrediënten klaar.',
    ],
    note: 'Je betaalde {price}. Bestelling {ref}.',
  },
} as const;

export async function sendLiveClassPaid(db: SupabaseClient, o: EbookReceipt) {
  const m = o.lang === 'nl' ? LIVE_MAIL.nl : LIVE_MAIL.en;
  const body = hello(m.hi, o.customerName) + paragraphs(m.text.join('\n\n'));
  await send(db, o, { messageKey: `live-class-paid:${o.reference}`, subject: m.subject, layout: {
    preheader: m.preheader,
    heading: m.heading,
    body,
    note: fill(m.note, { price: money(o), ref: o.reference }),
    ...bookLook({ ...o, lang: o.lang === 'nl' ? 'nl' : 'en' }),
  } });
}
