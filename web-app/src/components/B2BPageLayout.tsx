import React from 'react';
import Link from 'next/link';
import SplitHero from '@/components/SplitHero';
import PartnerApply from '@/components/PartnerApply';
import WhatsAppGate from '@/components/WhatsAppGate';
import GardenPlan, { GardenEdge } from '@/components/garden/GardenPlan';
import { PartnerKind } from '@/lib/portals';
import './partners.css';

export interface PartnershipOption {
  title: string;
  description: string;
  /** A line under the description, e.g. a suggested price. */
  note?: string;
  link?: { href: string; label: string };
}

interface B2BPageLayoutProps {
  eyebrow: string;
  title: string;
  intro: string;
  /** Scene photo (people at a hotel, restaurant...), the big bed of the hero's garden. */
  heroScene: string;
  /** Two treat photos in the smaller beds beside it. */
  heroTreats: string[];
  optionsHeading?: string;
  options: PartnershipOption[];
  whyChooseUs: string[];
  whatsappHref: string;
  whatsappLabel?: string;
  /** Dolly's treats, in the garden beside the reasons. The first four are shown. */
  galleryImages: string[];
  regionNote?: string;
  /** Which kind of partner this page is for, pre-picked in the application form. */
  partnerKind?: PartnerKind;
  /** When set, the hero and closing buttons jump to the partner form (with this label) instead of opening WhatsApp. */
  applyCta?: string;
  whyHeading?: string;
  /** 'en' for the hand-written English pages: the form and the WhatsApp gate follow. */
  locale?: 'pt' | 'en';
  /** Sections shown between the hero and the options. */
  beforeOptions?: React.ReactNode;
  /** Sections shown after the options, on the same linen ground. */
  children?: React.ReactNode;
}

/** The options as flat colour beds, numbered. Three sit side by side, anything else in pairs. */
export function PartnerBeds({ items }: { items: PartnershipOption[] }) {
  return (
    <div className={`pt-beds${items.length === 3 ? ' pt-beds--3' : ''}`}>
      {items.map((o, i) => (
        <div key={o.title} className="pt-bed">
          <span className="pt-bed__n" aria-hidden>{i + 1}</span>
          <h3>{o.title}</h3>
          <p>{o.description}</p>
          {o.note && <p className="pt-bed__note">{o.note}</p>}
          {o.link && <Link href={o.link.href} className="pt-bed__link">{o.link.label}</Link>}
        </div>
      ))}
    </div>
  );
}

/** The reasons, on teal, beside a garden of four treats. */
export function PartnerWhy({ heading, text, lines, photos, alt, children }: {
  heading: string; text?: string; lines: React.ReactNode[]; photos: string[]; alt: string; children: React.ReactNode;
}) {
  return (
    <>
      <GardenEdge from="#faf5ec" band="#ee8c9c" to="#1e5d54" shape="a" />
      <section className="pt-sec pt-sec--teal">
        <div className="pt-wrap pt-why">
          <div>
            <h2 className="gd-h2 gd-h2--light">{heading}</h2>
            {text && <p className="gd-lead gd-lead--light" style={{ marginBottom: '1.4rem' }}>{text}</p>}
            <ul className="pt-list">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
            {children}
          </div>
          <GardenPlan plan="heroPhone" photos={photos.slice(0, 4).map((src, i) => ({ src, alt: `${alt} ${i + 1}` }))} />
        </div>
      </section>
      <GardenEdge from="#1e5d54" band="#e2b04a" to="#f3e9d6" shape="c" />
    </>
  );
}

/** One premium programme, one page: every partner page shares this layout, so a hotel and a restaurant feel equally looked after. */
export default function B2BPageLayout({
  eyebrow, title, intro, heroScene, heroTreats, optionsHeading, options, whyChooseUs, whatsappHref, whatsappLabel, galleryImages,
  regionNote, partnerKind = 'outro', applyCta, whyHeading, locale = 'pt', beforeOptions, children,
}: B2BPageLayoutProps) {
  const en = locale === 'en';
  optionsHeading ??= en ? 'Ways to Partner' : 'Formas de Parceria';
  whatsappLabel ??= en ? 'Message our team on WhatsApp' : 'Falar com o Comercial no WhatsApp';
  whyHeading ??= en ? 'Why Partner With Us?' : 'Por Que Nos Escolher?';
  const treat = en ? 'A Tropical Bakery treat' : 'Doce da Tropical Bakery';
  return (
    <main className="pt">
      <SplitHero
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        photos={[{ src: heroScene, alt: title, w: 1080 }, ...heroTreats.map((src, i) => ({ src, alt: `${treat} ${i + 1}` }))]}
        regionNote={regionNote}
        ctaHref={applyCta ? '#ser-parceiro' : whatsappHref}
        ctaLabel={applyCta ?? whatsappLabel}
        ctaLocale={locale}
      />

      {beforeOptions}

      <section className="pt-sec">
        <div className="pt-wrap">
          <h2 className="gd-h2 pt-head">{optionsHeading}</h2>
          <PartnerBeds items={options} />
        </div>
      </section>

      {children}

      <PartnerWhy heading={whyHeading} lines={whyChooseUs} photos={galleryImages} alt={treat}>
        {applyCta ? (
          <a href="#ser-parceiro" className="gd-btn gd-btn--gold">{applyCta}</a>
        ) : (
          <WhatsAppGate href={whatsappHref} topic={eyebrow} tags={['parceiro']} locale={locale} className="gd-btn gd-btn--gold">
            {whatsappLabel}
          </WhatsAppGate>
        )}
      </PartnerWhy>

      <PartnerApply defaultKind={partnerKind} whatsappHref={whatsappHref} locale={locale} />
      <GardenEdge from="#f3e9d6" band="#ee8c9c" to="#faf5ec" shape="b" />
    </main>
  );
}
