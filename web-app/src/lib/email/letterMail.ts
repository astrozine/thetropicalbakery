/**
 * The e-mails around Dolly's weekly letter (lib/letter.ts):
 * - `letterPhotos()`: her photos as full-width images, used by the Sunday letter itself and by the preview below.
 * - `letterReceivedEmail()`: to the team (ALERT_EMAILS) the moment she sends it: what she wrote, her photos, and when
 *   it goes out by itself (it is already queued for Sunday 9 am).
 * - `letterMissingEmail()`: Saturday noon, when nothing is queued for tomorrow.
 *
 * Pure string building, so Admin › Todos os e-mails can preview it.
 */

import { SITE_URL, esc, kicker, paragraphs, type BuiltEmail } from './layout';
import { prettySunday, titleFrom, type LetterSubmission } from '@/lib/letter';

/** Photo URLs, one per line (or comma separated) → full-width images. Only http(s) links are kept. */
export const photoList = (raw: string | string[] | null | undefined): string[] =>
  (Array.isArray(raw) ? raw : String(raw || '').split(/[\n,]/))
    .map(s => s.trim())
    .filter(s => /^https:\/\/[^\s"'<>]+$/.test(s))
    .slice(0, 6);

export const letterPhotos = (raw: string | string[] | null | undefined, alt = 'Dolly') =>
  photoList(raw)
    .map(u => `<img src="${esc(u)}" alt="${esc(alt)}" width="520" style="display:block;width:100%;max-width:520px;height:auto;border-radius:14px;margin:0 0 14px;">`)
    .join('');

const inlinePhoto = (u: string, alt: string) =>
  `<img src="${esc(u)}" alt="${esc(alt)}" width="508" style="display:block;width:100%;max-width:508px;height:auto;border-radius:14px;margin:6px 0 22px;">`;

/** Split text into `n` runs of whole sentences of about the same length (for a letter written as one long paragraph). */
function sentenceRuns(text: string, n: number): string[] {
  const sentences = text.split(/(?<=[.!?…])\s+/).filter(Boolean);
  if (sentences.length <= n) return sentences;
  const target = text.length / n;
  const runs: string[] = [];
  let cur = '';
  for (const s of sentences) {
    cur = cur ? `${cur} ${s}` : s;
    if (cur.length >= target && runs.length < n - 1) { runs.push(cur); cur = ''; }
  }
  if (cur) runs.push(cur);
  return runs;
}

/**
 * Dolly's letter body (Andrew, 2026-11-27: "one hero and the rest scattered to break up the design"): the first photo
 * goes on top as the e-mail's hero (see `letterHero`), the others sit between the paragraphs, spread evenly. A letter
 * written as one long paragraph is cut into runs of whole sentences so the photos still have somewhere to go.
 */
export function letterStory(story: string, rawPhotos: string | string[] | null | undefined, alt = 'Dolly'): string {
  const rest = photoList(rawPhotos).slice(1);
  let paras = (story || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  if (rest.length && paras.length < rest.length + 1) {
    paras = paras.flatMap(p => sentenceRuns(p, Math.max(1, Math.ceil((rest.length + 1) * p.length / Math.max(1, story.length)))));
  }
  if (!rest.length) return paragraphs(paras.join('\n\n'));
  // Photo i goes after paragraph round((i + 1) * len / (rest + 1)); leftovers (a very short story) close the story.
  const after = new Map<number, string[]>();
  rest.forEach((u, i) => {
    const at = Math.min(paras.length, Math.max(1, Math.round(((i + 1) * paras.length) / (rest.length + 1))));
    after.set(at, [...(after.get(at) || []), u]);
  });
  return paras
    .map((p, i) => paragraphs(p) + (after.get(i + 1) || []).map(u => inlinePhoto(u, alt)).join(''))
    .join('') + (paras.length ? '' : rest.map(u => inlinePhoto(u, alt)).join(''));
}

/** The first photo, as the e-mail's top image. */
export const letterHero = (rawPhotos: string | string[] | null | undefined, alt = 'Dolly') => {
  const first = photoList(rawPhotos)[0];
  return first ? { src: first, alt } : undefined;
};

export const adminLetterLink = (id: string) => `${SITE_URL}/admin/emails?campaign=carta-domingo&carta=${encodeURIComponent(id)}`;

/** Admin › E-mails, scrolled to the send queue, where the letter can be changed or cancelled. */
export const adminQueueLink = () => `${SITE_URL}/admin/emails?campaign=carta-domingo#agenda`;

const whenBR = (iso: string) => new Date(iso).toLocaleString('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo',
});

/**
 * To the team the moment Dolly sends her letter. `runAt` = when it is queued to go out by itself (lib/letterSchedule.ts);
 * null if queueing failed, and then the e-mail asks for one click instead.
 */
export function letterReceivedEmail(s: LetterSubmission, runAt: string | null = null): BuiltEmail {
  const title = s.title || titleFrom(s.story);
  const others = `${s.lang === 'pt' ? 'English' : 'Portuguese'}, Dutch, German and Spanish`;
  return {
    messageKey: `carta-recebida:${s.id}`,
    subject: runAt ? `Dolly's letter goes out ${whenBR(runAt)}: ${title}` : `Dolly sent this week's letter (not scheduled yet): ${title}`,
    layout: {
      preheader: runAt ? `Scheduled by itself. Nothing for you to do.` : `It could not be scheduled by itself. One click needed.`,
      heading: runAt ? 'Dolly’s letter is scheduled' : 'Dolly sent this week’s letter',
      lang: 'en',
      heroPhoto: letterHero(s.photos),
      body:
        (runAt
          ? paragraphs(`It goes out by itself on ${whenBR(runAt)} (Brasília time) to everyone on the list, each in their own language. It is being translated into ${others} now. Nothing for you to do.`)
          : paragraphs(`It could not be put in the queue by itself. Press the button, check it and press Agendar for ${prettySunday(s.sunday)} at 9 am. It goes to everyone on the list, each in their own language (${others}).`)) +
        kicker(title) +
        letterStory(s.story, s.photos) +
        (s.tip ? kicker('Her tip') + paragraphs(s.tip) : ''),
      cta: runAt
        ? { label: 'See it in the send queue', href: adminQueueLink() }
        : { label: 'Open it ready to send', href: adminLetterLink(s.id) },
      note: runAt
        ? 'To change a word or stop it, open Admin › E-mails › Agendamento and cancel it before Sunday 9 am. If Dolly sends a new version, it replaces this one.'
        : 'Nothing is sent until you press Enviar (or schedule it) in Admin › E-mails.',
    },
  };
}

/** Saturday noon, nothing queued for tomorrow: to the team (Dolly included), with her link to write it now. */
export function letterMissingEmail(sunday: string, writeLink: string): BuiltEmail {
  return {
    messageKey: `carta-falta:${sunday}`,
    subject: `No Sunday letter yet for tomorrow (${prettySunday(sunday)})`,
    layout: {
      preheader: 'Dolly, a few photos and a few lines today and it goes out tomorrow at 9 am by itself.',
      heading: 'No Sunday letter yet',
      lang: 'en',
      body:
        paragraphs(`Nothing is in the queue for ${prettySunday(sunday)} at 9 am.`) +
        paragraphs('Dolly: tap the button, add a few photos and a few lines about your week, and press Send. It goes out tomorrow at 9 am by itself, translated for everyone. If it comes after 9 am, it goes out ten minutes after you send it.'),
      cta: { label: 'Write the letter now', href: writeLink },
      note: 'You get this only when nothing is scheduled by Saturday noon.',
    },
  };
}
