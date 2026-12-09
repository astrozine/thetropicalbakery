'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { SP_WORKSHOP as W } from '@/lib/spWorkshop';

/**
 * "Next special class" card for Dolly's Dec 26 São Paulo workshop (Dolly, 2026-12-08: it should show when people
 * open Aulas, and as news on the home page). Links to /sp. Hides itself once the day has passed (São Paulo time).
 * variant 'news' = home page wording; 'aulas' = top of /cursos.
 */
function todaySP() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export default function SpEventCard({ variant = 'aulas' }: { variant?: 'aulas' | 'news' }) {
  const [over, setOver] = useState(false);
  useEffect(() => { setOver(todaySP() > W.date); }, []);
  if (over) return null;
  const kicker = variant === 'news' ? 'Novidade · Aula especial em São Paulo' : 'Próxima aula especial · São Paulo';
  return (
    <Link href="/sp" className={`spe spe--${variant}`} aria-label={`${W.title}, ${W.dateLong}, ver e reservar`}>
      <style>{CSS}</style>
      <img className="spe-img" src={optimizedSrc(W.heroImage, 384)} alt="" loading="lazy" />
      <span className="spe-txt">
        <span className="spe-kicker">{kicker}</span>
        <strong className="spe-title">{W.title}</strong>
        <span className="spe-line">Sáb 26/12 · {W.start} às {W.end} · Vila Mariana</span>
        <span className="spe-line">Cheesecake de maracujá e tartelettes de chocolate</span>
        <span className="spe-foot">
          <span className="spe-price">R$ {W.priceBRL} <small>por pessoa · só {W.maxPeople} vagas</small></span>
          <span className="spe-go">Ver e reservar →</span>
        </span>
      </span>
    </Link>
  );
}

const CSS = `
.spe{display:grid;grid-template-columns:104px minmax(0,1fr);gap:.9rem;align-items:center;padding:.8rem;border-radius:16px;background:#2a1a12;color:#faf5ec;text-decoration:none;box-shadow:0 0 0 2px #c9a257 inset,0 10px 26px rgba(42,26,18,.22);text-align:left}
.spe-img{width:104px;height:130px;object-fit:cover;border-radius:9999px 9999px 10px 10px;display:block;box-shadow:0 0 0 2px #2a1a12,0 0 0 4px #c9a257}
.spe-txt{display:flex;flex-direction:column;gap:.2rem;min-width:0}
.spe-kicker{color:#f0cf6a;font-size:.92rem;font-weight:700;letter-spacing:.03em}
.spe-title{font-family:var(--font-heading);font-weight:600;font-size:1.25rem;line-height:1.15;color:#faf5ec}
.spe-line{font-size:1rem;line-height:1.35;color:#eadfcb}
.spe-foot{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.3rem .8rem;margin-top:.25rem}
.spe-price{font-family:var(--font-heading);font-size:1.2rem;color:#f0cf6a}
.spe-price small{display:block;font-family:var(--font-body,inherit);font-size:.92rem;color:#eadfcb}
.spe-go{font-weight:700;font-size:1rem;color:#faf5ec;text-decoration:underline;text-underline-offset:3px}
@media (min-width:760px){.spe{grid-template-columns:150px minmax(0,1fr);gap:1.4rem;padding:1rem 1.4rem;max-width:860px;margin:0 auto}.spe-img{width:150px;height:186px}.spe-title{font-size:1.6rem}}
`;
