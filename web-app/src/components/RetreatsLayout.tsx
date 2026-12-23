'use client';

import React, { useState, useEffect } from 'react';
import GardenPlan, { GardenEdge, GardenEnd, GardenHero } from '@/components/garden/GardenPlan';
import CrmRegistrationModal from '@/components/CrmRegistrationModal';
import RetreatPricingCalculator from '@/components/RetreatPricingCalculator';
import MobileBuyBar from '@/components/MobileBuyBar';
import RoomsAccordion from '@/components/RoomsAccordion';
import RetreatStay from '@/components/RetreatStay';
import { supabase } from '@/lib/supabase';

export interface RetreatsLayoutProps {
  /** The language of every section on the page (Portuguese by default). English/Spanish visitors also get an approximate USD/EUR line under the retreat calculator's total. */
  locale?: 'pt' | 'en' | 'es';
  texts: {
    whatsappMessage: string;
    hero: {
      location: string;
      title: React.ReactNode;
      description: string;
      cta: string;
    };
    suites: {
      subtitle: string;
      title: string;
      description: string;
      penthouse: { capacity: string; title: string; description: string; cta: string };
      bigSuite: { capacity: string; title: string; description: string; cta: string };
      smallSuite: { capacity: string; title: string; description: string; cta: string };
    };
  }
}

/** Photos of the place, in the order of the garden plan's beds. */
const PLACE = [
  { src: '/retreats/Palmtrees frog view.webp', alt: '', w: 1080 as const },
  { src: '/retreats/Surfer girl.webp', alt: '' },
  { src: '/retreats/Kolibrie.webp', alt: '' },
  { src: '/retreats/Evening shot Itamabuca beach.webp', alt: '' },
  { src: '/retreats/Wave.webp', alt: '' },
];

/** How far things are from the house, under the words of the hero. */
const NEARBY = {
  pt: {
    beach: { num: '100 m', label: 'da casa até a areia de Itamambuca', extra: 'Aulas de surfe à parte' },
    island: { num: '15–20 min', label: 'de carro da casa · Ilha do Prumirim' },
    waterfall: { num: '15–20 min', label: 'de carro da casa · Cachoeira do Prumirim' },
  },
  en: {
    beach: { num: '100 m', label: 'from the house to the sand at Itamambuca', extra: 'Surf classes as an add-on' },
    island: { num: '15–20 min', label: 'by car from the house · Prumirim Island' },
    waterfall: { num: '15–20 min', label: 'by car from the house · Prumirim Waterfall' },
  },
  es: {
    beach: { num: '100 m', label: 'de la casa a la arena de Itamambuca', extra: 'Clases de surf aparte' },
    island: { num: '15–20 min', label: 'en auto desde la casa · Isla de Prumirim' },
    waterfall: { num: '15–20 min', label: 'en auto desde la casa · Cascada de Prumirim' },
  },
} as const;

/** The page's own words that don't come in through `texts`: image descriptions, the package heading, the phone bar. */
const PAGE_COPY = {
  pt: {
    altCoast: 'Praia de Itamambuca vista do alto',
    altIsland: 'Ilha do Prumirim',
    altWoman: 'Mulher relaxando na piscina natural da Cachoeira do Prumirim',
    altWaterfall: 'Cachoeira do Prumirim, Ubatuba',
    altTreats: 'Criações da Tropical Bakery',
    packageEyebrow: 'Reserva Fora do Airbnb',
    packageTitle: 'O Pacote Completo, Não Só a Estadia',
    heroInterest: 'Retiro Tropical',
    finalInterest: 'Retiro Geral',
    barPrice: 'Seu retiro',
    barNote: 'quarto + experiência',
    barLabel: 'Ver preços',
  },
  en: {
    altCoast: 'Itamambuca beach from above',
    altIsland: 'Prumirim Island',
    altWoman: 'A woman relaxing in the natural pool at Prumirim Waterfall',
    altWaterfall: 'Prumirim Waterfall, Ubatuba',
    altTreats: 'Treats from The Tropical Bakery',
    packageEyebrow: 'Booking Outside Airbnb',
    packageTitle: 'The Whole Package, Not Just the Stay',
    heroInterest: 'Tropical Retreat',
    finalInterest: 'General Retreat',
    barPrice: 'Your stay',
    barNote: 'room + experience',
    barLabel: 'See prices',
  },
  es: {
    altCoast: 'La playa de Itamambuca vista desde arriba',
    altIsland: 'Isla de Prumirim',
    altWoman: 'Mujer relajándose en la piscina natural de la Cascada de Prumirim',
    altWaterfall: 'Cascada de Prumirim, Ubatuba',
    altTreats: 'Creaciones de The Tropical Bakery',
    packageEyebrow: 'Reserva Fuera de Airbnb',
    packageTitle: 'El Paquete Completo, No Solo la Estadía',
    heroInterest: 'Retiro Tropical',
    finalInterest: 'Retiro General',
    barPrice: 'Tu estadía',
    barNote: 'habitación + experiencia',
    barLabel: 'Ver precios',
  },
};

