'use client';

import React, { useState } from 'react';
import CrmRegistrationModal from '@/components/CrmRegistrationModal';
import { STORE_WHATSAPP } from '@/lib/siteContact';
import WhatsAppGate from '@/components/WhatsAppGate';
import { PRICE_FAQ, courseBySlug } from '@/lib/courseContent';
import {
  CompactCTA, CompactHero, FaqFolds, Fold, OtherCourseRows, PathsFold, PriceCard, RainFold, RetreatFold,
} from '@/components/courses/CourseCompact';
import { GardenEdge } from '@/components/garden/GardenPlan';

/**
 * One course page, compact (2026-11-15): the hero says what, when and how long; then the short story with what
 * you leave with, how the afternoon goes, Dolly's flavour tricks, and everything else behind one tap.
 * The price and the hours come from src/lib/workshopDates.ts; everything else from src/lib/courseContent.ts.
 */
export default function CourseDesktop({ slug }: { slug: string }) {
  const c = courseBySlug(slug)!;
  const [enquiry, setEnquiry] = useState<{ interest: string; type: 'curso' | 'retiro' } | null>(null);

  const book = (interest = c.enquiry, type: 'curso' | 'retiro' = 'curso') => setEnquiry({ interest, type });

  return (
    <main className="cx-page">
      <CompactHero
        eyebrow="Curso com a Chef Dolly"
        title={c.title}
        tagline={c.tagline}
        photos={[{ src: c.heroImage, alt: c.title, w: 1080 }, ...c.floating.slice(0, 2).map(src => ({ src, alt: '' }))]}
        cta={c.cta}
        onCta={() => book()}
      />
      <p style={{ textAlign: 'center', margin: '1.5rem auto', fontSize: '1.08rem' }}>
        Prefere conversar antes?{' '}
        <WhatsAppGate href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(`Oi Dolly, quero saber do curso "${c.title}"`)}`}
          topic={`Curso: ${c.title} (dúvidas)`} tags={['cursos']} locale="pt" style={{ color: '#1f7a4d', fontWeight: 700 }}>
          Fale com a Dolly no WhatsApp
        </WhatsAppGate>
      </p>

      <section className="cx-sec">
        <div className="cx-wrap cx-two">
          <div>
            <span className="cx-eyebrow">O curso</span>
            <p className="cx-p">{c.story[0]}</p>
            {c.story.length > 1 && (
              <details className="cx-more">
                <summary>Ler mais</summary>
                {c.story.slice(1).map(p => <p key={p.slice(0, 20)} className="cx-p">{p}</p>)}
              </details>
            )}
          </div>
          <div>
            <span className="cx-eyebrow">Você sai com</span>
            <ul className="cx-leave">{c.youLeaveWith.map(x => <li key={x}>{x}</li>)}</ul>
            <PriceCard />
          </div>
        </div>
      </section>

      {/* Andrew, 2026-12-04: the page was too long. Everything after the story and the price now waits behind one
          tap each, and the page ends on the booking button. */}
      <GardenEdge from="#faf5ec" band="#e2b04a" to="#f3e9d6" shape="b" />
      <section className="cx-sec cx-sec-soft">
        <div className="cx-wrap">
          <span className="cx-eyebrow">Toque para abrir</span>
          <h2 className="cx-h2">Tudo sobre a aula</h2>
          <div className="cx-acc">
            <Fold title="Como é a aula, passo a passo">
              <ol className="cx-steps">
                {c.journey.map(s => <li key={s.title}><strong>{s.title}</strong>{s.text}</li>)}
              </ol>
            </Fold>
            <Fold title="As combinações mágicas da Dolly">
              <p>{c.magicIntro}</p>
              <ul>{c.magic.map(t => <li key={t.craving}><strong>{t.craving}:</strong> {t.trick}</li>)}</ul>
            </Fold>
            <Fold title="Para quem é">
              <ul>{c.whoFor.map(x => <li key={x}>{x}</li>)}</ul>
            </Fold>
            {c.retreatText && <RetreatFold text={c.retreatText} interest={c.title} onEnquire={book} />}
            {c.familyText && <RainFold text={c.familyText} onEnquire={book} />}
            <PathsFold ids={c.paths} />
            <FaqFolds items={[PRICE_FAQ, ...c.faq.filter(f => !(c.retreatText && /hospedagem|retiro/i.test(f.q)))]} />
          </div>
        </div>
      </section>

      <CompactCTA
        from="#f3e9d6"
        title="Escolha o seu dia"
        text="Escolha a data no formulário. A Dolly responde pelo WhatsApp para confirmar."
        cta={c.cta}
        onCta={() => book()}
      />

      <OtherCourseRows currentSlug={slug} />

      <CrmRegistrationModal
        isOpen={!!enquiry}
        onClose={() => setEnquiry(null)}
        interestType={enquiry?.type ?? 'curso'}
        specificInterest={enquiry?.interest ?? c.enquiry}
      />
    </main>
  );
}
