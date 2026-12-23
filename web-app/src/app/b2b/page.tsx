import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import WhatsAppGate from '@/components/WhatsAppGate';
import GardenPlan, { GardenEdge, GardenHero } from '@/components/garden/GardenPlan';
import '@/components/partners.css';

export const metadata: Metadata = {
  title: 'Todas as Parcerias | The Tropical Bakery',
  description:
    'Hotéis, pousadas, Airbnbs, restaurantes, padarias, barcos, estúdios de yoga, academias, spas, travel managers e afiliados — conheça todas as formas de crescer junto com a The Tropical Bakery em Itamambuca e Ubatuba.',
};

const PARTNERSHIPS = [
  {
    slug: '/b2b/hotels',
    eyebrow: 'Hospedagem · Premium',
    title: 'Hotéis',
    tagline:
      'Uma The Tropical Bakery dentro do seu hotel — welcome box esperando no quarto, mini-fridge de exposição, café da manhã artesanal e pedido por QR code. Receita extra sem esforço da sua equipe.',
    image: '/assets/realistic_hotel.jpg',
    treat: '/b2b-hero/treat-1.jpg',
    tags: ['Welcome Box', 'Mini Fridge', 'Café da Manhã', 'QR Code'],
  },
  {
    slug: '/b2b/pousadas',
    eyebrow: 'Hospedagem · Boutique',
    title: 'Pousadas',
    tagline:
      'Uma welcome box na suíte, um café da manhã inesquecível que vira avaliação 5 estrelas, ou uma mini-loja que se paga sozinha. Ideal para quem já oferece hospitalidade de verdade.',
    image: '/assets/glamorous_pousada_1789884603550.jpg',
    treat: '/b2b-hero/treat-9.jpg',
    tags: ['Welcome Box', 'Mini Fridge', 'Café da Manhã', 'QR Code'],
  },
  {
    slug: '/b2b/airbnbs',
    eyebrow: 'Temporada · Itamambuca',
    title: 'Airbnbs',
    tagline:
      'Uma casa em Itamambuca, Félix ou Prumirim já vende o paraíso — a gente entrega a parte gastronômica que faz o hóspede comentar na review.',
    image: '/assets/airbnb_breakfast_tray_1789884624300.jpg',
    treat: '/b2b-hero/treat-8.jpg',
    tags: ['Café Artesanal', 'Entrega na Porta', 'QR Code'],
  },
  {
    slug: '/b2b/restaurants',
    eyebrow: 'Food Service · Atacado',
    title: 'Restaurantes',
    tagline:
      'Sobremesas com a cara do seu restaurante, 100% veganas e sem trigo. A Dolly cria, você recebe pronto — sua equipe só finaliza o prato.',
    image: '/assets/tropical_restaurant_vegan_1789884909542.jpg',
    treat: '/b2b-hero/treat-3.jpg',
    tags: ['Cardápio Personalizado', 'Entrega Sob Demanda', 'Sem Trigo'],
  },
  {
    slug: '/b2b/bakeries',
    eyebrow: 'Varejo · Vitrine Inclusiva',
    title: 'Padarias',
    tagline:
      'Expanda sua vitrine com opções veganas e sem trigo sem sobrecarregar sua produção. Atenda quem hoje sai de mãos vazias.',
    image: '/assets/realistic_bakery.jpg',
    treat: '/b2b-hero/treat-4.jpg',
    tags: ['Criação Personalizada', 'Pronto para Vender', 'Nada Entra na Sua Cozinha'],
  },
  {
    slug: '/b2b/barcos',
    eyebrow: 'Náutica · Ubatuba e Paraty',
    title: 'Barcos e Marinas',
    tagline:
      'Um presente a bordo que o cliente lembra: caixas de doces finos entregues no píer antes do passeio, para charters, marinas e agências.',
    image: '/assets/boat_deck_box.jpg',
    treat: '/box1.jpg',
    tags: ['Kit a Bordo', 'Entrega no Píer', 'Comissão'],
  },
  {
    slug: '/b2b/bem-estar',
    eyebrow: 'Bem-Estar · Yoga, Pilates, Academias e Spas',
    title: 'Yoga, Academias e Spas',
    tagline:
      'Um doce que combina com quem se cuida: 100% vegetal, sem trigo e adoçado com frutas, entregue para depois da aula, em welcome boxes de retiros e spa days.',
    image: '/assets/wellness_street_table.jpg',
    treat: '/b2b-hero/treat-5.jpg',
    tags: ['Depois da Aula', 'Welcome Box', 'Retiros e Spa Day'],
  },
  {
    slug: '/b2b/travel-managers',
    eyebrow: 'Pacotes de Retiro · Comissão',
    title: 'Travel Managers',
    tagline:
      'Monte um retiro completo em Itamambuca — hospedagem, cursos, assinatura e experiências — com comissão para você. Tudo em uma só parceria.',
    image: '/retreats/real-itamambuca-aerial.jpg',
    treat: '/retreats/Room with open ripada door.jpg',
    tags: ['Pacote Sob Medida', 'Comissionamento', 'Yoga & Bem-Estar'],
  },
  {
    slug: '/b2b/affiliates',
    eyebrow: 'Digital · Indicação',
    title: 'Afiliados',
    tagline:
      'Você indica, a gente entrega, você ganha. Um código exclusivo, comissão por caixa vendida e descontos para quem você indica.',
    image: '/assets/brazilian_beach_bakery_1789884714986.jpg',
    treat: '/b2b-hero/treat-6.jpg',
    tags: ['Código Exclusivo', 'Comissão por Venda', 'Desconto para Indicados'],
  },
];

