import 'server-only';
import { LETTER_LANG_NAMES, TRANSLATED_FIELDS, type LetterLang, type LetterText } from '@/lib/email/letterVersions';

/**
 * Translates Dolly's Sunday letter into the other list languages (Andrew, 2026-12-04), through Vercel AI Gateway with
 * the first model the gateway's free tier allows (see MODELS). Never paid credit.
 *
 * Auth, in order: AI_GATEWAY_API_KEY (if someone sets one), else the project's own OIDC token, which Vercel puts on
 * every request to a function (header x-vercel-oidc-token) and in VERCEL_OIDC_TOKEN locally after `vercel env pull`.
 */

const GATEWAY = 'https://ai-gateway.vercel.sh/v1/chat/completions';
/**
 * Tried in order. The team is on the gateway's FREE tier (Andrew, 2026-12-15: no paid credit, ever, without asking).
 * The free tier refuses some models ("Free tier users do not have access to this model"); a refusal (401/402/403/404)
 * moves on to the next one, so the letter is translated by the first model the free tier allows.
 * Never buy credit to make this work: CLAUDE.md money rules.
 */
const MODELS = [
  ...(process.env.LETTER_TRANSLATE_MODEL ? [process.env.LETTER_TRANSLATE_MODEL] : []),
  'anthropic/claude-sonnet-5',
  'google/gemini-2.5-flash',
  'deepseek/deepseek-v4-flash',
  'alibaba/qwen3.5-flash',
];

/** The model that answered last, so the other languages of the same letter start with it. */
let workingModel: string | null = null;

const STYLE: Record<LetterLang, string> = {
  en: 'Natural, warm English. Keep Dolly’s own spelling choices (British or American) where she made them.',
  pt: 'Brazilian Portuguese, warm and relaxed, "você". Our readers live in Brazil, many around Ubatuba and São Paulo.',
  nl: 'Dutch as a Flemish woman writes it to friends: warm, simple, "je/jij", Flemish-friendly words (Dolly is from Flanders, so it must read like her own voice, never like a translation). Keep Belgian words such as "speculoos" (not "speculaas"). Sinterklaas stays Sinterklaas.',
  de: 'German, warm and personal, "du". Easy, short sentences.',
  es: 'Neutral, warm Spanish, "tú", understood in Spain and Latin America.',
};

const SYSTEM = `You translate a short weekly letter from Dolly (Elisabeth Van Dam), a Belgian vegan pastry chef who lives with her family at Itamambuca beach in Brazil, to the readers of her bakery's e-mail list.

Rules:
- Keep her voice: casual, personal, a bit dreamy, like a message to a friend. Never make it sound like marketing, and never add or remove ideas.
- Fix her typos silently (she types fast on her phone), but keep her words and her rhythm.
- Keep paragraph breaks exactly where they are (blank lines between paragraphs). Keep single line breaks too.
- Keep names of dishes, places and ingredients that have no good equivalent (cupuaçu, pé-de-moleque, speculoos, bliss balls are fine as they are; translate the rest naturally).
- Never write "gluten-free", "sugar-free" or their equivalents in any language, even if the source does; use "wheat-free" (sem trigo / tarwevrij / weizenfrei / sin trigo) or leave the claim out.
- Plain text only: no Markdown, no quotes around the answer.

Answer with one JSON object only, with exactly the keys you were given (title, story, tipTitle, tip, ctaLabel, pitch, ps), each a string. Leave a key as "" when its source is empty.`;

function authToken(req?: Request): string {
  return process.env.AI_GATEWAY_API_KEY || req?.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN || '';
}

export class TranslateError extends Error {}

async function translateOne(source: LetterText, from: LetterLang, to: LetterLang, token: string): Promise<LetterText> {
  const input: Record<string, string> = {};
  for (const f of TRANSLATED_FIELDS) input[f] = source[f] || '';
  const fromName = LETTER_LANG_NAMES[from];
  const user = from === to
    ? `This letter is in ${fromName}. Do not translate it: only fix typos and obvious slips, nothing else. ${STYLE[to]}\n\n${JSON.stringify(input, null, 2)}`
    : `Translate this letter from ${fromName} into ${LETTER_LANG_NAMES[to]}. ${STYLE[to]}\n\n${JSON.stringify(input, null, 2)}`;

  const order = workingModel ? [workingModel, ...MODELS.filter(m => m !== workingModel)] : MODELS;
  let text = '';
  const refusals: string[] = [];
  for (const model of order) {
    const res = await fetch(GATEWAY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        model,
        max_tokens: 6000,
        temperature: 0.3,
        messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }],
      }),
    });
    if ([401, 402, 403, 404].includes(res.status)) {
      refusals.push(`${model}: ${res.status} ${(await res.text()).slice(0, 120)}`);
      continue;
    }
    if (!res.ok) throw new TranslateError(`Tradução (${to}) falhou: ${res.status} ${(await res.text()).slice(0, 200)}`);
    const json = await res.json();
    text = json?.choices?.[0]?.message?.content || '';
    workingModel = model;
    break;
  }
  if (refusals.length === order.length) {
    throw new TranslateError(`Tradução (${to}): nenhum modelo grátis aceitou. ${refusals.join(' · ')}`.slice(0, 600));
  }
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new TranslateError(`Tradução (${to}) veio sem texto.`);
  const parsed = JSON.parse(m[0]) as Record<string, unknown>;
  const out: LetterText = {};
  for (const f of TRANSLATED_FIELDS) {
    const s = parsed[f];
    out[f] = typeof s === 'string' && input[f] ? s.trim() : '';
  }
  if (!out.story) throw new TranslateError(`Tradução (${to}) veio vazia.`);
  return out;
}

/**
 * The letter in every language in `targets` (the source language, if listed, comes back with only its typos fixed).
 * Languages that fail are left out and reported in `errors`, so one hiccup never blocks the rest.
 */
export async function translateLetter(
  source: LetterText, from: LetterLang, targets: LetterLang[], req?: Request,
): Promise<{ translations: Partial<Record<LetterLang, LetterText>>; errors: string[] }> {
  const token = authToken(req);
  if (!token) return { translations: {}, errors: ['Sem acesso ao tradutor (AI Gateway) neste servidor.'] };
  const results = await Promise.allSettled(targets.map(to => translateOne(source, from, to, token)));
  const translations: Partial<Record<LetterLang, LetterText>> = {};
  const errors: string[] = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') translations[targets[i]] = r.value;
    else errors.push(r.reason instanceof Error ? r.reason.message : String(r.reason));
  });
  return { translations, errors };
}
