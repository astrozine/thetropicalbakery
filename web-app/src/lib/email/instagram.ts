/**
 * "Follow Dolly on Instagram": one quiet, glam line at the foot of the free-recipes follow-ups and the Sunday letter
 * (Andrew, 2026-11-29: grow Dolly's following on top of the e-mail list).
 */
export const IG_HANDLE = '@_thetropicalbakery_';
export const IG_URL = 'https://www.instagram.com/_thetropicalbakery_/';

type IgLang = 'pt' | 'en' | 'es' | 'nl' | 'de';
const WORDS: Record<IgLang, { lead: string; cta: string }> = {
  en: { lead: 'Between letters, I’m in the kitchen on Instagram.', cta: 'Follow Dolly' },
  pt: { lead: 'Entre uma carta e outra, estou na cozinha no Instagram.', cta: 'Seguir a Dolly' },
  es: { lead: 'Entre carta y carta, estoy en la cocina en Instagram.', cta: 'Seguir a Dolly' },
  nl: { lead: 'Tussen de brieven door sta ik in de keuken op Instagram.', cta: 'Volg Dolly' },
  de: { lead: 'Zwischen den Briefen bin ich auf Instagram in der Küche.', cta: 'Folge Dolly' },
};

export function igLine(lang: string | undefined): string {
  const w = WORDS[(lang as IgLang)] || WORDS.en;
  return `<p style="text-align:center;font-family:'Outfit',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#6e5c50;margin:24px 0 8px;padding-top:16px;border-top:1px solid #eadfcb;">`
    + `${w.lead}<br><a href="${IG_URL}" style="color:#a8843f;font-weight:700;letter-spacing:0.04em;text-decoration:none;">${w.cta} · ${IG_HANDLE} →</a></p>`;
}
