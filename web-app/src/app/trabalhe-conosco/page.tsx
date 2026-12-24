'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { pingAlerts } from '@/lib/pingAlerts';
import { GardenEdge, GardenEnd, GardenHero } from '@/components/garden/GardenPlan';
import PayEstimator from '@/components/PayEstimator';
import '@/components/partners.css';
import './careers.css';
import FormSideRails, { RailCard, RailSteps } from '@/components/FormSideRails';

const ROLES = [
  {
    id: 'confeitaria',
    title: 'Confeitaria & Produção',
    summary: 'Fazer os doces com a Dolly, na cozinha em Itamambuca.',
    looking: [
      'Cuidado com detalhe — nossos doces são pequenos e precisos',
      'Higiene impecável, sem exceção',
      'Vontade de aprender confeitaria vegana, sem trigo e com ingredientes integrais',
      'Experiência é bem-vinda, mas atitude conta mais',
    ],
    when: 'Quintas e sextas (produção), sábados (finalização)',
  },
  {
    id: 'entrega',
    title: 'Entregas',
    summary: 'Levar as caixas até a casa dos assinantes, aos sábados.',
    looking: [
      'Moto ou carro próprio, com documentação em ordem',
      'Conhecer bem as estradas de Itamambuca, Félix, Prumirim e Ubatuba',
      'Dirigir com calma — caixas de doces não perdoam freada brusca',
      'Educação e presença: você é a última pessoa que o cliente vê',
    ],
    when: 'Sábados, das 9h às 14h',
  },
  {
    id: 'compras',
    title: 'Compras & Seleção de Ingredientes',
    summary: 'Escolher a matéria-prima. É a função que mais define a qualidade da caixa.',
    looking: [
      'Saber escolher fruta no ponto — e reconhecer a que já passou',
      'Diferenciar qualidade de castanhas, cocos, cacau e farinhas sem trigo',
      'Ler rótulo com atenção: um ingrediente errado inutiliza um lote inteiro',
      'Negociar com produtores e feirantes de Ubatuba',
      'Ser confiável com dinheiro e com prazo',
    ],
    when: 'Quartas e quintas, pela manhã',
  },
];

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.35, color: '#2a1a12', marginBottom: '0.4rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%', minHeight: '54px', padding: '0.8rem 1rem', border: '1.5px solid #cdb98f', borderRadius: 0,
  background: '#fff', fontFamily: 'var(--font-body)', fontSize: '1.05rem', color: '#2a1a12',
};

