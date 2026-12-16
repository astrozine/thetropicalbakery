import { DELIVERY_ZONES } from '@/lib/deliveryZones';

/**
 * Dolly's Christmas 2026 Minty Noël tree (from her "Menu de Natal" PDF, sent 2026-12-15).
 * Everything the page /natal promises lives here: change a line and the page follows.
 * Product words: desire only. Never "sem açúcar", "sem glúten" or diet/health claims.
 */
export const MINTY = {
  name: 'Minty Noël',
  subtitle: 'Bombom gelado de chocolate & menta',
  priceBRL: 69,
  /** Last day to order (YYYY-MM-DD, São Paulo time). After it the page shows "encomendas encerradas". */
  orderBy: '2026-12-18',
  orderByText: 'sexta, 18/12',
  lastHandoverText: 'terça, 22/12',
  size: '26 cm',
  maxPerOrder: 6,
  /** Dolly's v10 video (9:16, 24 s). Hosted in Supabase storage, never in the repo (CLAUDE.md: no big files). */
  video: {
    src: 'https://ghmzsxaesegxmtxzdrlx.supabase.co/storage/v1/object/public/uploads/natal/minty-noel-v10.mp4',
    poster: 'https://ghmzsxaesegxmtxzdrlx.supabase.co/storage/v1/object/public/uploads/natal/minty-noel-v10-poster.jpg',
  },
  photos: {
    inside: '/natal/minty-por-dentro.jpg',
    pair: '/natal/minty-duas.jpg',
    side: '/natal/minty-lado.jpg',
  },
} as const;

/** Pickup at the kitchen in Itamambuca is free; delivery uses the site's usual zone fees (no Paraty for this). */
export const MINTY_HANDOVER = [
  { id: 'retirada', label: 'Retirar em Itamambuca', detail: 'Grátis · na casa da Dolly', fee: 0 },
  // Short names so all four fit a phone screen; fees from DELIVERY_ZONES.
  ...([
    ['zone1', 'Entrega em Itamambuca', 'Grátis'],
    ['zone2', 'Entrega perto', 'Félix, Prumirim, Vermelha, Perequê-Açu'],
    ['zone3', 'Entrega em Ubatuba', 'Centro, Praia Grande, Puruba, Ubatumirim'],
  ] as const).map(([id, label, where]) => {
    const fee = DELIVERY_ZONES.find(z => z.id === id)?.fee ?? 0;
    return { id, label: fee ? `${label} · R$ ${fee}` : label, detail: where, fee };
  }),
];
