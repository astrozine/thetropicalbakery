'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import WhatsAppGate from '@/components/WhatsAppGate';
import BrunchEventCard, { loadBrunches } from './BrunchEventCard';
import { BRUNCH_CSS } from './brunchStyles';
import GardenPlan, { GardenEdge, GardenEnd, GardenHero } from '@/components/garden/GardenPlan';
import { CIRCLE_PERKS, DEFAULT_INCLUDES, VENUE_KINDS, isUpcoming, type Availability, type BrunchEvent } from '@/lib/brunch';

const WHO = [
  'Nutricionistas', 'Professoras de yoga e pilates', 'Terapeutas', 'Chefs e confeiteiras',
  'Naturopatas', 'Personal trainers', 'Empreendedoras do bem-estar', 'Quem quer entrar nesse mundo',
];

const MOMENTS = [
  { img: '/email/tile-brunch-box.jpg', title: 'Chegada, chá e a mesa da Dolly', text: 'Doces saudáveis feitos para aquele dia, frutas da estação, chás e cafés. Você prova antes de todo mundo.' },
  { img: '/email/tile-brunch-talk.jpg', title: 'A roda de conversa', text: 'Um tema por brunch: como viver de saúde e bem-estar, vender o que você sabe, cuidar de você enquanto cuida dos outros.' },
  { img: '/email/tile-brunch-toast.jpg', title: 'Conexões de verdade', text: 'Mesa pequena de propósito. Você sai conhecendo cada pessoa: o que ela faz e com o que pode te ajudar.' },
  { img: '/brunch/brunch-mesa.webp', title: 'O depois', text: 'Uma caixinha de doces para casa e o grupo do brunch, com a Dolly lá dentro, para a conversa continuar.' },
];

const FAQ = [
  { q: 'Como funciona a compra?', a: 'Os lugares são por ordem de pagamento: quem paga primeiro, garante. No Pix o seu lugar fica guardado por 24 horas enquanto o pagamento não cai; no cartão a confirmação é na hora. Lotou? Você entra na lista de espera e é avisada se abrir um lugar.' },
  { q: 'Onde é? Por que o endereço só aparece depois?', a: 'Cada brunch acontece num lugar especial da região: a casa da Dolly em Itamambuca, uma pousada parceira, uma praia, um restaurante ou um espaço com música e pop-ups. A página de cada brunch diz o tipo de lugar; o endereço exato e como chegar aparecem na sua sala assim que o pagamento é confirmado.' },
  { q: 'É só para mulheres?', a: 'Os brunches são pensados para mulheres que trabalham ou querem trabalhar com saúde e bem-estar, mas a mesa é aberta a quem chega com respeito e vontade de trocar.' },
  { q: 'Tem opção para quem tem restrição?', a: 'Tudo o que a Dolly serve é vegano e as receitas não levam glúten. Avise as suas alergias no seu perfil em Minha Conta e a cozinha confere antes.' },
  { q: 'E se eu não puder ir?', a: 'Avise a gente pelo WhatsApp o quanto antes. Se alguém da lista de espera ficar com o seu lugar, a Dolly combina com você o que fazer.' },
  { q: 'Como uso o crédito na assinatura?', a: 'Em Minha Conta, no seu ingresso, toque em "Usar meu crédito". Assinando o plano Anual da Caixa de Degustação em até 30 dias depois do brunch, o valor do ingresso sai da sua primeira mensalidade.' },
];

