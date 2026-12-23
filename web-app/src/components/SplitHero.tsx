import React from 'react';
import WhatsAppGate, { type GateLocale } from './WhatsAppGate';
import { GardenHero, type GardenPhoto } from '@/components/garden/GardenPlan';
import type { PlanName } from '@/components/garden/plans';
import './partners.css';

interface SplitHeroProps {
  /** "Parcerias para Hotéis": the part after "para" is shown big, so a visitor knows at a glance which programme this is. */
  eyebrow: string;
  title: string;
  intro: string;
  /** In the order of the plan's photo beds: the scene first, then the smaller ones. */
  photos: GardenPhoto[];
  desk?: PlanName;
  phone?: PlanName;
  regionNote?: string;
  ctaHref: string;
  ctaLabel: string;
  /** Saved with the lead when the CTA is a WhatsApp link (see WhatsAppGate). */
  ctaTopic?: string;
  /** Language of the WhatsApp gate's own text. */
  ctaLocale?: GateLocale;
}

/** The opening of every partner page: the programme's name, its promise and one button, beside a garden of photos. */
export default function SplitHero({
  eyebrow, title, intro, photos, desk = 'portraitDesk', phone = 'portraitPhone', regionNote, ctaHref, ctaLabel, ctaTopic, ctaLocale,
}: SplitHeroProps) {
  const m = eyebrow.match(/^(Parcerias para|Partnerships for)\s+(.+)$/i);
  return (
    <GardenHero
      kicker={m ? m[1] : <>&nbsp;</>}
      title={<><span className="pt-cat">{m ? m[2] : eyebrow}</span> <span className="pt-line">{title}</span></>}
      text={intro} desk={desk} phone={phone} photos={photos}
    >
      {regionNote && <p className="pt-region">{regionNote}</p>}
      <div className="gh-actions">
        {/* "#ser-parceiro" jumps to the form on the same page; anything else is a WhatsApp link behind the gate. */}
        {ctaHref.startsWith('#') ? (
          <a href={ctaHref} className="gd-btn gd-btn--gold">{ctaLabel}</a>
        ) : (
          <WhatsAppGate href={ctaHref} topic={ctaTopic || eyebrow} tags={['parceiro']} locale={ctaLocale} className="gd-btn gd-btn--gold">
            {ctaLabel}
          </WhatsAppGate>
        )}
      </div>
    </GardenHero>
  );
}
