import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { translateLetter } from '@/lib/letterTranslate';
import { LETTER_LANGS, isLetterLang, type LetterText } from '@/lib/email/letterVersions';

/**
 * Admin › E-mails, Sunday letter: "Traduzir". Body: { lang, title, story, tipTitle, tip, ctaLabel, pitch, ps }.
 * Answers { fixed, translations, errors }: `fixed` is the letter in its own language with only typos fixed,
 * `translations` every other list language. Admins only. Sends nothing.
 */

export const maxDuration = 60;

export async function POST(req: Request) {
  const auth = req.headers.get('authorization');
  if (!auth) return NextResponse.json({ error: 'Apenas administradores.' }, { status: 403 });
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: isAdmin } = await db.rpc('is_admin');
  if (!isAdmin) return NextResponse.json({ error: 'Apenas administradores.' }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as Record<string, string>;
  const from = isLetterLang(body.lang) ? body.lang : 'en';
  const source: LetterText = {
    title: String(body.title || '').slice(0, 200),
    story: String(body.story || '').slice(0, 6000),
    tipTitle: String(body.tipTitle || '').slice(0, 200),
    tip: String(body.tip || '').slice(0, 4000),
    ctaLabel: String(body.ctaLabel || '').slice(0, 120),
    pitch: String(body.pitch || '').slice(0, 3000),
    ps: String(body.ps || '').slice(0, 1500),
  };
  if (!source.story?.trim()) return NextResponse.json({ error: 'Escreva a história primeiro.' }, { status: 400 });

  const { translations, errors } = await translateLetter(source, from, [...LETTER_LANGS], req);
  const fixed = translations[from];
  delete translations[from];
  return NextResponse.json({ fixed: fixed ?? null, translations, errors });
}
