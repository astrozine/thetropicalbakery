'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { COURSE_CONTENT, PRICE_FAQ } from '@/lib/courseContent';
import { courseIsShown, useShownCourses } from '@/lib/useShownCourses';
import {
  WORKSHOP_BREAK, WORKSHOP_HOURS, WORKSHOP_MAX_GUESTS, WORKSHOP_MIN_GUESTS, WORKSHOP_PRICE_BRL, WORKSHOP_START,
  WORKSHOP_WHEN_LONG, todayIso, workshopBreakLine,
} from '@/lib/workshopDates';
import './courseApp.css';
import GardenPlan from '@/components/garden/GardenPlan';
import SpEventCard from '@/components/sp/SpEventCard';
import { SP_WORKSHOP_ON } from '@/lib/spWorkshop';

/**
 * /cursos (2026-12-04, app-like): one job, pick your class. The facts once, three cards, and each card opens that
 * course's tap-through booking (CourseFlow.tsx). Courses hidden in Admin › Cursos stay hidden here.
 */

// A low border of real treats, so the three classes stay close to the top of the screen.
const HERO = [
  { src: '/menu-items/20250914_132214.jpg', alt: 'Fatia coberta de pistache' },
  { src: '/dolly/dolly-face.jpg', alt: 'Chef Dolly' },
  { src: '/menu-items/Screenshot_20260415_110305_Gallery.jpg', alt: 'Doces com creme rosa de pitaya' },
];

const END_HOUR = `${parseInt(WORKSHOP_START, 10) + WORKSHOP_HOURS}h`;

const FAQ = [
  { q: 'Qual aula é para mim?', a: 'Está de passagem e quer uma experiência? Turismo Gastronômico. Cozinha profissionalmente? Capacitação Profissional. Quer mudar a alimentação da sua casa? Saúde, Sabores e Bem-Estar.' },
  { q: 'Que dia e a que horas?', a: `${WORKSHOP_WHEN_LONG} Você escolhe o dia num calendário e a Dolly confirma pelo WhatsApp.` },
  PRICE_FAQ,
  { q: 'Preciso saber cozinhar?', a: 'Não. Cada aula começa pela base, e a Dolly acompanha de perto.' },
];

export default function CursosPhone() {
  const shown = useShownCourses();
  const courses = COURSE_CONTENT.filter(c => courseIsShown(shown, c.slug));
  const [lastDay, setLastDay] = useState('');
  const [away, setAway] = useState('');
  useEffect(() => {
    // During the break only: before it, "Última aula do ano" says it; after it, the line is empty.
    if (WORKSHOP_BREAK && todayIso() > WORKSHOP_BREAK.lastDayBefore) setAway(workshopBreakLine());
    if (WORKSHOP_BREAK && todayIso() <= WORKSHOP_BREAK.lastDayBefore) {
      const [, m, d] = WORKSHOP_BREAK.lastDayBefore.split('-');
      setLastDay(`${Number(d)}/${Number(m)}`);
    }
  }, []);

  return (
    <main className="ca-page">
      <header className="ca-top">
        <GardenPlan plan="bandPhone" photos={HERO} className="gp--draw" eager />
        <div>
          <p className="gd-kicker gd-kicker--light">Confeitaria vegana com a Chef Dolly</p>
          <h1 className="ca-h1">Escolha a sua aula</h1>
        </div>
      </header>
      <div className="bm-calcadao" aria-hidden="true" />
      <section className="ca-screen">
        {SP_WORKSHOP_ON && <div style={{ marginBottom: '1.1rem' }}><SpEventCard /></div>}
        {away && <p className="ca-away" role="note">{away} <span>Você já pode reservar a partir dessa data.</span></p>}
        <dl className="ca-facts">
          <div><dt>Quando</dt><dd>Todos os dias, {WORKSHOP_START} às {END_HOUR}{lastDay && <small>Última aula do ano: {lastDay}</small>}</dd></div>
          <div><dt>Preço</dt><dd>R$ {WORKSHOP_PRICE_BRL} por pessoa<small>Grupos de {WORKSHOP_MIN_GUESTS} a {WORKSHOP_MAX_GUESTS} pessoas</small></dd></div>
          <div><dt>Onde</dt><dd>Itamambuca, Ubatuba</dd></div>
        </dl>

        <div className="ca-cards">
          {courses.map((c, i) => (
            <Link key={c.slug} href={`/cursos/${c.slug}`} className={`ca-card${i === 0 ? ' is-main' : ''}`}>
              <img src={optimizedSrc(c.heroImage, 384)} alt="" />
              <span>
                {i === 0 && <span className="ca-badge">A mais procurada</span>}
                <strong>{c.title}</strong>
                <span className="ca-card-text">{c.short}</span>
                <span className="ca-card-go">Ver e reservar →</span>
              </span>
            </Link>
          ))}
          {courses.length === 0 && <p className="ca-hint">Novas turmas em preparo. Fale com a gente para saber das próximas datas.</p>}
        </div>

        <h2 className="ca-h1 ca-h1-sm" style={{ marginTop: '1rem' }}>Dúvidas</h2>
        <div className="ca-faq">
          {FAQ.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>
    </main>
  );
}