export default function CareersPage() {
  const [form, setForm] = useState({
    role: '',
    full_name: '',
    whatsapp: '',
    email: '',
    city: '',
    experience: '',
    availability: '',
    has_transport: false,
    motivation: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const pickRole = (id: string) => {
    setForm(f => ({ ...f, role: id }));
    document.getElementById('candidatar')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.role) {
      setError('Escolha a vaga que combina com você.');
      return;
    }
    setSubmitting(true);
    setError('');

    const { error: insertError } = await supabase.from('job_applications').insert([form]);

    setSubmitting(false);
    if (insertError) {
      console.error('Application error:', insertError);
      setError('Não conseguimos enviar sua candidatura. Tente novamente ou fale com a gente no WhatsApp.');
      return;
    }
    pingAlerts();
    if (form.email) {
      await supabase.rpc('email_contact_upsert', {
        p_email: form.email, p_full_name: form.full_name, p_tags: ['candidato'], p_source: 'candidatura',
      });
    }
    setDone(true);
  };

  // Desktop rail beside the form: the chosen role's days and what it asks, so nobody scrolls back up to check.
  const role = ROLES.find(r => r.id === form.role);
  const rail = (
    <>
      <RailCard title={role ? role.title : 'Vagas abertas'}>
        {role ? (
          <>
            <p style={{ margin: 0, fontSize: '0.97rem', color: '#594a42', lineHeight: 1.5 }}><strong>Quando:</strong> {role.when}</p>
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.96rem', color: '#594a42', lineHeight: 1.5 }}>{role.summary}</p>
          </>
        ) : (
          <div style={{ display: 'grid', gap: '0.4rem' }}>
            {ROLES.map(r => (
              <p key={r.id} style={{ margin: 0, fontSize: '0.97rem', color: '#594a42', lineHeight: 1.4 }}>
                <strong>{r.title}</strong><br />
                <span style={{ color: '#594a42', fontSize: '0.94rem' }}>{r.when}</span>
              </p>
            ))}
          </div>
        )}
      </RailCard>
      <RailCard title="Como funciona">
        <RailSteps steps={[
          'Conte quem você é, sem currículo formal',
          'A gente lê cada candidatura com atenção',
          'Se fizer sentido, chamamos você no WhatsApp',
        ]} />
      </RailCard>
    </>
  );

  return (
    <main className="pt">
      <GardenHero
        kicker="Ubatuba · Perequê-Açu · Taquaral · Praia do Prumirim"
        title="Trabalhe com a gente aqui do seu lado da praia" long
        text="Somos uma confeitaria pequena em Itamambuca, crescendo devagar e com cuidado. Estamos montando a equipe que vai fazer, escolher e entregar as caixas de cada semana — gente da nossa região, que conhece as estradas e as praias tão bem quanto a gente."
        desk="portraitDesk" phone="portraitPhone"
        photos={[
          { src: '/dolly/dolly-tray.jpg', alt: 'Dolly com uma bandeja de doces', w: 1080 },
          { src: '/box1.jpg', alt: 'Caixa de doces da semana' },
          { src: '/retreats/Beach shot Itamambuca.webp', alt: 'Praia de Itamambuca' },
        ]}
      >
        <div className="gh-actions">
          <a href="#vagas" className="gd-btn gd-btn--gold">Ver as vagas</a>
        </div>
      </GardenHero>

      {/* Roles */}
      <section id="vagas" className="pt-sec" style={{ scrollMarginTop: '5rem' }}>
        <div className="pt-wrap">
          <h2 className="gd-h2 pt-head">Vagas abertas</h2>
          <div className="tc-roles">
            {ROLES.map(role => (
              <article key={role.id} className="tc-role">
                <div className="tc-role__head">
                  <h3>{role.title}</h3>
                  <p>{role.summary}</p>
                </div>
                <h4>O que buscamos</h4>
                <ul className="pt-list">{role.looking.map(item => <li key={item}>{item}</li>)}</ul>
                <p className="tc-role__when"><strong>Quando:</strong> {role.when}</p>
                <button type="button" onClick={() => pickRole(role.id)} className="gd-btn gd-btn--ink">Quero esta vaga</button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pay estimator, behind one tap (2026-11-13: shorter pages) */}
      <div className="pt-wrap" style={{ paddingBottom: '1.5rem' }}>
        <details className="tc-pay">
          <summary>Quanto você ganharia? Ver a estimativa</summary>
          <PayEstimator />
        </details>
      </div>
      <GardenEdge from="#faf5ec" band="#ee8c9c" to="#f3e9d6" shape="a" />

      {/* Application form */}
      <section id="candidatar" className="pa">
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          {done ? (
            <>
              <h2 className="gd-h2">Candidatura enviada</h2>
              <p className="gd-lead">
                Obrigado, {form.full_name.split(' ')[0]}. Vamos ler com atenção e, se fizer sentido,
                chamamos você no WhatsApp para conversar.
              </p>
            </>
          ) : (
            <FormSideRails formWidth={720} rail={rail}>
            <form onSubmit={handleSubmit}>
              <h2 className="gd-h2">Candidatar-se</h2>
              <p className="gd-lead" style={{ marginBottom: '1.8rem' }}>Não precisa de currículo formal. Conte quem você é.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={labelStyle}>Qual vaga?</label>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    {[...ROLES, { id: 'outro', title: 'Outro' }].map(r => {
                      const on = form.role === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setForm({ ...form, role: r.id })}
                          style={{
                            minHeight: '48px', padding: '0.55rem 1.1rem', border: '1.5px solid',
                            borderColor: on ? '#1e5d54' : '#cdb98f',
                            background: on ? '#1e5d54' : '#fff',
                            color: on ? '#faf5ec' : '#2a1a12', fontWeight: 600,
                            fontSize: '1.05rem', cursor: 'pointer',
                          }}
                        >
                          {on ? '✓ ' : ''}{r.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: '2 1 220px' }}>
                    <label style={labelStyle}>Nome completo</label>
                    <input required type="text" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} style={inputStyle} />
                  </div>
                  <div style={{ flex: '1 1 170px' }}>
                    <label style={labelStyle}>WhatsApp</label>
                    <input required type="tel" value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="(12) 99123-4567" style={inputStyle} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 200px' }}>
                    <label style={labelStyle}>E-mail <span style={{ textTransform: 'none', fontWeight: 400, color: '#a89a90' }}>(opcional)</span></label>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} />
                  </div>
                  <div style={{ flex: '1 1 200px' }}>
                    <label style={labelStyle}>Onde você mora</label>
                    <input required type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Ex: Itamambuca, Ubatuba" style={inputStyle} />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Sua experiência</label>
                  <textarea
                    value={form.experience}
                    onChange={e => setForm({ ...form, experience: e.target.value })}
                    rows={3}
                    placeholder="O que você já fez que tem a ver com essa vaga? Se nunca fez nada parecido, conta o que você faz bem."
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Disponibilidade</label>
                  <input
                    type="text"
                    value={form.availability}
                    onChange={e => setForm({ ...form, availability: e.target.value })}
                    placeholder="Ex: quintas, sextas e sábados de manhã"
                    style={inputStyle}
                  />
                </div>

                <label style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer',
                  color: '#594a42', fontSize: '1rem', minHeight: '44px',
                }}>
                  <input
                    type="checkbox"
                    checked={form.has_transport}
                    onChange={e => setForm({ ...form, has_transport: e.target.checked })}
                    style={{ width: '22px', height: '22px', accentColor: '#c9a257', flexShrink: 0 }}
                  />
                  Tenho transporte próprio (moto ou carro)
                </label>

                <div>
                  <label style={labelStyle}>Por que você quer trabalhar aqui?</label>
                  <textarea
                    value={form.motivation}
                    onChange={e => setForm({ ...form, motivation: e.target.value })}
                    rows={3}
                    placeholder="Fale com sinceridade — é isso que a gente lê primeiro."
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>
              </div>

              {error && <p style={{ color: '#c0392b', fontSize: '1rem', marginTop: '1rem' }}>{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="gd-btn gd-btn--ink"
                style={{ width: '100%', marginTop: '1.75rem' }}
              >
                {submitting ? 'Enviando...' : 'Enviar candidatura'}
              </button>
            </form>
            </FormSideRails>
          )}
        </div>
      </section>
      <GardenEdge from="#f3e9d6" band="#e2b04a" to="#faf5ec" shape="c" />
      {/* Already on the team */}
      <section className="pt-sec" style={{ paddingTop: '1rem' }}>
        <div className="pt-wrap">
          <h2 className="gd-h2">Já trabalha com a gente?</h2>
          <p className="gd-lead" style={{ marginBottom: '1.4rem' }}>Sua escala, suas horas e o que você tem a receber ficam na área da equipe.</p>
          <Link href="/equipe" className="gd-btn gd-btn--gold">Entrar na Área da Equipe</Link>
        </div>
      </section>
      <GardenEnd from="#faf5ec" />
    </main>
  );
}
