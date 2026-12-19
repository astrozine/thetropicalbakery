/**
 * Dolly's Sunday letter in every language on the list (Andrew, 2026-12-04: "can't we send this also to the other
 * languages translated?").
 *
 * Dolly writes once, in English or Portuguese. The admin page asks /api/carta/translate for the other four languages
 * and keeps them in one hidden field of the letter, `translations` (JSON). One send then reaches everyone, each person
 * in the language they signed up in:
 *
 *   contact locale  pt (or empty) → pt   ·   es → es   ·   nl → nl   ·   de → de   ·   anything else → en
 *
 * Someone whose language has no version gets the English one; a Portuguese reader gets nothing if there is no
 * Portuguese version (as before: an English-only letter never went to the Portuguese list).
 *
 * Pure (no server imports), so the admin preview shows exactly what each group gets.
 */

import type { CampaignValues } from './campaigns';

export const LETTER_LANGS = ['pt', 'en', 'nl', 'de', 'es'] as const;
export type LetterLang = (typeof LETTER_LANGS)[number];

export const LETTER_LANG_NAMES: Record<LetterLang, string> = {
  pt: 'Portuguese', en: 'English', nl: 'Dutch', de: 'German', es: 'Spanish',
};
export const LETTER_LANG_FLAGS: Record<LetterLang, string> = { pt: '🇧🇷', en: '🇬🇧', nl: '🇧🇪', de: '🇩🇪', es: '🇪🇸' };

/** The words that get translated. Photos, button page and everything else are shared. */
export const TRANSLATED_FIELDS = ['title', 'story', 'tipTitle', 'tip', 'ctaLabel', 'pitch', 'ps'] as const;
export type LetterText = Partial<Record<(typeof TRANSLATED_FIELDS)[number], string>>;

export const isLetterLang = (l: unknown): l is LetterLang => LETTER_LANGS.includes(l as LetterLang);

/** Which version of the letter a contact reads. */
export function letterBucket(locale: string | null | undefined): LetterLang {
  const l = String(locale || 'pt').slice(0, 2).toLowerCase();
  return l === 'pt' || l === 'es' || l === 'nl' || l === 'de' ? l : 'en';
}

/** The language the letter was written in. */
export const letterSourceLang = (v: CampaignValues): LetterLang => (isLetterLang(v.lang) ? v.lang : 'en');

/** The stored translations, ignoring anything malformed. */
export function parseTranslations(raw: string | undefined): Partial<Record<LetterLang, LetterText>> {
  if (!raw || !raw.trim()) return {};
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    const out: Partial<Record<LetterLang, LetterText>> = {};
    for (const [lang, t] of Object.entries(obj || {})) {
      if (!isLetterLang(lang) || !t || typeof t !== 'object') continue;
      const text: LetterText = {};
      for (const f of TRANSLATED_FIELDS) {
        const s = (t as Record<string, unknown>)[f];
        if (typeof s === 'string' && s.trim()) text[f] = s;
      }
      if (text.story?.trim()) out[lang] = text;
    }
    return out;
  } catch {
    return {};
  }
}

/** The free-recipes page in each language: the letter's usual button. */
const FREE_RECIPES: Record<LetterLang, string> = {
  pt: '/receitas', en: '/free-recipes', nl: '/free-recipes/nl', de: '/free-recipes/de', es: '/free-recipes/es',
};
const isFreeRecipes = (path: string) => /^\/(receitas|free-recipes)(\/(pt|en|nl|de|es))?\/?$/.test((path || '').trim());

/** Every version of this letter, keyed by language: the original plus each translation. */
export function letterVersions(v: CampaignValues): Partial<Record<LetterLang, CampaignValues>> {
  const source = letterSourceLang(v);
  const out: Partial<Record<LetterLang, CampaignValues>> = { [source]: { ...v, lang: source } };
  const tr = parseTranslations(v.translations);
  for (const lang of LETTER_LANGS) {
    if (lang === source || !tr[lang]) continue;
    const t = tr[lang]!;
    out[lang] = {
      ...v,
      lang,
      title: t.title || v.title,
      story: t.story || v.story,
      tip: (v.tip || '').trim() ? (t.tip || v.tip) : '',
      tipTitle: (v.tipTitle || '').trim() ? (t.tipTitle || v.tipTitle) : '',
      ctaLabel: (v.ctaLabel || '').trim() ? (t.ctaLabel || v.ctaLabel) : '',
      // Without its own translation, the pitch and P.S. are dropped (a lone English paragraph reads like a mistake);
      // the default P.S. in the reader's language takes over.
      pitch: (v.pitch || '').trim() ? (t.pitch || '') : '',
      ps: (v.ps || '').trim() ? (t.ps || '') : '',
      ctaPath: isFreeRecipes(v.ctaPath) ? FREE_RECIPES[lang] : v.ctaPath,
    };
  }
  return out;
}

/** The version a contact gets, or undefined when there is none for them. */
export function versionFor(versions: Partial<Record<LetterLang, CampaignValues>>, locale: string | null | undefined): CampaignValues | undefined {
  const b = letterBucket(locale);
  return versions[b] ?? (b === 'pt' ? undefined : versions.en);
}
