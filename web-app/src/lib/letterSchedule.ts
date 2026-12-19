import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { titleFrom, type LetterSubmission } from '@/lib/letter';
import { translateLetter } from '@/lib/letterTranslate';
import { LETTER_LANGS, letterSourceLang, parseTranslations, type LetterText } from '@/lib/email/letterVersions';
import type { CampaignValues } from '@/lib/email/campaigns';

/**
 * Dolly's letter goes out by itself (Andrew, 2026-12-15: "she sends you stuff and it goes out sunday got it?").
 *
 * The moment she sends it from /carta/escrever, `scheduleLetter()` puts the Sunday letter in `email_schedule` for
 * that Sunday at 9 am Brasília, to the whole list, each person in their language. No click from anyone.
 * Translations are filled in right after (and retried by the cron until they work); if they never work, the letter
 * still goes out on time and Dutch/German/Spanish readers get the English version.
 * If she sends again for the same Sunday, the newer letter replaces the older one.
 * The team can still change or cancel it in Admin › E-mails › Agendamento.
 */

export const AUTO_TAG = '(automática)';

/** Sunday 9:00 in Brasília (UTC-3, no daylight saving) = 12:00 UTC. Too late already: in 10 minutes. */
export function letterRunAt(sunday: string, now = Date.now()): string {
  const at = Date.parse(`${sunday}T12:00:00.000Z`);
  return new Date(at > now + 5 * 60_000 ? at : now + 10 * 60_000).toISOString();
}

/** What Admin › E-mails would fill in for this letter (same as opening it with ?carta=<id>). */
export function letterFieldValues(s: LetterSubmission): CampaignValues {
  return {
    lang: s.lang === 'pt' ? 'pt' : 'en',
    title: s.title || titleFrom(s.story || ''),
    story: s.story || '',
    tip: s.tip || '',
    photos: (s.photos || []).join('\n'),
  };
}

const hasTranslations = (v: CampaignValues) => Object.keys(parseTranslations(v.translations)).length > 0;

/** Translates the letter into the other list languages and fixes typos in her own. Never throws. */
export async function withTranslations(v: CampaignValues, req?: Request): Promise<{ values: CampaignValues; errors: string[] }> {
  try {
    const from = letterSourceLang(v);
    const source: LetterText = { title: v.title, story: v.story, tipTitle: v.tipTitle, tip: v.tip, ctaLabel: v.ctaLabel, pitch: v.pitch, ps: v.ps };
    const { translations, errors } = await translateLetter(source, from, [...LETTER_LANGS], req);
    const fixed = translations[from];
    delete translations[from];
    const next: CampaignValues = { ...v };
    if (fixed) for (const [k, t] of Object.entries(fixed)) if (t && (v[k] || '').trim()) next[k] = t;
    if (Object.keys(translations).length) next.translations = JSON.stringify(translations);
    return { values: next, errors };
  } catch (e) {
    return { values: v, errors: [e instanceof Error ? e.message : String(e)] };
  }
}

/** Puts the letter in the queue for its Sunday, replacing an earlier automatic one for the same Sunday. */
export async function scheduleLetter(db: SupabaseClient, s: LetterSubmission): Promise<{ id: string; runAt: string }> {
  const runAt = letterRunAt(s.sunday);
  // Her earlier letter for this same Sunday, not sent yet: the new one replaces it.
  await db.from('email_schedule').update({ status: 'canceled', last_error: 'Substituída pela carta mais nova da Dolly.' })
    .eq('campaign_id', 'carta-domingo').eq('status', 'pending').like('label', `%${AUTO_TAG}%`)
    .gte('run_at', `${s.sunday}T00:00:00.000Z`).lte('run_at', `${s.sunday}T23:59:59.999Z`);

  const values = letterFieldValues(s);
  const { data, error } = await db.from('email_schedule').insert([{
    campaign_id: 'carta-domingo',
    field_values: values,
    run_at: runAt,
    label: `Carta da Dolly: ${values.title} ${AUTO_TAG}`.slice(0, 200),
  }]).select('id').single();
  if (error || !data) throw new Error(`Não deu para agendar a carta: ${error?.message || 'sem resposta'}`);
  return { id: (data as { id: string }).id, runAt };
}

/** Adds translations to one queued letter. Records the problem on the row when they fail. */
export async function translateScheduled(db: SupabaseClient, id: string, values: CampaignValues, req?: Request) {
  const { values: next, errors } = await withTranslations(values, req);
  const ok = hasTranslations(next);
  await db.from('email_schedule').update({
    field_values: next,
    last_error: ok ? (errors.length ? `Tradução parcial: ${errors.join(' · ')}`.slice(0, 500) : null)
      : `Sem tradução ainda (a cron tenta de novo): ${errors.join(' · ')}`.slice(0, 500),
    last_run_at: new Date().toISOString(),
  }).eq('id', id).eq('status', 'pending');
  return { ok, errors };
}

/**
 * Cron: queued letters still without translations get another try, at most once an hour, until they go out.
 * Returns one line per letter it tried.
 */
export async function retryLetterTranslations(db: SupabaseClient, deadline: number, req?: Request): Promise<string[]> {
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { data } = await db.from('email_schedule')
    .select('id, label, field_values, last_run_at')
    .eq('campaign_id', 'carta-domingo').eq('status', 'pending')
    .lte('run_at', new Date(Date.now() + 7 * 86400_000).toISOString())
    .order('run_at', { ascending: true }).limit(3);
  const out: string[] = [];
  for (const row of (data || []) as { id: string; label: string | null; field_values: CampaignValues | null; last_run_at: string | null }[]) {
    const v = row.field_values || {};
    if (hasTranslations(v) || !(v.story || '').trim()) continue;
    if (row.last_run_at && row.last_run_at > hourAgo) continue;
    if (Date.now() > deadline - 30_000) break;
    const r = await translateScheduled(db, row.id, v, req);
    out.push(`${row.label || 'carta'}: ${r.ok ? 'traduzida' : `ainda sem tradução (${r.errors[0] || 'erro'})`}`);
  }
  return out;
}

/**
 * Saturday from noon in Brasília: is anything queued (or already sent) for tomorrow's letter? `sunday` when nothing
 * is, so the cron can warn the team; null otherwise (or on any other day).
 */
export async function missingSundayLetter(db: SupabaseClient, now = new Date()): Promise<string | null> {
  const br = new Date(now.getTime() - 3 * 3600_000);
  if (br.getUTCDay() !== 6 || br.getUTCHours() < 12) return null;
  const sat = br.toISOString().slice(0, 10);
  const sun = new Date(br.getTime() + 86400_000).toISOString().slice(0, 10);
  const { data, error } = await db.from('email_schedule').select('id')
    .eq('campaign_id', 'carta-domingo').in('status', ['pending', 'sending', 'done'])
    .gte('run_at', `${sat}T03:00:00.000Z`).lt('run_at', `${sun}T23:59:59.999Z`).limit(1);
  if (error) return null;
  return data && data.length ? null : sun;
}
