/**
 * The coaching page (/coaching) in the four languages it is written in by hand: PT (the original), EN, ES and NL
 * (Dolly is Flemish, so the Dutch is written to read native). Other languages read the English page through Google
 * Translate.
 *
 * Rewritten 2026-12-05 from Dolly's own brief: "The Tropical Bakery · Food Healing Studio with Dolly", the core offer
 * The Daily Tropical Reset (4 weeks), her four pillars DECLUTTER · NOURISH · CREATE · SUSTAIN, and one call to action,
 * the free 30-minute discovery call. The 14-day Taste Reset stays as an optional extra, never a competing offer.
 *
 * Rules for this page:
 *  - Only facts we have: the prices in COACHING_PRICES, the free call (Dolly's Calendly), the session and Taste Reset
 *    by WhatsApp, Dolly's own story (Belgian, former professional dancer, chef and pâtissière, Sweet Escape, Itamambuca).
 *    No testimonials, qualifications or health claims that were not given to us.
 *  - No other author's names, with one exception Dolly asked for (Nov 2026): Marie Kondo, for decluttering.
 *  - Never "sugar-free" or "gluten-free": say naturally sweet / wheat-free.
 *  - No scale, no calorie counting, no guilt, no before-and-after, no weight promises: part of the experience,
 *    not the whole pitch.
 *  - The sample day is always breakfast, morning snack, lunch, afternoon snack, dinner, dessert (Dolly, 2026-11-08).
 */

export type CoachingLang = 'pt' | 'en' | 'es' | 'nl';
export const COACHING_LANGS: CoachingLang[] = ['pt', 'en', 'es', 'nl'];
export const isCoachingLang = (l: string): l is CoachingLang => (COACHING_LANGS as string[]).includes(l);

export const COACHING_PATH: Record<CoachingLang, string> = {
  pt: '/coaching',
  en: '/coaching/en',
  es: '/coaching/es',
  nl: '/coaching/nl',
};

/** The switcher's labels: each language named in itself. */
export const COACHING_LANG_LABEL: Record<CoachingLang, string> = { pt: 'Português', en: 'English', es: 'Español', nl: 'Nederlands' };

/** What coaching costs, in reais (Andrew picked these on 2026-11-25). Change them here and nowhere else. */
export const COACHING_PRICES = { reset: 497, session: 150, resetWeeks: 4 } as const;

/** The page's chapters. On phones each is one full screen; on computers each is one section. */
export type CoachingScreen = 'start' | 'you' | 'reset' | 'method' | 'taste' | 'dolly' | 'options' | 'faq';
export const COACHING_SCREENS: CoachingScreen[] = ['start', 'you', 'reset', 'method', 'taste', 'dolly', 'options', 'faq'];

type Item = { title: string; text: string };

export interface CoachingCopy {
  meta: { title: string; description: string; ogDescription: string; ogAlt: string };
  ui: {
    langLabel: string; back: string; close: string; step: string; of: string;
    /** "Next: …" on the big button of each phone screen. */
    next: string;
    /** The quiet second door under that button. */
    orBook: string;
    /** Short names of the chapters, for "Next: …" and the desktop jump links. */
    names: Record<CoachingScreen, string>;
    more: string;
  };
  cta: { label: string; short: string; note: string; gift: string; how: string };
  whatsapp: { reset: string; session: string; taste: string };
  hero: {
    brand: string; title: string; sub: string; dollyAlt: string;
    facts: { big: string; small: string }[];
    /** Who · What · How · Why: the five-second answer, as four signposts. */
    signs: { label: string; text: string }[];
  };
  /** short: the four struggles in a few words, for the phone; bridge: the first line of turn. */
  you: { kicker: string; title: string; items: string[]; turn: string; short: string[]; bridge: string };
  reset: {
    kicker: string; title: string; lead: string; not: string; short: string;
    gainTitle: string; gains: string[];
    promise: string[]; promiseLine: string;
  };
  method: { kicker: string; title: string; intro: string; pillars: { name: string; line: string; text: string }[] };
  taste: {
    kicker: string; title: string; intro: string; alts: string[];
    dayTitle: string; day: Item[]; dayNote: string;
    /** Generated photos (Andrew, 2026-12-05): always labelled as serving ideas, never as Dolly's own kitchen. */
    serving: { title: string; note: string; names: string[] };
  };
  dolly: { kicker: string; title: string; photoAlt: string; chips: string[]; lines: string[]; quote: string; story: string };
  options: {
    kicker: string; title: string;
    reset: { badge: string; name: string; meta: string; suits: string; items: string[]; cta: string };
    session: { name: string; meta: string; suits: string; cta: string };
    free: string;
    taste: { badge: string; name: string; text: string; cta: string };
    stay: string;
  };
  faq: { kicker: string; title: string; items: { q: string; a: string }[] };
  final: { title: string; text: string; wa: string; waLink: string };
}

