/**
 * The always-on rules: what the scheduler watches, and what it sends when it
 * sees it.
 *
 * Pure definitions, no database and no server-only imports, so the admin page
 * can render the list and the cron route can act on it from the same source.
 * The row in `email_automations` (migration 26) holds only the knobs and the
 * on/off switch; everything a person reads lives here.
 *
 * Adding a rule: add it here, give it a branch in automations.ts, and add a
 * row to the seed in migration_26_email_scheduler.sql.
 */

export type AutomationKnob = 'threshold' | 'offsetDays';

export interface AutomationDef {
  /** Also the primary key in email_automations. */
  id: string;
  name: string;
  emoji: string;
  /** Which campaign it sends (src/lib/email/campaigns.ts). */
  campaignId: string;
  /** What has to happen for it to fire, in the admin's words. */
  watches: string;
  /** What the customer ends up getting. */
  sends: string;
  /** Which knobs this rule actually uses. */
  knobs: AutomationKnob[];
  /** Label for each knob, because "5" alone means nothing. */
  knobLabel: Partial<Record<AutomationKnob, string>>;
}

export const AUTOMATIONS: AutomationDef[] = [
  {
    id: 'box-live',
    name: 'Caixa nova entrou no ar',
    emoji: '📦',
    campaignId: 'box-live',
    watches: 'Uma caixa fica ativa e disponível para pedido (inclusive quando a data de abertura chega).',
    sends: 'Anuncia a edição, com os doces que vão dentro, para todo mundo que quer saber das caixas — inclusive quem está na fila de espera.',
    knobs: [],
    knobLabel: {},
  },
  {
    id: 'box-last-chance',
    name: 'Últimas caixas',
    emoji: '⏳',
    campaignId: 'box-last-chance',
    watches: 'O estoque de uma caixa cai até o número que você escolher, e ainda não esgotou.',
    sends: 'Um empurrãozinho dizendo quantas restam.',
    knobs: ['threshold'],
    knobLabel: { threshold: 'Avisar quando restarem' },
  },
  {
    id: 'delivery-dates',
    name: 'Novas datas de entrega',
    emoji: '📅',
    campaignId: 'delivery-dates',
    watches: 'Abrem dias de entrega que ninguém foi avisado ainda (as mesmas datas do botão em Admin › Calendário).',
    sends: 'Avisa as datas novas e marca elas como avisadas, para não repetir.',
    knobs: [],
    knobLabel: {},
  },
  {
    id: 'subscriber-delivery',
    name: 'Lembrete de entrega (assinantes)',
    emoji: '🔁',
    campaignId: 'subscriber-delivery',
    watches: 'Falta o número de dias que você escolher para um dia de entrega aberto.',
    sends: 'Um lembrete carinhoso só para quem assina, com a data da entrega.',
    knobs: ['offsetDays'],
    knobLabel: { offsetDays: 'Avisar quantos dias antes' },
  },
  {
    id: 'brunch-reminder',
    name: 'Lembrete do brunch',
    emoji: '🔔',
    campaignId: 'brunch-reminder',
    watches: 'Falta o número de dias que você escolher para um brunch (e, de novo, na véspera).',
    sends: 'Só para quem pagou o ingresso daquele brunch: data, lugar e o link da sala com o endereço e o grupo.',
    knobs: ['offsetDays'],
    knobLabel: { offsetDays: 'Avisar quantos dias antes' },
  },
  {
    id: 'brunch-chat-digest',
    name: 'Resumo do grupo do brunch',
    emoji: '💬',
    campaignId: 'brunch-chat-digest',
    watches: 'Teve mensagem nova no grupo de um brunch nas últimas 24 horas.',
    sends: 'Um resumo por dia para as convidadas daquele brunch, com as últimas mensagens e quem chegou.',
    knobs: [],
    knobLabel: {},
  },
  {
    id: 'brunch-followup',
    name: 'Depois do brunch',
    emoji: '💛',
    campaignId: 'brunch-followup',
    watches: 'Passaram os dias que você escolher desde um brunch.',
    sends: 'Obrigada, o grupo continua, e até quando o ingresso vira crédito na assinatura anual.',
    knobs: ['offsetDays'],
    knobLabel: { offsetDays: 'Quantos dias depois' },
  },
  {
    id: 'brunch-last-seats',
    name: 'Últimos lugares no brunch',
    emoji: '⏳',
    campaignId: 'brunch-last-seats',
    watches: 'Os lugares de um brunch caem até o número que você escolher, e ainda não lotou.',
    sends: 'Um empurrãozinho para a lista (menos para quem já tem ingresso).',
    knobs: ['threshold'],
    knobLabel: { threshold: 'Avisar quando restarem' },
  },
  {
    id: 'receitas-sequencia',
    name: 'Receitas grátis: sequência de e-mails',
    emoji: '🍓',
    campaignId: 'receitas-d1',
    watches: 'Alguém baixou as receitas grátis (/receitas, /free-recipes) há 1, 3, 5, 7 ou 9 dias.',
    sends: 'Dia 1 dicas para fazer · dia 3 criança enjoa rápido: as outras 5 receitas do livro · dia 5 o livro pelo preço de boas-vindas (2 dias) · dia 7 último dia · dia 9 o convite para cozinhar com a Dolly: quem está em Ubatuba/Paraty recebe a aula, os eventos e o coaching; quem está longe, a aula quando vier, o retiro e o coaching online. Quem já comprou o livro não recebe as ofertas.',
    knobs: [],
    knobLabel: {},
  },
  {
    id: 'livro-sequencia',
    name: 'Quem comprou o Sweet Escape: 3 e-mails',
    emoji: '📖',
    campaignId: 'livro-d1',
    watches: 'Alguém comprou o Sweet Escape no site (o e-mail "seu livro está pronto" saiu) há 1, 3 ou 7 dias.',
    sends: 'Dia 1 comece por uma receita só (sem venda) · dia 3 o jeito da Dolly em três regras e a conversa grátis de 30 minutos · dia 7 além dos doces: o coaching, e a aula ou o retiro para quem vier a Ubatuba. Quem já marcou a conversa recebe o link do coaching no lugar. Compras na Amazon não entram (a Amazon não passa o e-mail).',
    knobs: [],
    knobLabel: {},
  },
  {
    id: 'carta-pedido',
    name: 'Pedir a carta de domingo à Dolly',
    emoji: '✍️',
    campaignId: 'carta-pedido',
    watches: 'Toda quinta-feira.',
    sends: 'Um e-mail só para a Dolly, em inglês, com o link (sem login) para mandar fotos e algumas linhas da semana. Quando ela manda, a carta fica agendada sozinha para domingo 9h, para a lista toda, cada pessoa na sua língua, e vocês recebem um aviso (dá para cancelar em Agendamento). Sábado ao meio-dia, se nada chegou, vocês recebem um lembrete.',
    knobs: [],
    knobLabel: {},
  },
];

export const automationById = (id: string) => AUTOMATIONS.find(a => a.id === id);

/** The row shape in `email_automations`. */
export interface AutomationRow {
  id: string;
  enabled: boolean;
  threshold: number | null;
  offset_days: number | null;
  send_hour: number;
  last_run_at: string | null;
  last_result: string | null;
}
