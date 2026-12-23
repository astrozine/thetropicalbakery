import React from 'react';
import SplitHero from '@/components/SplitHero';
import PartnerApply from '@/components/PartnerApply';
import { PartnerBeds, PartnerWhy } from '@/components/B2BPageLayout';
import WhatsAppGate from '@/components/WhatsAppGate';
import { GardenEdge } from '@/components/garden/GardenPlan';

const OFFERINGS = [
  {
    title: 'Hospedagem em Itamambuca',
    description: "A Salt n' Paradise tem 3 suítes que acomodam confortavelmente até 11 pessoas — a casa inteira, só para o seu grupo.",
    link: { href: '/retreats', label: 'Ver a casa' },
  },
  {
    title: 'Cursos de Confeitaria Saudável',
    description: 'Workshops práticos de confeitaria vegana e sem trigo, perfeitos para incluir num retiro de bem-estar ou numa imersão gastronômica.',
    link: { href: '/cursos', label: 'Ver os cursos' },
  },
  {
    title: 'Caixa de Degustação Durante a Estadia',
    description: 'Seu grupo recebe uma caixa de degustação semanal durante o período de hospedagem — uma mordida da rotina de quem mora aqui.',
    link: { href: '/assinatura', label: 'Ver a assinatura' },
  },
  {
    title: 'Café da Manhã Sob Encomenda',
    description: 'Café da manhã artesanal entregue todos os dias da estadia, sem que o grupo precise sair para procurar comida.',
    link: { href: '/caixas', label: 'Ver opções' },
  },
  {
    title: 'Doces para Ocasiões Especiais',
    description: 'Aniversário, encerramento de retiro, despedida de grupo — criamos algo à altura do momento.',
    link: { href: '/menu', label: 'Ver o menu de eventos' },
  },
];

const WHATSAPP = 'https://wa.me/5511932119196?text=Ol%C3%A1%21%20Tenho%20interesse%20em%20organizar%20um%20grupo%20para%20os%20Retiros%20da%20Tropical%20Bakery.';

export default function TravelManagersPage() {
  return (
    <main className="pt">
      <SplitHero
        eyebrow="Organizadores & Travel Managers"
        title="Um Pacote Completo para o Grupo que Você Organiza"
        intro="Você tem um grupo interessado em saúde, yoga e natureza? Monte um retiro em Itamambuca com hospedagem, cursos, comida e experiências — tudo através de uma única parceria, com comissão para você."
        desk="coastDesk" phone="coastPhone"
        photos={[
          { src: '/retreats/real-itamambuca-aerial.jpg', alt: 'Itamambuca vista do alto', w: 1200 },
          { src: '/retreats/Beach shot Itamambuca.webp', alt: 'Praia de Itamambuca' },
          { src: '/retreats/Room with open ripada door.jpg', alt: 'Acomodações' },
        ]}
        ctaHref={WHATSAPP}
        ctaLabel="Falar com o Comercial"
      />

      <section className="pt-sec">
        <div className="pt-wrap">
          <div className="pt-head">
            <h2 className="gd-h2">Tudo o Que Você Pode Incluir no Pacote</h2>
            <p className="gd-lead">Monte o retiro do seu jeito — combine o que fizer sentido para o seu grupo.</p>
          </div>
          <PartnerBeds items={OFFERINGS} />
        </div>
      </section>

      <PartnerWhy
        heading="Como Funciona a Parceria?"
        text="Se você é instrutora de yoga, guia turística, ou simplesmente a pessoa que organiza as viagens do seu grupo (especialmente da Argentina!), montamos o pacote junto com você e cuidamos de toda a parte gastronômica."
        lines={[
          <><strong>Pacote sob medida:</strong> combine hospedagem, cursos, assinatura e eventos especiais conforme o perfil do grupo.</>,
          <><strong>Comissionamento:</strong> receba uma porcentagem atrativa sobre o valor total do grupo que você organizar.</>,
          <><strong>Fácil de vender:</strong> uma experiência transformadora em Itamambuca (Ubatuba), muito procurada por grupos.</>,
        ]}
        photos={['/menu-items/Screenshot_20260810_135948_Photos.jpg', '/menu-items/20260620_163438.jpg', '/menu-items/1000231026_3b42196b4ea44c55b3834d9f1bf36302-2_17_2026_8_48_32_AM.webp', '/menu-items/Screenshot_20260708_144013_Gallery.jpg']}
        alt="Doce da Tropical Bakery"
      >
        <WhatsAppGate href={WHATSAPP} topic="Parceria: organizadores de grupos (retiros)" tags={['parceiro', 'retiros']} className="gd-btn gd-btn--gold">
          Falar com o Comercial
        </WhatsAppGate>
      </PartnerWhy>

      <PartnerApply defaultKind="outro" whatsappHref={WHATSAPP} />
      <GardenEdge from="#f3e9d6" band="#ee8c9c" to="#faf5ec" shape="b" />
    </main>
  );
}
