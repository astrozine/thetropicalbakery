/**
 * Dolly's post-Christmas workshop in São Paulo, Saturday Dec 26, 2026 (Dolly's brief, sent by Andrew 2026-12-08).
 * Everything the page /sp promises lives here: change a line and the page follows.
 * The two recipes are the ones Dolly teaches: do not add items or change ingredients without her.
 */
/**
 * Cancelled (Andrew, 2026-12-23): the cards on the home page and /cursos are hidden and /sp sends people to /cursos, so
 * nobody can book it. For a next São Paulo date: change the facts below and set this to true.
 */
export const SP_WORKSHOP_ON: boolean = false;

export const SP_WORKSHOP = {
  /** YYYY-MM-DD */
  date: '2026-12-26',
  dateShort: 'Sáb, 26/12',
  dateLong: 'sábado, 26 de dezembro',
  start: '14h',
  end: '17h',
  hours: 3,
  priceBRL: 380,
  maxPeople: 15,
  /** Change by hand as people pay (Dolly tells Andrew). 0 shows "Turma lotada". */
  spotsLeft: 15,
  /** Most seats one booking can take, so one person can't block the whole class unpaid. */
  maxPerBooking: 6,
  title: 'Oficina pós-Natal de doces veganos',
  enquiry: 'Oficina pós-Natal São Paulo, sáb 26/12, 14h-17h (Vila Mariana)',
  address: 'Rua Dona Carolina, 111, casa 1',
  district: 'Vila Mariana, São Paulo - SP',
  addressNote: 'Fica dentro de uma vila: é a casa de tijolinhos.',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Rua Dona Carolina, 111, Vila Mariana, São Paulo - SP'),
  heroImage: '/sp/hero-maracuja.jpg',
  recipes: [
    {
      team: 'Turma do Maracujá',
      name: 'Cheesecake de maracujá com castanha de caju',
      text: 'Recheio cremoso de maracujá e caju sobre uma base de avelã tostada com tâmaras, decorado com discos crocantes de chocolate branco e avelã. A estrela da mesa.',
      image: '/sp/receita-maracuja.jpg',
    },
    {
      team: 'Turma do Chocolate',
      name: 'Tartelettes de mousse de chocolate',
      text: 'Massinha assada de amêndoas e baunilha, recheada com uma mousse de chocolate sedosa feita com tofu. Para quem não abre mão de chocolate.',
      image: '/sp/receita-chocolate.jpg',
    },
  ],
} as const;

export const spTotalBRL = (people: number) => people * SP_WORKSHOP.priceBRL;
