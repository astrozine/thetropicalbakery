/**
 * Dolly's one-off e-mail to the free-recipe list about the Christmas sale (code SWEET3, lib/ebook.ts BOOK_SALE):
 * the whole Sweet Escape book for US$ 3 / € 3 until 21 Dec. Andrew approved the words on 2026-12-06.
 *
 * One send, each person in their language: Dutch contacts get the Dutch version (€ 3, /sweet-escape/nl/sale),
 * everyone else the English one (US$ 3, /sweet-escape/sale), Portuguese contacts included.
 */

import { SITE_URL, paragraphs } from './layout';
import type { Campaign, CampaignValues } from './campaigns';

type SaleLang = 'en' | 'nl';
const lang = (v: CampaignValues): SaleLang => (v.lang === 'nl' ? 'nl' : 'en');
const link = (path: string, l: SaleLang) =>
  `${SITE_URL}${path}?utm_source=email&utm_medium=lista&utm_campaign=ebook_sale_3&utm_content=dolly_mail_${l}`;

const WORDS: Record<SaleLang, { subject: string; heading: string; body: string[]; button: string; path: string; after: string[]; kicker: string; alt: string }> = {
  en: {
    subject: 'The whole book for US$3 (until Dec 21)',
    heading: 'The whole book for US$3',
    body: [
      'A little while ago you grabbed my two free recipes. I hope the bliss balls didn’t last long!',
      'For Christmas I’m letting the whole Sweet Escape e-book go for US$3 instead of US$9. That’s all 7 treats, one for every color, so every kid at the table gets a favorite.',
    ],
    button: 'Get the book for US$3',
    path: '/sweet-escape/sale',
    after: ['The price is good until Monday, Dec 21.', 'A big hug from Itamambuca,\nDolly'],
    kicker: 'Sweet Escape · from Dolly’s kitchen',
    alt: 'Sweet Escape, Dolly’s e-book of 7 treats',
  },
  nl: {
    subject: 'Het hele boek voor €3 (t/m 21 december)',
    heading: 'Het hele boek voor €3',
    body: [
      'Een tijdje geleden haalde je mijn twee gratis recepten op. Ik hoop dat de bliss balls snel op waren!',
      'Voor kerst kost het hele Sweet Escape e-book €3 in plaats van €9. Alle 7 traktaties, voor elke kleur één, zodat elk kind aan tafel een favoriet heeft.',
    ],
    button: 'Haal het boek voor €3',
    path: '/sweet-escape/nl/sale',
    after: ['De prijs geldt t/m maandag 21 december.', 'Een dikke knuffel uit Itamambuca,\nDolly'],
    kicker: 'Sweet Escape · uit Dolly’s keuken',
    alt: 'Sweet Escape, Dolly’s e-book met 7 traktaties',
  },
};

export const SALE_MAIL: Campaign = {
  id: 'livro-natal-sweet3',
  name: 'Livro por US$ 3 / € 3 (Natal, até 21/12)',
  emoji: '🎄',
  theme: 'novidades',
  topic: 'receitas',
  tags: ['receitas'],
  lang,
  // Dutch to Dutch contacts, English to everyone else (Portuguese contacts too).
  versions: v => ({ en: { ...v, lang: 'en' }, nl: { ...v, lang: 'nl' }, pt: { ...v, lang: 'en' } }),
  description: 'E-mail único da Dolly para quem baixou as receitas grátis: o livro inteiro por US$ 3 / € 3 até 21 de dezembro. Holandês para os holandeses, inglês para o resto.',
  reason: 'Você recebe este e-mail porque baixou as receitas grátis da Dolly.',
  reasonEn: 'You get this e-mail because you downloaded Dolly’s free recipes.',
  reasonIntl: { nl: 'Je krijgt deze e-mail omdat je de gratis recepten van Dolly hebt gedownload.' },
  fields: [],
  subject: v => WORDS[lang(v)].subject,
  messageKey: () => 'livro-natal-sweet3',
  build: v => {
    const w = WORDS[lang(v)];
    return {
      preheader: w.body[1].slice(0, 90),
      heading: w.heading,
      body: paragraphs(w.body.join('\n\n')),
      cta: { label: w.button, href: link(w.path, lang(v)) },
      afterCta: paragraphs(w.after.join('\n\n')),
      look: { hero: `se-hero-${lang(v)}.jpg`, heroHeight: 420, accent: '#d93d00', heroAlt: w.alt, kicker: w.kicker },
    };
  },
};
