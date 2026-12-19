/**
 * The e-mails that walk people up the value ladder after their first step (plan of 2026-11-25):
 *
 * - `carta-domingo`, "Dolly's Sunday letter": one short letter a week to the whole list. Dolly writes it in English or
 *   Portuguese (/carta/escrever); the admin translates it into the other list languages with one button and each
 *   contact gets their own language in the same send (`versions`, see letterVersions.ts).
 * - `livro-d1`, `livro-d3`, `livro-d7`: three e-mails for Sweet Escape buyers, 1, 3 and 7 days after the book is
 *   paid. Sent only by the automation `livro-sequencia` (groupOnly). Values: lang, book (the download link),
 *   call ('1' when the free call is on and they haven't claimed it yet), callUrl (their claim link).
 *
 * Pure string building (no server imports), so the admin can preview them.
 */

import { igLine } from './instagram';
import { SITE_URL, kicker, paragraphs, bulletList } from './layout';
import type { Campaign, CampaignValues } from './campaigns';
import { letterHero, letterStory } from './letterMail';
import { LETTER_WRITER, prettySunday, titleFrom } from '@/lib/letter';
import { letterSourceLang, letterVersions, type LetterLang } from './letterVersions';

const isPt = (v: CampaignValues) => v.lang === 'pt';
const lang = (v: CampaignValues) => (isPt(v) ? 'pt' : 'en') as 'pt' | 'en';
const track = (path: string, step: string) =>
  `${path.startsWith('http') ? '' : SITE_URL}${path}${path.includes('?') ? '&' : '?'}utm_source=email&utm_medium=escada&utm_campaign=${step}`;