export default function RetreatsLayout({ texts, locale = 'pt' }: RetreatsLayoutProps) {
  const nearby = NEARBY[locale];
  const copy = PAGE_COPY[locale] ?? PAGE_COPY.pt;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInterest, setSelectedInterest] = useState('');
  const [roomImages, setRoomImages] = useState<{ [key: string]: string }>({
    penthouse: '/retreats/Room with open ripada door.jpg',
    big_suite: '/retreats/Room with open ripada door other angle.webp',
    small_suite: '/retreats/Room shot with view on window and plants.webp'
  });

  useEffect(() => {
    const fetchImages = async () => {
      const { data } = await supabase.from('retreat_rooms').select('id, image_url');
      if (data) {
        const newImages = { ...roomImages };
        data.forEach(room => {
          if (room.image_url) newImages[room.id] = room.image_url;
        });
        setRoomImages(newImages);
      }
    };
    fetchImages();
  }, []);
  
  const WHATSAPP_NUMBER = "5511932119196";
  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texts.whatsappMessage)}`;

  return (
    <main style={{ minHeight: '100vh' }}>

      {/* The beach from above is the big bed of the garden; the three distances sit under the words. */}
      <GardenHero
        kicker={texts.hero.location}
        title={texts.hero.title}
        text={texts.hero.description}
        desk="coastDesk" phone="coastPhone"
        photos={[
          { src: '/retreats/real-itamambuca-coast.jpg', alt: copy.altCoast, pos: '55% 60%', w: 1080 },
          { src: '/retreats/real-prumirim-island.jpg', alt: copy.altIsland, pos: '50% 55%' },
          { src: '/menu-items/1000215018.jpg', alt: copy.altTreats, pos: '50% 40%' },
        ]}
      >
        <div className="gh-actions">
          <button
            type="button"
            onClick={() => { setSelectedInterest(typeof texts.hero.title === 'string' ? texts.hero.title : copy.heroInterest); setIsModalOpen(true); }}
            className="gd-btn gd-btn--gold"
          >
            {texts.hero.cta}
          </button>
        </div>
        <dl className="rh-near">
          <div><dt>{nearby.beach.num}</dt><dd>{nearby.beach.label}. {nearby.beach.extra}.</dd></div>
          <div><dt>{nearby.island.num}</dt><dd>{nearby.island.label}</dd></div>
        </dl>
      </GardenHero>
      <style>{`
        .rh-near { display: grid; gap: 0.9rem 1.8rem; margin: 1.7rem 0 0; }
        .rh-near dt { font-family: var(--font-heading); font-size: 1.7rem; line-height: 1.1; color: #f0cf6a; }
        .rh-near dd { margin: 0.2rem 0 0; color: #eadfcb; font-size: 1.05rem; line-height: 1.4; }
        @media (min-width: 1000px) { .rh-near { grid-template-columns: 1fr 1fr; } }
      `}</style>

      <RetreatStay part="intro" locale={locale} whatsappHref={whatsappLink} />


      {/* Suites Section */}
      <GardenEdge from="#f3e9d6" band="#6f8f4e" to="#faf5ec" shape="b" />
      <section id="quartos" className="rs rs--cream" style={{ scrollMarginTop: '4.5rem' }}>
        <div className="rs__wrap">
          <p className="gd-kicker">{texts.suites.subtitle}</p>
          <h2 className="gd-h2">{texts.suites.title}</h2>
          <p className="gd-lead" style={{ marginBottom: '2rem' }}>{texts.suites.description}</p>
          <RoomsAccordion locale={locale} onInquire={(name) => { setSelectedInterest(name); setIsModalOpen(true); }} />
        </div>
      </section>


      {/* Pricing Calculator */}
      <GardenEdge from="#faf5ec" band="#ee8c9c" to="#1e5d54" shape="b" />
      <section style={{ padding: 'clamp(1.5rem, 4vw, 3.5rem) 1.25rem', background: '#1e5d54' }}>
        <RetreatStay part="price" locale={locale} whatsappHref={whatsappLink} />
        <div id="pacote"><RetreatPricingCalculator whatsappNumber={WHATSAPP_NUMBER} locale={locale} /></div>
      </section>

      {/* Photos of the place: one garden plan */}
      <GardenEdge from="#1e5d54" band="#e2b04a" to="#2a1a12" shape="c" />
      <section style={{ background: '#2a1a12', padding: '0.5rem 0' }}>
        <div className="rs__wrap" style={{ padding: '0 1.25rem' }}>
          <GardenPlan plan="boxesDesk" photos={PLACE} className="gp-desk" />
          <GardenPlan plan="boxesPhone" photos={PLACE} className="gp-phone" />
        </div>
      </section>
      <GardenEdge from="#2a1a12" band="#1e5d54" to="#faf5ec" shape="a" />

      <RetreatStay part="after" locale={locale} whatsappHref={whatsappLink} />
      {/* Portuguese and English are followed by the events strip, which closes the page itself (GlobalMenuTeaser). */}
      {locale === 'es' && <GardenEnd from="#faf5ec" band="#ee8c9c" />}


      <CrmRegistrationModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        interestType="retiro"
        specificInterest={selectedInterest}
        locale={locale}
      />
      {/* Phones only: the package builder sat fourteen screens down, so the way
          in rides along instead. */}
      <MobileBuyBar
        kicker="Itamambuca"
        price={copy.barPrice}
        note={copy.barNote}
        label={copy.barLabel}
        targetId="#pacote"
      />

    </main>
  );
}
