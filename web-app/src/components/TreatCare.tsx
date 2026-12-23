import React from 'react';
import Link from 'next/link';
import { CARE_EN, CARE_PATH, CARE_PATH_EN, CARE_PT, CareStep, KITCHEN_FACTS_EN } from '@/lib/treatCare';
import { KitchenFacts } from '@/components/TreatInfo';
import { GardenEdge, GardenEnd, GardenHero } from '@/components/garden/GardenPlan';
import './partners.css';

/**
 * How to keep and serve the treats (wording in src/lib/treatCare.ts).
 * - <TreatCarePage />: the whole note, for /cuidados and /en/care (the QR code on the box card).
 * - <TreatCareCard />: the short version beside the box contents, on /assinatura and in Minha Conta.
 */

const body = '#594a42';
const gold = '#86651a';

/** One group of steps: its name on the left, the steps ruled in gold on the right. */
function Steps({ title, steps }: { title: string; steps: CareStep[] }) {
  return (
    <div className="pt-wrap pt-split">
      <h2 className="gd-h2">{title}</h2>
      <ul className="pt-rows">
        {steps.map(s => <li key={s.title} style={{ display: 'block' }}><b style={{ display: 'block', marginBottom: '0.3rem' }}>{s.title}</b>{s.text}</li>)}
      </ul>
    </div>
  );
}

const PHOTOS = [
  { src: '/box1.jpg', w: 750 as const },
  { src: '/menu-items/20250914_132214.jpg', w: 750 as const },
  { src: '/b2b-hero/treat-8.jpg', w: 750 as const },
];

export function TreatCarePage({ locale = 'pt' }: { locale?: 'pt' | 'en' }) {
  const en = locale === 'en';
  const c = en ? CARE_EN : CARE_PT;
  return (
    <main className="pt">
      <GardenHero kicker={c.eyebrow} title={c.title} text={c.intro} desk="portraitDesk" phone="bandPhone"
        photos={PHOTOS.map(p => ({ ...p, alt: en ? "Dolly's treats" : 'Doces da Dolly' }))} />
      <section className="pt-sec"><Steps title={c.storeTitle} steps={c.store} /></section>
      <GardenEdge from="#faf5ec" band="#ee8c9c" to="#f3e9d6" shape="a" />
      <section className="pt-sec pt-sec--sand"><Steps title={c.serveTitle} steps={c.serve} /></section>
      <GardenEdge from="#f3e9d6" band="#e2b04a" to="#faf5ec" shape="c" />
      <section className="pt-sec">
        <div className="pt-wrap pt-split">
          <h2 className="gd-h2">{c.ingredientsTitle}</h2>
          <div>
            {en ? (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.7rem' }}>
                {KITCHEN_FACTS_EN.map(f => (
                  <li key={f.text} style={{ display: 'flex', gap: '0.55rem', alignItems: 'baseline', color: body, fontSize: '1.06rem', lineHeight: 1.6 }}>
                    <span aria-hidden style={{ flexShrink: 0 }}>{f.emoji}</span><span>{f.text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <KitchenFacts style={{ fontSize: '1.06rem' }} />
            )}
            <p style={{ margin: '2rem 0 1rem', fontFamily: 'var(--font-heading)', fontStyle: 'italic', color: '#1e5d54', fontSize: '1.5rem', lineHeight: 1.35 }}>{c.closing}</p>
            <Link href={en ? CARE_PATH : CARE_PATH_EN} style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', color: gold, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '5px' }}>
              {en ? 'Ler em português' : 'Read in English'}
            </Link>
          </div>
        </div>
      </section>
      <GardenEnd from="#faf5ec" />
    </main>
  );
}

/** The short version: two storage steps and two serving steps, with a link to the whole note. */
export function TreatCareCard({ tone = 'light', style }: { tone?: 'light' | 'dark'; style?: React.CSSProperties }) {
  const dark = tone === 'dark';
  const text = dark ? 'rgba(253,250,243,0.88)' : body;
  const steps = [CARE_PT.store[0], CARE_PT.store[1], CARE_PT.serve[0], CARE_PT.serve[2]];
  return (
    <div style={{ background: dark ? 'rgba(255,255,255,0.06)' : '#fbf6ee', border: dark ? '1px solid rgba(253,250,243,0.2)' : '1px dashed #d8c7ad', borderRadius: '18px', padding: '1.1rem 1.2rem', ...style }}>
      <div style={{ fontSize: '0.925rem', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700, color: dark ? '#e8c872' : gold, marginBottom: '0.6rem' }}>
        🧊 Como guardar
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.5rem' }}>
        {steps.map(s => (
          <li key={s.title} style={{ display: 'flex', gap: '0.55rem', alignItems: 'baseline', color: text, fontSize: '0.99rem', lineHeight: 1.55 }}>
            <span aria-hidden style={{ flexShrink: 0 }}>{s.emoji}</span>
            <span><strong>{s.title}.</strong> {s.text}</span>
          </li>
        ))}
      </ul>
      <Link href={CARE_PATH} style={{ display: 'inline-block', marginTop: '0.75rem', fontSize: '0.975rem', fontWeight: 600, color: dark ? '#e8c872' : gold }}>
        Ver todos os cuidados →
      </Link>
    </div>
  );
}