const slug = (s: string) =>
  (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

const sign = (v: CampaignValues) => (isPt(v) ? 'Um beijo, Dolly' : 'With love, Dolly');
const coachingPath = (v: CampaignValues) => (isPt(v) ? '/coaching' : '/coaching/en');

// ------------------------------------------------------------ Dolly's Sunday letter

/** The letter's own words in each language (the letter itself is translated, see letterVersions.ts). */
const LETTER_WORDS: Record<LetterLang, { alt: string; tipTitle: string; sign: string; reason: string }> = {
  pt: { alt: 'Da cozinha da Dolly', tipTitle: 'A dica da semana', sign: 'Um beijo, Dolly', reason: 'Você recebe este e-mail porque está na lista da The Tropical Bakery.' },
  en: { alt: 'From Dolly’s kitchen', tipTitle: 'This week’s tip', sign: 'With love, Dolly', reason: 'You get this e-mail because you’re on The Tropical Bakery’s list.' },
  nl: { alt: 'Uit Dolly’s keuken', tipTitle: 'De tip van de week', sign: 'Liefs, Dolly', reason: 'Je krijgt deze e-mail omdat je op de lijst van The Tropical Bakery staat.' },
  de: { alt: 'Aus Dollys Küche', tipTitle: 'Der Tipp der Woche', sign: 'Alles Liebe, Dolly', reason: 'Du bekommst diese E-Mail, weil du auf der Liste von The Tropical Bakery stehst.' },
  es: { alt: 'De la cocina de Dolly', tipTitle: 'El consejo de la semana', sign: 'Un beso, Dolly', reason: 'Recibes este e-mail porque estás en la lista de The Tropical Bakery.' },
};
const letterLang = (v: CampaignValues): LetterLang => letterSourceLang(v);

/**
 * How every letter ends (Andrew, 2026-12-19: "follow Russell Brunson"). A Seinfeld e-mail is a story people want to
 * read, then ONE offer tied to it, and the P.S. carries the link (the part almost everyone reads). So:
 * story → optional `pitch` (a short paragraph in Dolly's voice tying this week's story to her coaching) → her
 * sign-off → P.S. (this letter's own `ps`, or the default below) with the link → one button to the same page.
 * The offer is the free 30-minute call, the door to The Reset (4 weeks, see coachingCopy.ts).
 * Replaced the 2026-12-04 ending (call paragraph + book button): two offers, and letters got almost no clicks.
 */
const LETTER_LADDER: Record<LetterLang, { ps: string; psLink: string; button: string; callPath: string }> = {
  en: {
    ps: 'Love the idea of eating like this every day, but real life keeps getting in the way? That’s exactly what I help people with. Book a free 30-minute call with me: we’ll look at how you eat now and find the one or two changes that make the biggest difference for you.',
    psLink: 'Book your free call with me', button: 'Book a free call with Dolly', callPath: '/coaching/en',
  },
  pt: {
    ps: 'Adora a ideia de comer assim todo dia, mas a vida real sempre atrapalha? É exatamente nisso que eu ajudo. Marque uma conversa grátis de 30 minutos comigo: a gente olha como você come hoje e encontra as uma ou duas mudanças que fazem mais diferença para você.',
    psLink: 'Marque a sua conversa grátis comigo', button: 'Marcar uma conversa grátis com a Dolly', callPath: '/coaching',
  },
  nl: {
    ps: 'Lijkt het je heerlijk om elke dag zo te eten, maar komt het echte leven steeds tussen? Daar help ik mensen net mee. Plan een gratis gesprek van 30 minuten met mij: we kijken samen hoe je nu eet en zoeken de één of twee dingen die voor jou het meeste verschil maken.',
    psLink: 'Plan je gratis gesprek met mij', button: 'Plan een gratis gesprek met Dolly', callPath: '/coaching/nl',
  },
  de: {
    ps: 'Du würdest gern jeden Tag so essen, aber der Alltag kommt immer dazwischen? Genau dabei helfe ich. Buch ein kostenloses 30-Minuten-Gespräch mit mir (gern auf Deutsch): Wir schauen, wie du jetzt isst, und finden die ein, zwei Änderungen, die für dich am meisten bewirken.',
    psLink: 'Dein kostenloses Gespräch buchen (Seite auf Englisch)', button: 'Kostenloses Gespräch mit Dolly buchen', callPath: '/coaching/en',
  },
  es: {
    ps: '¿Te encanta la idea de comer así cada día, pero la vida real siempre se cruza? Justo en eso ayudo. Reserva una llamada gratis de 30 minutos conmigo: miramos cómo comes ahora y encontramos uno o dos cambios que marquen la mayor diferencia para ti.',
    psLink: 'Reserva tu llamada gratis conmigo', button: 'Reservar una llamada gratis con Dolly', callPath: '/coaching/es',
  },
};

/** The letter's own button, unless it is the old free-recipes one (everyone on the list already has those). */
const isFreeRecipesPath = (p: string) => !p || /^\/(receitas|free-recipes)(\/|$)/.test(p.trim());

const callLine = (href: string, label: string) =>
  `<p style="font-family:'Outfit',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;margin:4px 0 18px;"><a href="${href}" style="color:#86651a;font-weight:700;text-decoration:underline;">${label} →</a></p>`;

/** Her sign-off, in the letter itself (above the P.S., like a real letter). */
const signLine = (text: string) =>
  `<p style="font-family:'Outfit',Helvetica,Arial,sans-serif;font-size:17px;line-height:1.6;margin:8px 0 22px;font-style:italic;">${text}</p>`;

const LETTER: Campaign = {
  id: 'carta-domingo',
  theme: 'novidades',
  name: 'Carta de domingo da Dolly',
  emoji: '💌',
  topic: 'novidades',
  lang: letterLang,
  versions: letterVersions,
  description: 'A carta semanal para toda a lista. A Dolly escreve em inglês ou português; o site traduz para as outras línguas e cada pessoa recebe na sua (pt, en, nl, de, es).',
  reason: LETTER_WORDS.pt.reason,
  reasonEn: LETTER_WORDS.en.reason,
  reasonIntl: { nl: LETTER_WORDS.nl.reason, de: LETTER_WORDS.de.reason, es: LETTER_WORDS.es.reason },
  // The letter asks readers things ("which cookie would you want?"): their replies reach the bakery's inbox.
  replyTo: 'thetropbakery@gmail.com',
  fields: [
    { name: 'lang', label: 'Idioma em que a Dolly escreveu: en ou pt (as outras línguas são traduzidas)', type: 'text', required: true, placeholder: 'en' },
    { name: 'title', label: 'Título (vira o assunto)', type: 'text', required: true, placeholder: 'O bolo que quase deu errado' },
    { name: 'story', label: 'A história (linhas em branco separam parágrafos)', type: 'textarea', required: true, placeholder: 'Domingo de chuva em Itamambuca, e a banana passou do ponto. Em vez de jogar fora, virou o bolo mais pedido da semana.' },
    { name: 'photos', label: 'Fotos (links, um por linha; vêm sozinhos quando a Dolly manda a carta)', type: 'textarea' },
    { name: 'tipTitle', label: 'Título da dica ou receita (opcional)', type: 'text', placeholder: 'A dica da semana' },
    { name: 'tip', label: 'A dica ou receita (opcional)', type: 'textarea', placeholder: 'Banana bem madura adoça sozinha: quanto mais pintadinha, menos você precisa de tâmara.' },
    { name: 'pitch', label: 'A ponte para a oferta (opcional): 2 a 4 frases na voz da Dolly ligando a história desta semana ao coaching', type: 'textarea', placeholder: 'É essa curiosidade que eu levo para o meu trabalho com as pessoas, uma a uma…' },
    { name: 'ps', label: 'P.S. (opcional; vazio = o P.S. padrão: conversa grátis de 30 minutos)', type: 'textarea' },
    { name: 'ctaLabel', label: 'Texto do botão (opcional; vazio = marcar a conversa grátis com a Dolly)', type: 'text' },
    { name: 'ctaPath', label: 'Página do botão (vazio = a página do coaching na língua de cada pessoa)', type: 'text' },
    { name: 'translations', label: 'Traduções (feitas pelo botão “Traduzir”; não precisa mexer)', type: 'textarea', help: 'Vazio = cada pessoa de outra língua recebe a versão em inglês.' },
  ],
  subject: v => v.title || titleFrom(v.story),
  // One key per letter, whatever the language: nobody ever gets the same Sunday letter twice.
  messageKey: v => `carta-domingo:${letterLang(v)}:${slug(v.title || titleFrom(v.story))}`,
  build: v => {
    const w = LETTER_WORDS[letterLang(v)];
    const up = LETTER_LADDER[letterLang(v)];
    const step = `carta-${slug(v.title)}`;
    return {
      preheader: (v.story || v.title || '').slice(0, 90),
      heading: v.title || titleFrom(v.story),
      heroPhoto: letterHero(v.photos, w.alt),
      body:
        letterStory(v.story, v.photos, w.alt) +
        ((v.tip || '').trim() ? kicker(v.tipTitle || w.tipTitle) + paragraphs(v.tip) : '') +
        ((v.pitch || '').trim() ? paragraphs(v.pitch) : '') +
        signLine(w.sign) +
        paragraphs(`P.S. ${((v.ps || '').trim() || up.ps).replace(/^P\.?\s?S\.?\s*/i, '')}`) +
        callLine(track(up.callPath, `${step}-ps`), up.psLink),
      afterCta: igLine(letterLang(v)),
      cta: v.ctaLabel && !isFreeRecipesPath(v.ctaPath)
        ? { label: v.ctaLabel, href: track(v.ctaPath, step) }
        : { label: up.button, href: track(up.callPath, step) },
    };
  },
};

// ------------------------------------------------------------ the Thursday prompt to Dolly

/** To Dolly only (automation carta-pedido, sent as a one-person send): her link to write this Sunday's letter. */
const LETTER_PROMPT: Campaign = {
  id: 'carta-pedido',
  theme: 'novidades',
  name: 'Pedido da carta de domingo (para a Dolly)',
  emoji: '✍️',
  topic: 'conta',
  groupOnly: true,
  lang: () => 'en',
  description: `Toda quinta, só para a Dolly (${LETTER_WRITER.email}): o link para mandar fotos e algumas linhas da semana. Em inglês.`,
  reason: 'Você recebe este e-mail porque escreve a carta de domingo.',
  reasonEn: 'You get this e-mail because you write the Sunday letter.',
  fields: [
    { name: 'sunday', label: 'Domingo (preenchido pela automação)', type: 'text', placeholder: '2026-11-30' },
    { name: 'link', label: 'Link da página (preenchido pela automação)', type: 'text' },
  ],
  subject: () => 'Your Sunday letter: a few photos and a few lines?',
  messageKey: v => `carta-pedido:${v.sunday || 'exemplo'}`,
  build: v => ({
    preheader: 'Two minutes on your phone. The site does the rest.',
    heading: 'Time for your Sunday letter',
    body: paragraphs(
      `Hi ${LETTER_WRITER.name}! What happened in the kitchen this week? Tap the button, add 1 to 4 photos and write a few lines, like a message to a friend.\n\n` +
      `It goes out by itself to everyone on ${v.sunday ? prettySunday(v.sunday) : 'Sunday'} at 9 am, translated for each reader. Send it by Saturday. You don’t need to log in or format anything.`,
    ),
    cta: { label: 'Write my letter', href: v.link || `${SITE_URL}/carta/escrever` },
    note: 'No time this week? Just skip it, no problem.',
  }),
};

// ------------------------------------------------------------ Sweet Escape buyers: days 1, 3, 7

const buyerBase = {
  theme: 'novidades' as const,
  topic: 'novidades',
  groupOnly: true,
  lang,
  reason: 'Você recebe este e-mail porque comprou o Sweet Escape.',
  reasonEn: 'You get this e-mail because you bought Sweet Escape.',
  fields: [
    { name: 'lang', label: 'Idioma (en ou pt)', type: 'text' as const, required: true },
    { name: 'book', label: 'Link do livro (preenchido pela automação)', type: 'text' as const },
    { name: 'call', label: 'Conversa grátis ainda não marcada: 1 (preenchido pela automação)', type: 'text' as const },
    { name: 'callUrl', label: 'Link para marcar a conversa (preenchido pela automação)', type: 'text' as const },
  ],
};

const bookLink = (v: CampaignValues, step: string) => track(v.book || (isPt(v) ? '/sweet-escape/pt' : '/sweet-escape'), step);
const callLink = (v: CampaignValues, step: string) => track(v.callUrl || `/sweet-escape/call?lang=${lang(v)}`, step);
const hasCall = (v: CampaignValues) => v.call === '1';

const BUYER_STEPS: Campaign[] = [
  {
    ...buyerBase,
    id: 'livro-d1',
    name: 'Sweet Escape · dia 1: por onde começar',
    emoji: '📖',
    description: 'Um dia depois da compra: comece por uma receita só. Sem venda.',
    subject: v => (isPt(v) ? 'Comece por uma só' : 'Start with just one'),
    messageKey: () => 'livro-d1',
    build: v => isPt(v)
      ? {
          preheader: 'Sete receitas parecem muito. Escolha uma para este fim de semana.',
          heading: 'Seu primeiro doce',
          body: paragraphs(
            'Sete receitas de uma vez parecem muito, então aqui vai a minha dica: não planeje a semana. Escolha a que te deu mais vontade e faça só essa neste fim de semana.\n\n' +
            'Faça em dobro. Criança enjoa rápido, e cada uma tem o seu preferido: quando você descobrir o da sua, já tem para o dia seguinte.\n\n' +
            'Depois me responda contando qual você fez. Eu adoro saber.',
          ),
          cta: { label: 'Abrir o meu livro', href: bookLink(v, 'livro-d1') },
          note: sign(v),
        }
      : {
          preheader: 'Seven recipes feel like a lot. Pick one for this weekend.',
          heading: 'Your first treat',
          body: paragraphs(
            'Seven recipes at once can feel like a lot, so here’s my tip: don’t plan the week. Pick the one that made you hungry first and make just that one this weekend.\n\n' +
            'Make a double batch. Kids get bored fast, and every kid has a different favorite: once you find theirs, there’s some left for tomorrow.\n\n' +
            'Then hit reply and tell me which one you made. I love hearing it.',
          ),
          cta: { label: 'Open my book', href: bookLink(v, 'livro-d1') },
          note: sign(v),
        },
  },
  {
    ...buyerBase,
    id: 'livro-d3',
    name: 'Sweet Escape · dia 3: por que eu cozinho assim',
    emoji: '🌿',
    description: 'Três dias depois: o jeito da Dolly em três regras e a conversa grátis de 30 minutos (ou o coaching, se já marcou).',
    subject: v => (isPt(v) ? 'Por que eu cozinho assim' : 'Why I cook this way'),
    messageKey: () => 'livro-d3',
    build: v => {
      const pt = isPt(v);
      const call = hasCall(v);
      return {
        preheader: pt ? 'Três regras simples, e uma conversa comigo que já vem com o seu livro.' : 'Three simple rules, and a call with me that comes with your book.',
        heading: pt ? 'Três regras, para a vida' : 'Three rules, for life',
        body:
          paragraphs(pt
            ? 'Depois de anos cozinhando, estudando e me curando, o meu jeito de comer cabe em três regras:'
            : 'After years of cooking, studying and healing, my way of eating fits in three rules:') +
          bulletList(pt
            ? ['Cresce da terra, tem fibra e ainda parece com o que era.', 'O sabor vem da planta inteira: ervas, limão, especiarias e fruta.', 'O máximo de vida em cada garfada.']
            : ['It grows from the earth, carries fiber and still looks like what it was.', 'Flavor comes from the whole plant: herbs, lemon, spices and fruit.', 'The most life in every bite.']) +
          paragraphs(pt
            ? 'Os doces são a minha porta de entrada, porque ninguém muda o jeito de comer se sentindo de castigo. E eu sei o que uma dieta faz com a cabeça de uma mulher, então aqui não tem balança nem conta de caloria.'
            : 'Treats are where I start, because nobody changes the way they eat while feeling deprived. And I know what a diet does to a woman’s mind, so there’s no scale and no calorie counting here.') +
          (call
            ? kicker(pt ? 'Já vem com o seu livro' : 'It comes with your book') +
              paragraphs(pt
                ? 'Uma conversa grátis de 30 minutos comigo, por vídeo. Você me conta o que come hoje e do que sente vontade, e eu te dou os seus primeiros passos.'
                : 'A free 30-minute video call with me. You tell me what you eat now and what you crave, and I give you your first easy steps.')
            : ''),
        cta: call
          ? { label: pt ? 'Marcar a minha conversa' : 'Book my free call', href: callLink(v, 'livro-d3') }
          : { label: pt ? 'Ver como eu acompanho' : 'See how I coach', href: track(coachingPath(v), 'livro-d3') },
        note: sign(v),
      };
    },
  },
  {
    ...buyerBase,
    id: 'livro-d7',
    name: 'Sweet Escape · dia 7: além dos doces',
    emoji: '🌴',
    description: 'Uma semana depois: o coaching (café da manhã ao jantar), e a aula ou o retiro para quem vier a Ubatuba.',
    subject: v => (isPt(v) ? 'E o resto do dia?' : 'What about the rest of the day?'),
    messageKey: () => 'livro-d7',
    build: v => {
      const pt = isPt(v);
      const call = hasCall(v);
      return {
        preheader: pt ? 'Do café da manhã ao jantar, do meu jeito. Começa com uma conversa grátis.' : 'Breakfast to dinner, my way. It starts with a free call.',
        heading: pt ? 'Além dos doces' : 'Beyond the treats',
        body:
          paragraphs(pt
            ? 'Se as receitas te deixaram curiosa sobre o resto do dia, é isso que eu faço no coaching: a sua alimentação inteira, do café da manhã ao jantar, só de plantas inteiras. Sem balança, sem contar caloria, sem culpa.'
            : 'If the recipes made you curious about the rest of the day, that’s what I do in coaching: your whole way of eating, breakfast to dinner, only whole plants. No scale, no calorie counting, no guilt.') +
          paragraphs(call
            ? (pt ? 'Começa com a conversa grátis de 30 minutos que veio com o seu livro, online, de onde você estiver.' : 'It starts with the free 30-minute call that came with your book, online, from wherever you are.')
            : (pt ? 'Começa com uma conversa grátis de 30 minutos, online, de onde você estiver.' : 'It starts with a free 30-minute call, online, from wherever you are.')) +
          kicker(pt ? 'E se vier a Ubatuba' : 'And if you ever come to Brazil') +
          bulletList(pt
            ? ['Aula de doces na minha cozinha em Itamambuca: uma tarde, você faz, prova e leva as receitas (thetropicalbakery.com/cursos).', 'Retiro: dias de praia, cachoeira e comida de verdade com a gente (thetropicalbakery.com/retreats).']
            : ['A treats class in my kitchen in Itamambuca: one afternoon, you make, taste and take the recipes home (thetropicalbakery.com/cursos).', 'A retreat: days of beach, waterfalls and real food with us (thetropicalbakery.com/retreats).']),
        cta: call
          ? { label: pt ? 'Marcar a minha conversa' : 'Book my free call', href: callLink(v, 'livro-d7') }
          : { label: pt ? 'Conhecer o coaching' : 'See the coaching', href: track(coachingPath(v), 'livro-d7') },
        note: sign(v),
      };
    },
  },
];

/** The buyers' steps, in order, with the day each one goes out (the automation reads this). */
export const BOOK_BUYER_SEQUENCE = [
  { day: 1, campaignId: 'livro-d1' },
  { day: 3, campaignId: 'livro-d3' },
  { day: 7, campaignId: 'livro-d7' },
] as const;

/** Buyers' e-mails wear the book's look, like the free-recipes ones. The letter keeps the bakery's. */
export const LADDER_CAMPAIGNS: Campaign[] = [
  LETTER,
  LETTER_PROMPT,
  ...BUYER_STEPS.map(c => ({
    ...c,
    build: (v: CampaignValues) => ({
      ...c.build(v),
      look: {
        hero: `se-hero-${lang(v)}.jpg`, heroHeight: 420, accent: '#d93d00',
        heroAlt: isPt(v) ? 'Sweet Escape, da cozinha da Dolly' : 'Sweet Escape, from Dolly’s kitchen',
        kicker: isPt(v) ? 'Sweet Escape · da cozinha da Dolly' : 'Sweet Escape · from Dolly’s kitchen',
      },
    }),
  })),
];