export const COACHING_COPY: Record<CoachingLang, CoachingCopy> = {
  /* ───────────────────────────── Português ───────────────────────────── */
  pt: {
    meta: {
      title: 'The Daily Tropical Reset · Coaching de alimentação com a Dolly | The Tropical Bakery',
      description: 'Coaching de alimentação plant-based com a Chef Dolly, online, em 4 semanas: despensa organizada, compras sem confusão, cardápios semanais e doces naturalmente doces para a família toda. Sem balança, sem contar calorias, sem culpa. Primeira conversa grátis de 30 minutos.',
      ogDescription: 'Uma jornada pessoal de 4 semanas para comer bem com prazer, você e a sua família. Primeira conversa grátis de 30 minutos com a Dolly.',
      ogAlt: 'Dolly com uma bandeja dos seus doces, no jardim em Itamambuca',
    },
    ui: {
      langLabel: 'Idioma', back: 'Voltar', close: 'Fechar', step: 'Parte', of: 'de',
      next: 'Seguir', orBook: 'ou agende a conversa grátis',
      names: { start: 'Início', you: 'Para quem é', reset: 'O Reset', method: 'O método', taste: 'Na prática', dolly: 'A Dolly', options: 'Valores', faq: 'Dúvidas' },
      more: 'Ler mais',
    },
    cta: {
      label: 'Agende sua conversa grátis de 30 minutos',
      short: 'Agendar conversa grátis',
      note: '30 minutos · online · sem compromisso',
      gift: 'De presente: o e-book Sweet Escape',
      how: 'Ver como funciona',
    },
    whatsapp: {
      reset: 'Olá, Dolly! Quero saber mais sobre o The Daily Tropical Reset.',
      session: `Olá, Dolly! Quero marcar uma sessão avulsa (R$ ${COACHING_PRICES.session}).`,
      taste: 'Olá, Dolly! Quero saber mais sobre o Reset do Paladar de 14 dias.',
    },
    hero: {
      brand: 'The Tropical Bakery · Food Healing Studio com a Dolly',
      title: 'Volte a se apaixonar pela comida',
      sub: 'Em 4 semanas, a Dolly ajuda você e a sua família a comer plant-based com prazer: uma despensa que ajuda, compras sem confusão, cardápios para a semana e doces que todo mundo ama.',
      dollyAlt: 'Dolly com uma bandeja dos seus doces, no jardim em Itamambuca',
      facts: [
        { big: 'Grátis', small: '1ª conversa' },
        { big: '4 semanas', small: 'só você e a Dolly' },
        { big: 'Online', small: 'de qualquer lugar' },
      ],
      signs: [
        { label: 'Para quem', text: 'Mulheres, mães, pais e famílias' },
        { label: 'O quê', text: 'Comer plant-based com prazer, sem complicação' },
        { label: 'Como', text: '4 semanas, online, em quatro pilares' },
        { label: 'Com quem', text: 'Uma chef confeiteira belga que vive isso todo dia' },
      ],
    },
    you: {
      kicker: 'Para quem é',
      title: 'Você se reconhece aqui?',
      items: [
        'Cada semana uma regra nova: sem carboidrato, mais proteína, jejum. Você já não sabe em quem acreditar.',
        'A vontade de doce chega às quatro da tarde, e o armário não ajuda.',
        'Você cozinha duas vezes: uma comida para você, outra para as crianças.',
        'No mercado, você trava: o que comprar, o que cozinhar, o que comer?',
      ],
      short: ['Conselhos que se contradizem', 'Vontade de doce às 16h', 'Cozinhar duas vezes', 'Travar no mercado'],
      bridge: 'Você não precisa de mais uma dieta.',
      turn: 'Você não precisa de mais uma dieta. Você quer comida simples, que nutre e é deliciosa de verdade, para você e para quem você ama.',
    },
    reset: {
      kicker: 'A resposta',
      title: 'The Daily Tropical Reset',
      lead: 'Uma jornada pessoal de 4 semanas, a sós com a Dolly, que muda o jeito como você compra, cozinha e come todos os dias. Feita em volta da sua rotina, da sua família e dos sabores que você ama.',
      short: '4 semanas, a sós com a Dolly, para mudar o jeito como você compra, cozinha e come, com a família junto.',
      not: 'Não é um cardápio pronto. Não é programa de emagrecimento.',
      gainTitle: 'O que a gente constrói junto',
      gains: [
        'Uma despensa linda e organizada',
        'Compras mais inteligentes e tranquilas',
        'Refeições plant-based que saciam',
        'Cardápios da semana, feitos com você',
        'Doces naturalmente doces, de fruta e castanha',
        'Preparo mais fácil, menos correria',
        'Uma rotina mais saudável para a família',
      ],
      promise: ['Sem balança', 'Sem contar calorias', 'Sem culpa'],
      promiseLine: 'A gente não pesa, não conta e não julga. Comer é prazer, e continua sendo.',
    },
    method: {
      kicker: 'O método',
      title: 'Quatro pilares, um caminho simples',
      intro: 'Toque em cada pilar para ver o que a gente faz.',
      pillars: [
        { name: 'Destralhar', line: 'Transforme a sua despensa e a sua relação com a comida.', text: 'Um Marie Kondo da sua cozinha e dos seus hábitos: a gente olha tudo com carinho e deixa ficar só o que nutre e traz alegria. Cada coisa que sai ganha uma troca gostosa.' },
        { name: 'Nutrir', line: 'Descubra a comida de verdade, inteira e de planta.', text: 'Frutas, folhas, legumes, feijões, grãos inteiros, castanhas e sementes: os alimentos que mais nutrem por garfada, e como colocar as sete cores no prato todo dia. O sabor vem das ervas, do limão e das especiarias.' },
        { name: 'Criar', line: 'Aprenda técnicas práticas e trocas deliciosas.', text: 'Molhos cremosos de castanha, refogar sem óleo, sobremesas de tâmara e fruta. Alternativas doces e salgadas com gosto de presente, nunca de sacrifício.' },
        { name: 'Manter', line: 'Crie uma rotina e hábitos de família que duram.', text: 'Um ritmo para a semana, o preparo de domingo e pratos que a casa toda come. Assim a mudança fica, mesmo depois do coaching.' },
      ],
    },
    taste: {
      kicker: 'Na prática',
      title: 'Farto, colorido e de verdade',
      intro: 'Estes doces saíram da cozinha da Dolly, em Itamambuca.',
      alts: ['Bolinhas de frutas vermelhas com cerejas', 'Cheesecake com calda de frutas vermelhas', 'Torta de pistache com kiwi', 'Mini bolos com flores e calda de chocolate'],
      dayTitle: 'Um dia no seu prato',
      day: [
        { title: 'O café da manhã', text: 'Aveia dormida com manga, chia e canela.' },
        { title: 'O lanche da manhã', text: 'Uma fruta inteira e um punhado de castanhas.' },
        { title: 'O almoço', text: 'Folhas, legumes, feijão, um grão inteiro e um molho cremoso de tahine.' },
        { title: 'O lanche da tarde', text: 'Cenoura e pepino com homus caseiro.' },
        { title: 'O jantar', text: 'Curry de grão-de-bico com leite de coco e arroz integral.' },
        { title: 'E a sobremesa', text: 'Uma bliss ball de tâmara e castanha. Sim, tem doce.' },
      ],
      dayNote: 'Um exemplo. O seu cardápio é feito com você, com o que tem na sua feira.',
      serving: { title: 'Ideias para o prato', note: 'Fotos ilustrativas de pratos do dia a dia, como os que a gente planeja junto.', names: ['Buddha bowl', 'Salada arco-íris', 'Rúcula com cogumelos e nozes', 'Curry de abóbora e lentilha'] },
    },
    dolly: {
      kicker: 'Sua coach',
      title: 'Oi, eu sou a Dolly',
      photoAlt: 'Dolly Van Dam no jardim, em Itamambuca',
      chips: ['Chef e confeiteira belga', 'Autora do Sweet Escape', 'Mora na Mata Atlântica'],
      lines: [
        'Sou chef e confeiteira plant-based, belga, e fundadora da The Tropical Bakery. Moro com a minha família na Mata Atlântica, em Itamambuca.',
        'Antes da cozinha fui bailarina profissional. Sei o que anos controlando a comida fazem com uma mulher. O que me curou não foi mais controle: foi comida de verdade, de planta, e deliciosa.',
        'Hoje eu ajudo mulheres e famílias a encontrar essa mesma leveza, uma prateleira, uma receita e uma semana de cada vez.',
      ],
      quote: 'Comida saudável tem que fazer você feliz primeiro. O resto vem junto.',
      story: 'A história da Dolly',
    },
    options: {
      kicker: 'Valores',
      title: 'Escolha como começar',
      reset: {
        badge: 'O mais completo', name: 'The Daily Tropical Reset', meta: '4 semanas · online · individual',
        suits: 'Para você que quer mudar de verdade como você e a sua família comem, com a Dolly guiando cada passo.',
        items: ['4 encontros por vídeo, um por semana', 'Um olhar na sua rotina e o destralhe da despensa', 'Seu plano da semana: cardápio, lista de compras e preparo', 'O guia Paradise Pantry da Dolly'],
        cta: 'Começar pela conversa grátis',
      },
      session: {
        name: 'Sessão avulsa', meta: '1 encontro por vídeo',
        suits: 'Para uma dúvida, um tema ou um primeiro passo: a despensa, um cardápio de família, um doce repensado.',
        cta: 'Marcar uma sessão',
      },
      free: 'Ainda em dúvida? A conversa de 30 minutos é grátis: a gente vê juntas o que faz sentido para você.',
      taste: {
        badge: 'Extra opcional · 14 dias', name: 'O Reset do Paladar',
        text: 'Duas semanas guiadas sem sal e sem óleo, com lista de compras e cardápio dia a dia. O paladar acorda e a comida volta a ter gosto de comida. Sozinho ou depois do Reset.',
        cta: 'Perguntar sobre o Reset do Paladar',
      },
      stay: 'Quer viver isso de perto? Passe uns dias na nossa casa em Itamambuca',
    },
    faq: {
      kicker: 'Dúvidas',
      title: 'Bom saber',
      items: [
        { q: 'É online?', a: 'Sim. A conversa e os encontros são por vídeo, de qualquer lugar. Quem está perto de Ubatuba pode combinar um encontro presencial com a Dolly.' },
        { q: 'Em que idiomas?', a: 'Português, inglês, holandês e alemão.' },
        { q: 'Preciso virar vegana de uma vez?', a: 'Não. É passo a passo, no seu ritmo, sem tudo-ou-nada. A gente começa pelo que é mais fácil para você.' },
        { q: 'E a minha família?', a: 'Ela faz parte. Pratos que todo mundo come, sem cozinhar duas vezes e sem briga na mesa. Conte na conversa grátis quem senta à sua mesa e a Dolly monta o plano em volta.' },
        { q: 'Vou emagrecer?', a: 'A Dolly não promete peso e não trabalha com ele. A gente não pesa, não conta e não compara. O objetivo é você se sentir nutrida, à vontade e em paz com a comida.' },
        { q: 'Substitui médico ou nutricionista?', a: 'Não. Coaching de alimentação é educação e mudança de hábitos, não tratamento. Se você tem uma condição de saúde, toma remédios ou está em tratamento para um transtorno alimentar, faça junto com a sua equipe e conte a ela sobre as mudanças.' },
      ],
    },
    final: {
      title: 'Tudo começa com uma conversa',
      text: '30 minutos, grátis, online. Conte à Dolly onde você está e aonde quer chegar, e saia com o primeiro passo, seja qual for a sua decisão.',
      wa: 'Prefere escrever antes?',
      waLink: 'Fale com a Dolly no WhatsApp',
    },
  },

  /* ───────────────────────────── English ───────────────────────────── */
  en: {
    meta: {
      title: 'The Daily Tropical Reset · Food coaching with Dolly | The Tropical Bakery',
      description: 'Plant-based food coaching with Chef Dolly, online, in 4 weeks: an organised pantry, calmer grocery shopping, weekly menus and naturally sweet treats for the whole family. No scale, no calorie counting, no guilt. Free 30-minute discovery call.',
      ogDescription: 'A personal 4-week journey to eat well with pleasure, you and your family. Free 30-minute discovery call with Dolly.',
      ogAlt: 'Dolly holding a tray of her treats in the garden in Itamambuca',
    },
    ui: {
      langLabel: 'Language', back: 'Back', close: 'Close', step: 'Part', of: 'of',
      next: 'Next', orBook: 'or book the free call',
      names: { start: 'Start', you: 'Who it’s for', reset: 'The Reset', method: 'The method', taste: 'A taste', dolly: 'Meet Dolly', options: 'Prices', faq: 'Questions' },
      more: 'Read more',
    },
    cta: {
      label: 'Book your free 30-minute discovery call',
      short: 'Book my free call',
      note: '30 minutes · online · no obligation',
      gift: 'Plus the Sweet Escape e-book as a gift',
      how: 'See how it works',
    },
    whatsapp: {
      reset: 'Hi Dolly! I’d like to know more about The Daily Tropical Reset.',
      session: `Hi Dolly! I’d like to book a single session (R$ ${COACHING_PRICES.session}).`,
      taste: 'Hi Dolly! I’d like to know more about the 14-day Taste Reset.',
    },
    hero: {
      brand: 'The Tropical Bakery · Food Healing Studio with Dolly',
      title: 'Fall back in love with food',
      sub: 'In 4 weeks, Dolly helps you and your family eat plant-based with real pleasure: a pantry that works for you, calmer shopping, weekly menus and treats everyone loves.',
      dollyAlt: 'Dolly holding a tray of her treats in the garden in Itamambuca',
      facts: [
        { big: 'Free', small: 'first call' },
        { big: '4 weeks', small: 'one-to-one' },
        { big: 'Online', small: 'from anywhere' },
      ],
      signs: [
        { label: 'Who', text: 'Women, parents and families' },
        { label: 'What', text: 'Delicious plant-based eating, made easy' },
        { label: 'How', text: '4 weeks, online, four simple pillars' },
        { label: 'Why Dolly', text: 'A Belgian chef and pâtissière who lives it every day' },
      ],
    },
    you: {
      kicker: 'Who it’s for',
      title: 'Does this sound familiar?',
      items: [
        'Every week a new rule: no carbs, more protein, fasting. You no longer know who to believe.',
        'The sugar craving hits at four o’clock, and the cupboard doesn’t help.',
        'You cook twice: one meal for you, another for the kids.',
        'In the supermarket you freeze: what to buy, what to cook, what to eat?',
      ],
      short: ['Advice that contradicts itself', 'Sugar cravings at 4 pm', 'Cooking twice', 'Stuck in the supermarket'],
      bridge: 'You don’t need another diet.',
      turn: 'You don’t need another diet. You want food that’s simple, nourishing and truly delicious, for you and the people you love.',
    },
    reset: {
      kicker: 'The answer',
      title: 'The Daily Tropical Reset',
      lead: 'A personal 4-week journey, one-to-one with Dolly, that changes how you shop, cook and eat every day. Built around your routine, your family and the flavours you love.',
      short: '4 weeks, one-to-one with Dolly, to change how you shop, cook and eat, with your family on board.',
      not: 'Not a generic meal plan. Not a weight-loss programme.',
      gainTitle: 'What we build together',
      gains: [
        'A beautifully organised pantry',
        'Smarter, calmer grocery shopping',
        'Plant-based meals that truly satisfy',
        'Weekly menus, made with you',
        'Naturally sweet treats from fruit and nuts',
        'Easier meal prep, less rushing',
        'Healthier routines for the whole family',
      ],
      promise: ['No scale', 'No calorie counting', 'No guilt'],
      promiseLine: 'We never weigh, count or judge. Eating is a pleasure, and it stays that way.',
    },
    method: {
      kicker: 'The method',
      title: 'Four pillars, one simple path',
      intro: 'Tap a pillar to see what we do.',
      pillars: [
        { name: 'Declutter', line: 'Transform your pantry and your relationship with food.', text: 'A Marie Kondo for your kitchen and your habits: we look at everything, kindly, and keep only what nourishes you and brings you joy. Everything that leaves gets a delicious swap.' },
        { name: 'Nourish', line: 'Discover whole-food, plant-based eating.', text: 'Fruit, greens, vegetables, beans, whole grains, nuts and seeds: the foods that give you the most in every bite, and how to get all seven colours on your plate each day. Flavour comes from herbs, citrus and spices.' },
        { name: 'Create', line: 'Learn practical techniques and delicious swaps.', text: 'Creamy nut sauces, cooking without oil, desserts made from dates and fruit. Sweet and savoury alternatives that taste like a treat, never like a sacrifice.' },
        { name: 'Sustain', line: 'Build routines and family habits that last.', text: 'A weekly rhythm, Sunday prep and dishes the whole family eats, so the change stays long after the coaching ends.' },
      ],
    },
    taste: {
      kicker: 'A taste',
      title: 'Abundant, colourful and real',
      intro: 'These treats came out of Dolly’s kitchen in Itamambuca.',
      alts: ['Red berry bliss balls with cherries', 'Cheesecake with red berry topping', 'Pistachio tart with kiwi', 'Mini cakes with flowers and chocolate sauce'],
      dayTitle: 'A day on your plate',
      day: [
        { title: 'Breakfast', text: 'Overnight oats with mango, chia and cinnamon.' },
        { title: 'Morning snack', text: 'A piece of fruit and a handful of nuts.' },
        { title: 'Lunch', text: 'Greens, vegetables, beans, a whole grain and a creamy tahini dressing.' },
        { title: 'Afternoon snack', text: 'Carrot and cucumber sticks with homemade hummus.' },
        { title: 'Dinner', text: 'Chickpea curry with coconut milk and brown rice.' },
        { title: 'Dessert', text: 'A date and nut bliss ball. Yes, there is dessert.' },
      ],
      dayNote: 'Just an example. Your menu is made with you, from what your market has.',
      serving: { title: 'Serving ideas', note: 'Illustrative photos of everyday dishes, like the ones we plan together.', names: ['Buddha bowl', 'Rainbow salad', 'Rocket with mushrooms and walnuts', 'Pumpkin and lentil curry'] },
    },
    dolly: {
      kicker: 'Meet your coach',
      title: 'Hi, I’m Dolly',
      photoAlt: 'Dolly Van Dam in the garden in Itamambuca',
      chips: ['Belgian chef & pâtissière', 'Author of Sweet Escape', 'Lives in the rainforest'],
      lines: [
        'I’m a Belgian plant-based chef and pâtissière, and the founder of The Tropical Bakery. I live with my family in the Atlantic rainforest, in Itamambuca, Brazil.',
        'Before the kitchen, I was a professional dancer. I know what years of controlling food do to a woman. What healed me wasn’t more control: it was real, delicious plant food.',
        'Now I help women and families find that same ease, one shelf, one recipe and one week at a time.',
      ],
      quote: 'Healthy food should make you happy first. The rest follows.',
      story: 'Read Dolly’s story',
    },
    options: {
      kicker: 'Prices',
      title: 'Choose how you start',
      reset: {
        badge: 'Most complete', name: 'The Daily Tropical Reset', meta: '4 weeks · online · one-to-one',
        suits: 'For you if you want a real change in how you and your family eat, with Dolly guiding every step.',
        items: ['4 video sessions, one a week', 'A look at your routine and a pantry declutter', 'Your weekly plan: menus, shopping list and prep', 'Dolly’s Paradise Pantry guide'],
        cta: 'Start with the free call',
      },
      session: {
        name: 'Single session', meta: '1 video session',
        suits: 'For one question, one topic or a first step: your pantry, a family menu, a favourite treat made over.',
        cta: 'Book a session',
      },
      free: 'Not sure yet? The 30-minute call is free: together we’ll see what suits you.',
      taste: {
        badge: 'Optional extra · 14 days', name: 'The Taste Reset',
        text: 'Two guided weeks without salt and oil, with a shopping list and a day-by-day menu. Your taste buds wake up and food tastes like food again. On its own or after the Reset.',
        cta: 'Ask about the Taste Reset',
      },
      stay: 'Want to live it up close? Stay a few days in our home in Itamambuca',
    },
    faq: {
      kicker: 'Questions',
      title: 'Good to know',
      items: [
        { q: 'Is it online?', a: 'Yes. The call and the sessions are by video, from anywhere. If you are near Ubatuba, you can arrange to meet Dolly in person.' },
        { q: 'In which languages?', a: 'English, Portuguese, Dutch and German.' },
        { q: 'Do I have to go fully plant-based right away?', a: 'No. It’s step by step, at your own pace, never all-or-nothing. We start with what’s easiest for you.' },
        { q: 'What about my family?', a: 'They’re part of it. Dishes everyone eats, no cooking twice and no battles at the table. Tell Dolly in the free call who sits at your table and she builds the plan around them.' },
        { q: 'Will I lose weight?', a: 'Dolly doesn’t promise weight loss and doesn’t work with it. We don’t weigh, count or compare. The goal is for you to feel nourished, at ease and at peace with food.' },
        { q: 'Does it replace my doctor or dietitian?', a: 'No. Food coaching is education and habit change, not treatment. If you have a health condition, take medication or are being treated for an eating disorder, do it alongside your care team and tell them about the changes.' },
      ],
    },
    final: {
      title: 'It all starts with a conversation',
      text: '30 minutes, free, online. Tell Dolly where you are and where you’d like to be, and leave with your first step, whatever you decide.',
      wa: 'Rather write first?',
      waLink: 'Message Dolly on WhatsApp',
    },
  },

  /* ───────────────────────────── Español ───────────────────────────── */
  es: {
    meta: {
      title: 'The Daily Tropical Reset · Coaching de alimentación con Dolly | The Tropical Bakery',
      description: 'Coaching de alimentación plant-based con la Chef Dolly, online, en 4 semanas: una despensa ordenada, compras sin estrés, menús semanales y dulces naturalmente dulces para toda la familia. Sin báscula, sin contar calorías, sin culpa. Primera llamada gratis de 30 minutos.',
      ogDescription: 'Un camino personal de 4 semanas para comer bien con placer, tú y tu familia. Primera llamada gratis de 30 minutos con Dolly.',
      ogAlt: 'Dolly con una bandeja de sus dulces en el jardín de Itamambuca',
    },
    ui: {
      langLabel: 'Idioma', back: 'Atrás', close: 'Cerrar', step: 'Parte', of: 'de',
      next: 'Seguir', orBook: 'o reserva la llamada gratis',
      names: { start: 'Inicio', you: 'Para quién', reset: 'El Reset', method: 'El método', taste: 'En la mesa', dolly: 'Dolly', options: 'Precios', faq: 'Preguntas' },
      more: 'Leer más',
    },
    cta: {
      label: 'Reserva tu llamada gratis de 30 minutos',
      short: 'Reservar llamada gratis',
      note: '30 minutos · online · sin compromiso',
      gift: 'De regalo: el e-book Sweet Escape',
      how: 'Ver cómo funciona',
    },
    whatsapp: {
      reset: '¡Hola, Dolly! Quiero saber más sobre The Daily Tropical Reset.',
      session: `¡Hola, Dolly! Quiero reservar una sesión suelta (R$ ${COACHING_PRICES.session}).`,
      taste: '¡Hola, Dolly! Quiero saber más sobre el Reset del Paladar de 14 días.',
    },
    hero: {
      brand: 'The Tropical Bakery · Food Healing Studio con Dolly',
      title: 'Vuelve a enamorarte de la comida',
      sub: 'En 4 semanas, Dolly te ayuda a ti y a tu familia a comer plant-based con placer: una despensa que te ayuda, compras sin estrés, menús para la semana y dulces que a todos les encantan.',
      dollyAlt: 'Dolly con una bandeja de sus dulces en el jardín de Itamambuca',
      facts: [
        { big: 'Gratis', small: '1.ª llamada' },
        { big: '4 semanas', small: 'tú y Dolly' },
        { big: 'Online', small: 'desde cualquier lugar' },
      ],
      signs: [
        { label: 'Para quién', text: 'Mujeres, madres, padres y familias' },
        { label: 'Qué', text: 'Comer plant-based con placer, sin complicarte' },
        { label: 'Cómo', text: '4 semanas, online, en cuatro pilares' },
        { label: 'Con quién', text: 'Una chef y pastelera belga que lo vive cada día' },
      ],
    },
    you: {
      kicker: 'Para quién es',
      title: '¿Te suena?',
      items: [
        'Cada semana una regla nueva: sin carbohidratos, más proteína, ayuno. Ya no sabes a quién creer.',
        'Las ganas de dulce llegan a las cuatro de la tarde, y la despensa no ayuda.',
        'Cocinas dos veces: una comida para ti y otra para los niños.',
        'En el súper te bloqueas: ¿qué compro, qué cocino, qué como?',
      ],
      short: ['Consejos que se contradicen', 'Antojo de dulce a las 16 h', 'Cocinar dos veces', 'Bloqueada en el súper'],
      bridge: 'No necesitas otra dieta.',
      turn: 'No necesitas otra dieta. Quieres comida sencilla, nutritiva y deliciosa de verdad, para ti y para los que quieres.',
    },
    reset: {
      kicker: 'La respuesta',
      title: 'The Daily Tropical Reset',
      lead: 'Un camino personal de 4 semanas, a solas con Dolly, que cambia cómo compras, cocinas y comes cada día. Hecho alrededor de tu rutina, tu familia y los sabores que te gustan.',
      short: '4 semanas, a solas con Dolly, para cambiar cómo compras, cocinas y comes, con tu familia a bordo.',
      not: 'No es un menú genérico. No es un programa para adelgazar.',
      gainTitle: 'Lo que construimos juntas',
      gains: [
        'Una despensa bonita y ordenada',
        'Compras más inteligentes y tranquilas',
        'Comidas plant-based que sacian',
        'Menús semanales, hechos contigo',
        'Dulces naturalmente dulces, de fruta y frutos secos',
        'Cocinar más fácil, con menos prisas',
        'Rutinas más sanas para toda la familia',
      ],
      promise: ['Sin báscula', 'Sin contar calorías', 'Sin culpa'],
      promiseLine: 'No pesamos, no contamos y no juzgamos. Comer es un placer, y lo sigue siendo.',
    },
    method: {
      kicker: 'El método',
      title: 'Cuatro pilares, un camino sencillo',
      intro: 'Toca cada pilar para ver qué hacemos.',
      pillars: [
        { name: 'Ordenar', line: 'Transforma tu despensa y tu relación con la comida.', text: 'Una Marie Kondo de tu cocina y tus hábitos: miramos todo con cariño y dejamos solo lo que te nutre y te hace feliz. Todo lo que sale tiene un cambio delicioso.' },
        { name: 'Nutrir', line: 'Descubre la comida real, integral y de plantas.', text: 'Frutas, hojas verdes, verduras, legumbres, cereales integrales, frutos secos y semillas: lo que más nutre en cada bocado, y cómo poner los siete colores en el plato cada día. El sabor viene de las hierbas, los cítricos y las especias.' },
        { name: 'Crear', line: 'Aprende técnicas prácticas y cambios deliciosos.', text: 'Salsas cremosas de frutos secos, cocinar sin aceite, postres de dátiles y fruta. Alternativas dulces y saladas que saben a regalo, nunca a sacrificio.' },
        { name: 'Mantener', line: 'Crea rutinas y hábitos familiares que duren.', text: 'Un ritmo semanal, la preparación del domingo y platos que come toda la casa. Así el cambio se queda, también cuando termina el coaching.' },
      ],
    },
    taste: {
      kicker: 'En la mesa',
      title: 'Abundante, colorido y real',
      intro: 'Estos dulces salieron de la cocina de Dolly en Itamambuca.',
      alts: ['Bolitas de frutos rojos con cerezas', 'Tarta de queso vegana con frutos rojos', 'Tarta de pistacho con kiwi', 'Minipasteles con flores y salsa de chocolate'],
      dayTitle: 'Un día en tu plato',
      day: [
        { title: 'Desayuno', text: 'Avena remojada con mango, chía y canela.' },
        { title: 'Media mañana', text: 'Una fruta y un puñado de frutos secos.' },
        { title: 'Almuerzo', text: 'Hojas verdes, verduras, legumbres, un cereal integral y un aliño cremoso de tahini.' },
        { title: 'Merienda', text: 'Palitos de zanahoria y pepino con hummus casero.' },
        { title: 'Cena', text: 'Curry de garbanzos con leche de coco y arroz integral.' },
        { title: 'Postre', text: 'Una bliss ball de dátiles y frutos secos. Sí, hay postre.' },
      ],
      dayNote: 'Solo un ejemplo. Tu menú se hace contigo, con lo que hay en tu mercado.',
      serving: { title: 'Ideas para el plato', note: 'Fotos ilustrativas de platos del día a día, como los que planeamos juntas.', names: ['Buddha bowl', 'Ensalada arcoíris', 'Rúcula con setas y nueces', 'Curry de calabaza y lentejas'] },
    },
    dolly: {
      kicker: 'Tu coach',
      title: 'Hola, soy Dolly',
      photoAlt: 'Dolly Van Dam en el jardín de Itamambuca',
      chips: ['Chef y pastelera belga', 'Autora de Sweet Escape', 'Vive en la selva atlántica'],
      lines: [
        'Soy chef y pastelera plant-based, belga, y fundadora de The Tropical Bakery. Vivo con mi familia en la Mata Atlántica, en Itamambuca, Brasil.',
        'Antes de la cocina fui bailarina profesional. Sé lo que años de controlar la comida le hacen a una mujer. Lo que me curó no fue más control: fue comida real, de plantas, y deliciosa.',
        'Hoy ayudo a mujeres y familias a encontrar esa misma calma, un estante, una receta y una semana a la vez.',
      ],
      quote: 'La comida sana primero tiene que hacerte feliz. Lo demás viene solo.',
      story: 'La historia de Dolly',
    },
    options: {
      kicker: 'Precios',
      title: 'Elige cómo empezar',
      reset: {
        badge: 'El más completo', name: 'The Daily Tropical Reset', meta: '4 semanas · online · individual',
        suits: 'Para ti si quieres cambiar de verdad cómo comen tú y tu familia, con Dolly guiando cada paso.',
        items: ['4 sesiones por vídeo, una por semana', 'Una mirada a tu rutina y el orden de tu despensa', 'Tu plan semanal: menús, lista de la compra y preparación', 'La guía Paradise Pantry de Dolly'],
        cta: 'Empezar con la llamada gratis',
      },
      session: {
        name: 'Sesión suelta', meta: '1 sesión por vídeo',
        suits: 'Para una duda, un tema o un primer paso: tu despensa, un menú familiar, tu dulce favorito en versión sana.',
        cta: 'Reservar una sesión',
      },
      free: '¿Aún con dudas? La llamada de 30 minutos es gratis: vemos juntas qué te conviene.',
      taste: {
        badge: 'Extra opcional · 14 días', name: 'El Reset del Paladar',
        text: 'Dos semanas guiadas sin sal y sin aceite, con lista de la compra y menú día a día. El paladar despierta y la comida vuelve a saber a comida. Solo o después del Reset.',
        cta: 'Preguntar por el Reset del Paladar',
      },
      stay: '¿Quieres vivirlo de cerca? Pasa unos días en nuestra casa en Itamambuca',
    },
    faq: {
      kicker: 'Preguntas',
      title: 'Bueno saber',
      items: [
        { q: '¿Es online?', a: 'Sí. La llamada y las sesiones son por vídeo, desde cualquier lugar. Si estás cerca de Ubatuba, puedes quedar con Dolly en persona.' },
        { q: '¿En qué idiomas?', a: 'Inglés, portugués, neerlandés y alemán.' },
        { q: '¿Tengo que hacerme vegana de golpe?', a: 'No. Es paso a paso, a tu ritmo, sin todo-o-nada. Empezamos por lo que te resulta más fácil.' },
        { q: '¿Y mi familia?', a: 'Forma parte. Platos que come todo el mundo, sin cocinar dos veces y sin peleas en la mesa. Cuéntale a Dolly en la llamada gratis quién se sienta a tu mesa y ella arma el plan a su alrededor.' },
        { q: '¿Voy a adelgazar?', a: 'Dolly no promete peso ni trabaja con él. No pesamos, no contamos y no comparamos. El objetivo es que te sientas nutrida, a gusto y en paz con la comida.' },
        { q: '¿Sustituye a mi médico o nutricionista?', a: 'No. El coaching de alimentación es educación y cambio de hábitos, no un tratamiento. Si tienes una condición de salud, tomas medicación o estás en tratamiento por un trastorno alimentario, hazlo junto con tu equipo y cuéntales los cambios.' },
      ],
    },
    final: {
      title: 'Todo empieza con una conversación',
      text: '30 minutos, gratis, online. Cuéntale a Dolly dónde estás y adónde quieres llegar, y sal con tu primer paso, decidas lo que decidas.',
      wa: '¿Prefieres escribir antes?',
      waLink: 'Escríbele a Dolly por WhatsApp',
    },
  },

  /* ───────────────────────────── Nederlands ───────────────────────────── */
  nl: {
    meta: {
      title: 'The Daily Tropical Reset · Voedingscoaching met Dolly | The Tropical Bakery',
      description: 'Plantaardige voedingscoaching met chef Dolly, online, in 4 weken: een opgeruimde voorraadkast, rustiger boodschappen doen, weekmenu’s en van nature zoete lekkernijen voor het hele gezin. Geen weegschaal, geen calorieën tellen, geen schuldgevoel. Gratis kennismakingsgesprek van 30 minuten.',
      ogDescription: 'Een persoonlijk traject van 4 weken om met plezier gezond te eten, voor jou en je gezin. Gratis kennismakingsgesprek van 30 minuten met Dolly.',
      ogAlt: 'Dolly met een plank vol lekkers in de tuin in Itamambuca',
    },
    ui: {
      langLabel: 'Taal', back: 'Terug', close: 'Sluiten', step: 'Deel', of: 'van',
      next: 'Verder', orBook: 'of plan meteen het gratis gesprek',
      names: { start: 'Begin', you: 'Voor wie', reset: 'De Reset', method: 'De methode', taste: 'Proeven', dolly: 'Dolly', options: 'Prijzen', faq: 'Vragen' },
      more: 'Lees meer',
    },
    cta: {
      label: 'Plan je gratis kennismaking van 30 minuten',
      short: 'Plan mijn gratis gesprek',
      note: '30 minuten · online · vrijblijvend',
      gift: 'Cadeau: het e-book Sweet Escape',
      how: 'Bekijk hoe het werkt',
    },
    whatsapp: {
      reset: 'Hoi Dolly! Ik wil graag meer weten over The Daily Tropical Reset.',
      session: `Hoi Dolly! Ik wil graag een losse sessie boeken (R$ ${COACHING_PRICES.session}).`,
      taste: 'Hoi Dolly! Ik wil graag meer weten over de Smaakreset van 14 dagen.',
    },
    hero: {
      brand: 'The Tropical Bakery · Food Healing Studio met Dolly',
      title: 'Word opnieuw verliefd op eten',
      sub: 'In 4 weken helpt Dolly jou en je gezin om met echt plezier plantaardig te eten: een voorraadkast die voor je werkt, rustiger boodschappen, weekmenu’s en lekkers waar iedereen van smult.',
      dollyAlt: 'Dolly met een plank vol lekkers in de tuin in Itamambuca',
      facts: [
        { big: 'Gratis', small: 'eerste gesprek' },
        { big: '4 weken', small: 'één op één' },
        { big: 'Online', small: 'van overal' },
      ],
      signs: [
        { label: 'Voor wie', text: 'Vrouwen, ouders en gezinnen' },
        { label: 'Wat', text: 'Lekker plantaardig eten, zonder gedoe' },
        { label: 'Hoe', text: '4 weken, online, in vier pijlers' },
        { label: 'Waarom Dolly', text: 'Een Belgische chef en patissière die het elke dag leeft' },
      ],
    },
    you: {
      kicker: 'Voor wie',
      title: 'Klinkt dit bekend?',
      items: [
        'Elke week een nieuwe regel: geen koolhydraten, meer eiwit, vasten. Je weet niet meer wie je moet geloven.',
        'Om vier uur komt de zin in zoet, en je kast helpt niet mee.',
        'Je kookt twee keer: iets voor jezelf en iets anders voor de kinderen.',
        'In de supermarkt sta je stil: wat koop ik, wat kook ik, wat eet ik?',
      ],
      short: ['Adviezen die elkaar tegenspreken', 'Zin in zoet om vier uur', 'Twee keer koken', 'Vastlopen in de supermarkt'],
      bridge: 'Je hebt geen nieuw dieet nodig.',
      turn: 'Je hebt geen nieuw dieet nodig. Je wilt eten dat eenvoudig is, voedt en echt lekker is, voor jezelf en voor wie je graag ziet.',
    },
    reset: {
      kicker: 'Het antwoord',
      title: 'The Daily Tropical Reset',
      lead: 'Een persoonlijk traject van 4 weken, één op één met Dolly, dat verandert hoe je elke dag boodschappen doet, kookt en eet. Op maat van je ritme, je gezin en de smaken waar je van houdt.',
      short: '4 weken, één op één met Dolly, om te veranderen hoe je boodschappen doet, kookt en eet, met je gezin erbij.',
      not: 'Geen standaard eetschema. Geen afslankprogramma.',
      gainTitle: 'Wat we samen opbouwen',
      gains: [
        'Een mooie, opgeruimde voorraadkast',
        'Slimmer en rustiger boodschappen doen',
        'Plantaardige maaltijden die echt vullen',
        'Weekmenu’s, samen met jou gemaakt',
        'Van nature zoet lekkers, van fruit en noten',
        'Makkelijker voorbereiden, minder haast',
        'Gezondere gewoontes voor het hele gezin',
      ],
      promise: ['Geen weegschaal', 'Geen calorieën tellen', 'Geen schuldgevoel'],
      promiseLine: 'We wegen niet, tellen niet en oordelen niet. Eten is genieten, en dat blijft zo.',
    },
    method: {
      kicker: 'De methode',
      title: 'Vier pijlers, één eenvoudige weg',
      intro: 'Tik op een pijler om te zien wat we doen.',
      pillars: [
        { name: 'Opruimen', line: 'Zet je voorraadkast en je relatie met eten op een nieuwe leest.', text: 'Een Marie Kondo voor je keuken en je gewoontes: we bekijken alles met zachtheid en houden alleen wat je voedt en vreugde geeft. Alles wat weggaat, krijgt een lekker alternatief.' },
        { name: 'Voeden', line: 'Ontdek volwaardig, plantaardig eten.', text: 'Fruit, bladgroen, groenten, peulvruchten, volle granen, noten en zaden: wat je per hap het meest geeft, en hoe je elke dag alle zeven kleuren op je bord krijgt. De smaak komt van kruiden, citrus en specerijen.' },
        { name: 'Creëren', line: 'Leer praktische technieken en heerlijke alternatieven.', text: 'Romige sauzen van noten, koken zonder olie, desserts van dadels en fruit. Zoete en hartige alternatieven die smaken als een traktatie, nooit als een opoffering.' },
        { name: 'Volhouden', line: 'Bouw routines en gezinsgewoontes die blijven.', text: 'Een vast weekritme, voorbereiden op zondag en gerechten die het hele gezin eet. Zo blijft de verandering, ook als de coaching voorbij is.' },
      ],
    },
    taste: {
      kicker: 'Proeven',
      title: 'Overvloedig, kleurrijk en echt',
      intro: 'Deze lekkernijen komen uit Dolly’s keuken in Itamambuca.',
      alts: ['Bliss balls van rood fruit met kersen', 'Cheesecake met een topping van rood fruit', 'Pistachetaart met kiwi', 'Mini-taartjes met bloemen en chocoladesaus'],
      dayTitle: 'Een dag op je bord',
      day: [
        { title: 'Ontbijt', text: 'Overnight oats met mango, chia en kaneel.' },
        { title: 'Tussendoortje in de ochtend', text: 'Een stuk fruit en een handvol noten.' },
        { title: 'Lunch', text: 'Bladgroen, groenten, bonen, een volle graan en een romige tahinidressing.' },
        { title: 'Vieruurtje', text: 'Wortel- en komkommerstengels met zelfgemaakte hummus.' },
        { title: 'Avondeten', text: 'Kikkererwtencurry met kokosmelk en zilvervliesrijst.' },
        { title: 'Dessert', text: 'Een bliss ball van dadels en noten. Ja, er is dessert.' },
      ],
      dayNote: 'Gewoon een voorbeeld. Jouw menu maken we samen, met wat jouw markt aanbiedt.',
      serving: { title: 'Ideeën voor op je bord', note: 'Illustratieve foto’s van alledaagse gerechten, zoals we ze samen plannen.', names: ['Buddha bowl', 'Regenboogsalade', 'Rucola met paddenstoelen en walnoten', 'Pompoen-linzencurry'] },
    },
    dolly: {
      kicker: 'Je coach',
      title: 'Hoi, ik ben Dolly',
      photoAlt: 'Dolly Van Dam in de tuin in Itamambuca',
      chips: ['Belgische chef & patissière', 'Auteur van Sweet Escape', 'Woont in het regenwoud'],
      lines: [
        'Ik ben een Belgische plantaardige chef en patissière, en de oprichter van The Tropical Bakery. Ik woon met mijn gezin in het Atlantische regenwoud, in Itamambuca, Brazilië.',
        'Voor de keuken was ik professioneel danseres. Ik weet wat jarenlang eten controleren met een vrouw doet. Wat mij heelde, was niet nóg meer controle, maar echt, heerlijk plantaardig eten.',
        'Nu help ik vrouwen en gezinnen om diezelfde rust te vinden: één plank, één recept en één week tegelijk.',
      ],
      quote: 'Gezond eten moet je eerst gelukkig maken. De rest volgt vanzelf.',
      story: 'Lees Dolly’s verhaal',
    },
    options: {
      kicker: 'Prijzen',
      title: 'Kies hoe je begint',
      reset: {
        badge: 'Het meest volledig', name: 'The Daily Tropical Reset', meta: '4 weken · online · één op één',
        suits: 'Voor jou als je echt wilt veranderen hoe jij en je gezin eten, met Dolly die elke stap meegaat.',
        items: ['4 videosessies, één per week', 'Een blik op je ritme en het opruimen van je voorraadkast', 'Je weekplan: menu’s, boodschappenlijst en voorbereiding', 'Dolly’s gids Paradise Pantry'],
        cta: 'Begin met het gratis gesprek',
      },
      session: {
        name: 'Losse sessie', meta: '1 videosessie',
        suits: 'Voor één vraag, één onderwerp of een eerste stap: je voorraadkast, een gezinsmenu, je lievelingslekkernij in een nieuw jasje.',
        cta: 'Boek een sessie',
      },
      free: 'Twijfel je nog? Het gesprek van 30 minuten is gratis: samen kijken we wat bij je past.',
      taste: {
        badge: 'Optionele aanvulling · 14 dagen', name: 'De Smaakreset',
        text: 'Twee begeleide weken zonder zout en olie, met een boodschappenlijst en een menu voor elke dag. Je smaakpapillen worden wakker en eten smaakt weer naar eten. Apart of na de Reset.',
        cta: 'Vraag naar de Smaakreset',
      },
      stay: 'Wil je het van dichtbij beleven? Kom een paar dagen logeren in ons huis in Itamambuca',
    },
    faq: {
      kicker: 'Vragen',
      title: 'Goed om te weten',
      items: [
        { q: 'Is het online?', a: 'Ja. Het gesprek en de sessies verlopen via video, van waar je maar wilt. Ben je in de buurt van Ubatuba, dan kun je ook live afspreken met Dolly.' },
        { q: 'In welke talen?', a: 'Nederlands, Engels, Portugees en Duits.' },
        { q: 'Moet ik meteen volledig plantaardig eten?', a: 'Nee. Het gaat stap voor stap, op jouw tempo, nooit alles-of-niets. We beginnen met wat voor jou het makkelijkst is.' },
        { q: 'En mijn gezin?', a: 'Dat hoort erbij. Gerechten die iedereen eet, niet twee keer koken en geen strijd aan tafel. Vertel Dolly in het gratis gesprek wie er aan je tafel zit, en ze bouwt het plan daaromheen.' },
        { q: 'Ga ik afvallen?', a: 'Dolly belooft geen gewicht en werkt er ook niet mee. We wegen niet, tellen niet en vergelijken niet. Het doel is dat je je gevoed, ontspannen en in vrede met eten voelt.' },
        { q: 'Vervangt het mijn arts of diëtist?', a: 'Nee. Voedingscoaching is leren en gewoontes veranderen, geen behandeling. Heb je een aandoening, neem je medicatie of word je behandeld voor een eetstoornis, doe het dan samen met je zorgverleners en vertel hen over de veranderingen.' },
      ],
    },
    final: {
      title: 'Alles begint met een gesprek',
      text: '30 minuten, gratis, online. Vertel Dolly waar je nu staat en waar je naartoe wilt, en ga weg met je eerste stap, wat je ook beslist.',
      wa: 'Liever eerst schrijven?',
      waLink: 'Stuur Dolly een WhatsApp',
    },
  },
};