/** Short names for the jump links in the hero; the ids are the programmes' own slugs. */
const JUMP = [['Hotéis', 'hotels'], ['Pousadas', 'pousadas'], ['Airbnbs', 'airbnbs'], ['Restaurantes', 'restaurants'], ['Padarias', 'bakeries'],
  ['Barcos', 'barcos'], ['Yoga e Spas', 'bem-estar'], ['Travel Managers', 'travel-managers'], ['Afiliados', 'affiliates']] as const;

/** Each scene grows in its own bed. A flipped card's photo sits on the right, so its treat turns inwards. */
const BEDS = ['pairA', 'pairB', 'pairC', 'pairD'] as const;

/** Three programmes per ground: linen, sand, linen, with a winding border where the ground changes. */
const GROUNDS = [
  { bg: '#faf5ec', edge: { band: '#ee8c9c', shape: 'a' as const } },
  { bg: '#f3e9d6', edge: { band: '#e2b04a', shape: 'c' as const } },
  { bg: '#faf5ec', edge: { band: '#ee8c9c', shape: 'b' as const } },
];

export default function TodasAsParcerias() {
  return (
    <main className="pt">
      <GardenHero
        kicker="Programa de Parceria B2B"
        title="Todas as Parcerias"
        text="Do hotel de beira-mar ao afiliado digital — crescer junto com a The Tropical Bakery cabe em muitos formatos. Conheça cada um e descubra qual é o seu."
        desk="heroDesk" phone="coastPhone"
        photos={[
          { src: '/assets/realistic_hotel.jpg', alt: 'Café da manhã num hotel de beira-mar', w: 1080 },
          { src: '/assets/boat_deck_box.jpg', alt: 'Caixa de doces no convés de um barco' },
          { src: '/b2b-hero/treat-1.jpg', alt: 'Fatia de torta da Dolly' },
          { src: '/assets/wellness_pilates_door.jpg', alt: 'Doces na porta de um estúdio de pilates' },
        ]}
      >
        <ul className="pt-jump">
          {JUMP.map(([t, id]) => <li key={id}><a href={`#${id}`}>{t}</a></li>)}
        </ul>
      </GardenHero>

      {GROUNDS.map((g, n) => (
        <React.Fragment key={n}>
          <section className="pt-sec" style={{ background: g.bg }}>
            <div className="pt-wrap">
              {PARTNERSHIPS.slice(n * 3, n * 3 + 3).map((p, k) => {
                const i = n * 3 + k;
                return (
                  <article key={p.slug} id={p.slug.split('/').pop()} className={`pt-prog${i % 2 ? ' pt-prog--flip' : ''}`}>
                    <GardenPlan plan={BEDS[i % 4]} photos={[{ src: p.image, alt: p.title, w: 1080 }, { src: p.treat, alt: '', w: 640 }]} />
                    <div>
                      <p className="gd-kicker">{p.eyebrow}</p>
                      <h2 className="gd-h2">{p.title}</h2>
                      <p>{p.tagline}</p>
                      <ul className="pt-tags">{p.tags.map(t => <li key={t}>{t}</li>)}</ul>
                      <Link href={p.slug} className="gd-btn gd-btn--ink">Conhecer a parceria</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <GardenEdge from={g.bg} band={g.edge.band} to={GROUNDS[n + 1]?.bg ?? '#1e5d54'} shape={g.edge.shape} />
        </React.Fragment>
      ))}

      <section className="pt-sec pt-teal">
        <div className="pt-wrap">
          <p className="gd-kicker gd-kicker--light">Não encontrou o seu perfil?</p>
          <h2 className="gd-h2 gd-h2--light">Fale com a Gente</h2>
          <p className="gd-lead gd-lead--light">
            Se você tem uma ideia de parceria que não está aqui — um hotel boutique fora da região,
            uma marca de lifestyle, um espaço de bem-estar — a Dolly adoraria ouvir.
          </p>
          <WhatsAppGate
            href="https://wa.me/5511932119196?text=Ol%C3%A1%2C%20tenho%20interesse%20em%20uma%20parceria%20com%20a%20The%20Tropical%20Bakery!"
            topic="Parceria: fale com a gente"
            tags={['parceiro']}
            className="gd-btn gd-btn--gold"
          >
            Falar com o Comercial no WhatsApp
          </WhatsAppGate>
        </div>
      </section>
      <GardenEdge from="#1e5d54" band="#e2b04a" to="#faf5ec" shape="c" />
    </main>
  );
}