export default function BrunchLanding() {
  const [events, setEvents] = useState<BrunchEvent[] | null>(null);
  const [avail, setAvail] = useState<Record<string, Availability>>({});
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [notified, setNotified] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle');

  useEffect(() => {
    loadBrunches().then(r => { setEvents(r.events); setAvail(r.avail); }).catch(() => setEvents([]));
  }, []);

  const upcoming = (events || []).filter(e => e.status === 'publicado' && isUpcoming(e));
  const past = (events || []).filter(e => !isUpcoming(e)).reverse().slice(0, 4);

  const notify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) { setNotified('err'); return; }
    setNotified('busy');
    const { error } = await supabase.rpc('email_contact_upsert', { p_email: email.trim(), p_full_name: name.trim() || null, p_tags: ['brunch'], p_source: 'brunch-avise-me' });
    setNotified(error ? 'err' : 'ok');
  };

  return (
    <main className="bn">
      {/* ================================================================ hero */}
      <GardenHero
        kicker="Brunch Tropical · com a Dolly"
        title="Chá, doces saudáveis e as mulheres que fazem o bem-estar acontecer" long
        text="Uma manhã especial, uma mesa pequena num lugar lindo da região, e uma conversa sobre como crescer trabalhando com saúde: cuidando de você, ajudando outras pessoas e ganhando bem com isso."
        desk="eventsDesk" phone="heroPhone"
        photos={[
          { src: '/brunch/brunch-jardim.webp', alt: 'Mulheres conversando num brunch no jardim', w: 1080 },
          { src: '/brunch/brunch-mesa.webp', alt: 'A mesa do brunch, com doces e frutas', w: 1080 },
          { src: '/dolly/dolly-tray.jpg', alt: 'Dolly com uma bandeja dos seus doces', pos: '50% 30%' },
          { src: '/email/tile-brunch-box.jpg', alt: 'Caixa de doces na mesa', w: 640 },
        ]}
      >
        <div className="gh-actions">
          <a href="#agenda" className="gd-btn gd-btn--gold">Ver as próximas datas</a>
          <a href="#como" className="gd-btn gd-btn--ghost">Como funciona</a>
        </div>
        <ul className="gh-facts" style={{ margin: '1.2rem 0 0' }}>
          <li>Lugares limitados</li><li>Quem paga primeiro garante</li><li>Grupo com a Dolly</li>
        </ul>
      </GardenHero>

      {/* ============================================================== agenda */}
      <section id="agenda" className="bn-section" style={{ scrollMarginTop: 80 }}>
        <div className="bn-wrap">
          <p className="bn-kicker" data-sign="📅">Agenda</p>
          <h2 className="bn-h2">Próximos brunches</h2>
          <p className="bn-lead">Cada encontro tem um tema, um lugar e poucos lugares. Quando acaba, acaba: o próximo abre primeiro para quem já é do Círculo.</p>

          {events === null ? (
            <p className="bn-muted">Carregando a agenda…</p>
          ) : upcoming.length ? (
            <div className="bn-agenda">
              {upcoming.map(e => <BrunchEventCard key={e.id} event={e} avail={avail[e.id]} />)}
            </div>
          ) : (
            <div className="bn-empty">
              <p className="bn-empty__icon" aria-hidden>🥂</p>
              <h3 className="bn-h3">A próxima data sai em breve</h3>
              <p className="bn-muted">Deixe o seu e-mail e você fica sabendo antes de abrir para todo mundo.</p>
              {notified === 'ok' ? (
                <p className="bn-ok" style={{ maxWidth: 420, margin: '1rem auto 0' }}>Pronto! Você vai ser uma das primeiras a saber. 💛</p>
              ) : (
                <form className="bn-notify" onSubmit={notify}>
                  <input className="bn-input" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" aria-label="Seu nome" autoComplete="name" />
                  <input className="bn-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" aria-label="Seu e-mail" autoComplete="email" required />
                  <button className="bn-btn bn-btn--gold" disabled={notified === 'busy'}>{notified === 'busy' ? 'Salvando…' : 'Me avise'}</button>
                  {notified === 'err' && <p className="bn-error" style={{ width: '100%' }}>Confira o e-mail e tente de novo.</p>}
                </form>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ======================================================= how it works */}
      <GardenEdge from="#faf5ec" band="#ee8c9c" to="#f3e9d6" shape="a" />
      <section id="como" className="bn-section bn-sand" style={{ scrollMarginTop: 80 }}>
        <div className="bn-wrap">
          <p className="bn-kicker" data-sign="🥞">Como é um brunch</p>
          <h2 className="bn-h2">Quatro momentos, uma manhã inteira</h2>
          <div className="bn-moments">
            {MOMENTS.map((m, i) => (
              <article key={m.title} className="bn-moment">
                <img src={m.img} alt="" loading="lazy" />
                <div><b><span className="bn-step">{i + 1}</span>{m.title}</b><p>{m.text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================= value stack */}
      <GardenEdge from="#f3e9d6" band="#e2b04a" to="#1e5d54" shape="c" />
      <section className="bn-section bn-teal">
        <div className="bn-wrap bn-value">
          <div>
            <p className="bn-kicker" data-sign="🎟️">No seu ingresso</p>
            <h2 className="bn-h2">Tudo o que vem junto</h2>
            <ul className="bn-stack">
              {DEFAULT_INCLUDES.map(i => <li key={i}>{i}</li>)}
              <li><strong>Você ajuda a montar o brunch:</strong> vota nos doces da mesa e nos temas da conversa, e vê a votação andar ao vivo.</li>
              <li><strong>E você entra para o Círculo Tropical</strong>, com as vantagens abaixo.</li>
            </ul>
          </div>
          <div>
            <p className="bn-kicker" data-sign="🌸">Círculo Tropical</p>
            <h2 className="bn-h2">Quem vem a um brunch, ganha</h2>
            <div className="bn-perks">
              {CIRCLE_PERKS.map(p => (
                <div key={p.title} className="bn-perk">
                  <div className="bn-perk__icon" aria-hidden>{p.emoji}</div>
                  <div><b>{p.title}</b><p>{p.text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== host */}
      <GardenEdge from="#1e5d54" band="#ee8c9c" to="#faf5ec" shape="b" />
      <section className="bn-section">
        <div className="bn-wrap bn-host">
          <GardenPlan plan="dolly" photos={[{ src: '/dolly/dolly-portrait.jpg', alt: 'Dolly, a confeiteira da The Tropical Bakery e sua anfitriã', w: 1080 }]} />
          <div>
            <p className="bn-kicker" data-sign="👩‍🍳">Quem recebe</p>
            <h2 className="bn-h2">A Dolly abre a mesa</h2>
            <p className="bn-lead">
              Elisabeth “Dolly” Van Dam: artista belga, bailarina, escultora, mãe e hoje chef em Itamambuca, onde fundou
              a The Tropical Bakery. Ela transformou o que ama num trabalho de saúde e bem-estar, e sabe o caminho.
              No brunch ela apresenta cada pessoa, puxa a conversa e continua com vocês no grupo depois.
            </p>
            <p className="bn-kicker" data-sign="💛" style={{ marginTop: '1.5rem' }}>Para quem é</p>
            <div className="bn-who">
              {WHO.map(w => <span key={w}>{w}</span>)}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ venues */}
      <GardenEdge from="#faf5ec" band="#e2b04a" to="#f3e9d6" shape="a" />
      <section className="bn-section bn-sand">
        <div className="bn-wrap">
          <p className="bn-kicker" data-sign="📍">Onde acontece</p>
          <h2 className="bn-h2">Um lugar lindo diferente a cada vez</h2>
          <p className="bn-lead">Às vezes na nossa casa, às vezes numa pousada, numa praia ou num espaço com música ao vivo e pop-ups de marcas locais.</p>
          <div className="bn-venues">
            {VENUE_KINDS.map(v => (
              <div key={v.id} className="bn-venue"><span aria-hidden>{v.emoji}</span><b>{v.label}</b><p>{v.blurb}</p></div>
            ))}
          </div>
          <div className="bn-invite">
            <h3 className="bn-h3">Tem um espaço lindo, uma marca ou um pop-up?</h3>
            <p className="bn-muted">Pousadas, restaurantes e marcas do bem-estar podem receber ou patrocinar um brunch: sua marca na mesa de quem mais consome saúde na região.</p>
            <div>
              <WhatsAppGate
                href="https://wa.me/5511932119196?text=Ol%C3%A1!%20Quero%20receber%20ou%20patrocinar%20um%20Brunch%20Tropical."
                topic="Receber ou patrocinar um Brunch Tropical"
                tags={['parceiro', 'brunch']}
                className="bn-btn bn-btn--dark"
              >
                Quero receber ou patrocinar
              </WhatsAppGate>
            </div>
          </div>
        </div>
      </section>

      {past.length > 0 && (
        <section className="bn-section bn-sand" style={{ paddingTop: 0 }}>
          <div className="bn-wrap">
            <p className="bn-kicker" data-sign="📸">Já aconteceu</p>
            <h2 className="bn-h2">Brunches anteriores</h2>
            <div className="bn-agenda">{past.map(e => <BrunchEventCard key={e.id} event={e} avail={avail[e.id]} />)}</div>
          </div>
        </section>
      )}

      {/* =============================================================== faq */}
      <GardenEdge from="#f3e9d6" band="#ee8c9c" to="#faf5ec" shape="c" />
      <section className="bn-section">
        <div className="bn-wrap" style={{ maxWidth: 820 }}>
          <p className="bn-kicker" data-sign="❓">Perguntas</p>
          <h2 className="bn-h2">Antes de garantir o seu lugar</h2>
          <div className="bn-faq">
            {FAQ.slice(0, 3).map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
          <details className="bn-faq-more">
            <summary>Mais perguntas</summary>
            <div className="bn-faq">
              {FAQ.slice(3).map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            </div>
          </details>
          <div style={{ marginTop: '2rem' }}>
            <a href="#agenda" className="bn-btn bn-btn--gold">Ver as próximas datas</a>
          </div>
        </div>
      </section>

      <GardenEnd from="#faf5ec" />
      <style dangerouslySetInnerHTML={{ __html: BRUNCH_CSS }} />
    </main>
  );
}
