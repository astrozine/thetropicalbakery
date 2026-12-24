'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { GardenEdge, GardenHero } from '@/components/garden/GardenPlan';
import { courseBySlug } from '@/lib/courseContent';
import { trackMeta } from '@/lib/metaPixel';
import { STORE_WHATSAPP } from '@/lib/siteContact';
import { OPEN_CLASS, WORKSHOP_HOURS, WORKSHOP_PRICE_SHORT, WORKSHOP_START } from '@/lib/workshopDates';
import './courseCompact.css';

/**
 * /aula: one page for one dated, open class (OPEN_CLASS in workshopDates.ts), made to land ad clicks on.
 * Andrew, 2026-11-16: the Nov 18 class had no page of its own. Booking goes straight to WhatsApp, so Dolly sees it
 * the moment someone taps (the site's booking form only lands in Admin, with no alert).
 */
const course = courseBySlug('turismo-gastronomico');
const endHour = `${parseInt(WORKSHOP_START, 10) + WORKSHOP_HOURS}h`;

const waText = `Oi Dolly! Quero reservar vaga na aula de ${OPEN_CLASS.long.toLowerCase()}, às ${WORKSHOP_START}. Somos __ pessoa(s).`;
const waHref = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(waText)}`;

/** Today in São Paulo, as YYYY-MM-DD. */
function todaySP() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

function Book({ className = 'gd-btn gd-btn--gold' }: { className?: string }) {
  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackMeta('Lead', { content_name: `curso: turma ${OPEN_CLASS.short}` })}
    >
      Reservar minha vaga
    </a>
  );
}

export default function OpenClassPage() {
  // Decided after the page is on screen, so the visitor's clock decides it and the server render matches.
  const [over, setOver] = useState(false);
  useEffect(() => { setOver(todaySP() > OPEN_CLASS.date); }, []);
  const past = over || OPEN_CLASS.spotsLeft <= 0;

  return (
    <main className="cx-page">
      <GardenHero
        kicker={past ? `Aula de doces · todo dia às ${WORKSHOP_START}` : `Turma aberta · ${OPEN_CLASS.long}`}
        title="Uma tarde fazendo doces com a Chef Dolly"
        text="Na cozinha da Dolly em Itamambuca, a poucos passos do mar. Você põe a mão na massa, prova tudo e leva as receitas. 100% vegano e sem trigo."
        desk="portraitDesk" phone="portraitPhone"
        photos={[{ src: '/dolly/dolly-tray.jpg', alt: 'Chef Dolly com uma tábua de doces', pos: '50% 60%', w: 1080 }, ...(course?.floating ?? []).slice(0, 2).map(src => ({ src, alt: '' }))]}
      >
        <ul className="gh-facts">
          <li>{past ? 'Todo dia' : OPEN_CLASS.short}, {WORKSHOP_START} às {endHour}</li>
          <li>Itamambuca</li>
          <li>Em {OPEN_CLASS.languages}</li>
          <li>{WORKSHOP_PRICE_SHORT}</li>
          {!past && <li>{OPEN_CLASS.spotsLeft > 0 ? `Restam ${OPEN_CLASS.spotsLeft} vagas` : 'Turma lotada'}</li>}
        </ul>
        <div className="gh-actions">
          {past ? <Link href="/cursos" className="gd-btn gd-btn--gold">Escolher o meu dia</Link> : <Book />}
        </div>
        <p className="gh-note">
          {past
            ? (over ? 'Essa turma já aconteceu.' : 'Essa turma lotou.') + ' Você pode marcar uma aula no dia que preferir.'
            : 'Você reserva pelo WhatsApp e a Dolly confirma a sua vaga.'}
        </p>
      </GardenHero>

      {course && (
        <section className="cx-sec">
          <div className="cx-wrap">
            <span className="cx-eyebrow">Como é a tarde</span>
            <ol className="cx-steps">
              {course.journey.map(s => (
                <li key={s.title}><strong>{s.title}</strong>{s.text}</li>
              ))}
            </ol>
            <h2 className="cx-sub">Você leva para casa</h2>
            <ul className="cx-leave">
              {course.youLeaveWith.map(t => <li key={t}>{t}</li>)}
            </ul>
            <h2 className="cx-sub">Preciso saber cozinhar?</h2>
            <p className="cx-p">Não. A aula é para iniciantes, e a Dolly acompanha cada passo.</p>
          </div>
        </section>
      )}

      <GardenEdge from="#faf5ec" band="#ee8c9c" to="#2a1a12" shape="a" />
      <section className="cx-cta">
        <div className="cx-wrap">
          <h2 className="gd-h2 gd-h2--light">{past ? 'Quer uma aula só sua?' : `${OPEN_CLASS.long}, às ${WORKSHOP_START}`}</h2>
          <div className="gh-actions">
            {past ? <Link href="/cursos" className="gd-btn gd-btn--gold">Ver as aulas</Link> : <Book />}
          </div>
          {!past && (
            <p className="gh-note" lang="en">
              Visiting? This class is taught in English and Portuguese. Tap the button to book on WhatsApp.
            </p>
          )}
          {!past && (
            <p className="gh-note">
              Prefere outro dia? <Link href="/cursos" style={{ color: '#f0cf6a', fontWeight: 700 }}>Marque uma aula particular</Link>.
            </p>
          )}
        </div>
      </section>
      <div style={{ height: 80, marginBottom: -80, background: '#2a1a12' }} />
    </main>
  );
}
