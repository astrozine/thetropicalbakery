'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { SP_WORKSHOP as W } from '@/lib/spWorkshop';

/**
 * "Next special class" card for Dolly's Dec 26 São Paulo workshop (Dolly, 2026-12-08: show it when people open Aulas,
 * and as news on the home page). Links to /sp and hides itself once the day has passed (São Paulo time).
 * Look (Andrew, 2026-12-09): more Burle Marx (the hero's teal bed and guava-stripe bed, organic photo shapes, gold
 * rings) plus a quiet post-Christmas touch: a gold "26 dez" seal and a few gold sparkles, nothing loud.
 * variant 'news' = home page wording; 'aulas' = top of /cursos.
 */
/** Real photo of Dolly (never generated unless Andrew approves the likeness). */
const DOLLY_IMG = '/dolly/dolly-tray.jpg';
function todaySP() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export default function SpEventCard({ variant = 'aulas' }: { variant?: 'aulas' | 'news' }) {
  const [over, setOver] = useState(false);
  useEffect(() => { setOver(todaySP() > W.date); }, []);
  if (over) return null;
  const kicker = variant === 'news' ? 'Novidade · Aula especial em São Paulo' : 'Próxima aula especial · São Paulo';
  return (
    <Link href="/sp" className="spe" aria-label={`${W.title}, ${W.dateLong}, ver e reservar`}>
      <style>{CSS}</style>
      <span className="spe-art" aria-hidden>
        <span className="spe-bed spe-bed--teal" />
        <span className="spe-bed spe-bed--guava" />
        <img className="spe-ph spe-ph--a" src={optimizedSrc(DOLLY_IMG, 384)} alt="" loading="lazy" />
        <span className="spe-chef">Chef Dolly</span>
        <img className="spe-ph spe-ph--b" src={optimizedSrc(W.recipes[0].image, 384)} alt="" loading="lazy" />
        <img className="spe-ph spe-ph--c" src={optimizedSrc(W.recipes[1].image, 256)} alt="" loading="lazy" />
        <span className="spe-seal"><b>26</b><small>dez</small></span>
        <i className="spe-spark s1">✦</i><i className="spe-spark s2">✦</i><i className="spe-spark s3">✧</i>
      </span>
      <span className="spe-txt">
        <span className="spe-kicker">{kicker}</span>
        <strong className="spe-title">{W.title}</strong>
        <span className="spe-after">Depois do Natal, antes do Ano Novo: uma tarde doce com a Chef Dolly.</span>
        <span className="spe-wave" aria-hidden />
        <span className="spe-line"><b>Sáb 26/12</b> · {W.start} às {W.end} · Vila Mariana, SP</span>
        <span className="spe-line">Cheesecake de maracujá e tartelettes de chocolate</span>
        <span className="spe-foot">
          <span className="spe-price">R$ {W.priceBRL}<small>por pessoa · só {W.maxPeople} vagas</small></span>
          <span className="spe-go">Ver e reservar →</span>
        </span>
      </span>
    </Link>
  );
}

const WAVE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='10'%3E%3Cpath d='M0 5Q10 0 20 5T40 5' fill='none' stroke='%23c9a257' stroke-width='2'/%3E%3C/svg%3E")`;

const CSS = `
.spe{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;padding:1.1rem 1rem 1.2rem;border-radius:22px;background:#2a1a12;color:#faf5ec;text-decoration:none;text-align:left;overflow:hidden;box-shadow:0 0 0 2px #c9a257 inset,0 14px 32px rgba(42,26,18,.25)}
.spe-art{position:relative;display:block;height:220px;margin:1rem .4rem 0}
.spe-bed{position:absolute;display:block}
.spe-bed--teal{width:56%;height:74%;left:-5%;top:-7%;background:#1e5d54;border-radius:62% 38% 55% 45% / 48% 60% 40% 52%;box-shadow:0 0 0 3px #2a1a12,0 0 0 5px #faf5ec}
.spe-bed--guava{width:44%;height:62%;right:2%;bottom:-6%;background:repeating-linear-gradient(62deg,#ee8c9c 0 6px,#2a1a12 6px 10px);border-radius:45% 55% 38% 62% / 60% 40% 60% 40%;box-shadow:0 0 0 3px #2a1a12,0 0 0 5px #faf5ec}
.spe-ph{position:absolute;display:block;object-fit:cover;box-shadow:0 0 0 3px #2a1a12,0 0 0 5px #c9a257}
.spe-ph--a{width:46%;height:100%;left:3%;top:0;border-radius:9999px 9999px 14px 14px;object-position:50% 20%}
.spe-ph--b{width:40%;height:56%;right:6%;top:6%;border-radius:58% 42% 46% 54% / 44% 52% 48% 56%}
.spe-ph--c{width:30%;aspect-ratio:1;right:24%;bottom:-3%;border-radius:50%}
.spe-chef{position:absolute;left:8%;bottom:6%;padding:.2rem .6rem;border-radius:999px;background:#2a1a12;color:#f0cf6a;font-size:.85rem;font-weight:700;letter-spacing:.04em;box-shadow:0 0 0 1.5px #c9a257}
.spe-seal{position:absolute;right:1%;top:-2%;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f6dc8c,#c9a257 60%,#9a7630);color:#2a1a12;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:.9;box-shadow:0 0 0 3px #2a1a12,0 0 0 4.5px #f0cf6a,0 6px 14px rgba(0,0,0,.35);transform:rotate(-8deg)}
.spe-seal b{font-family:var(--font-heading);font-size:1.55rem;font-weight:700}
.spe-seal small{font-size:.78rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.spe-spark{position:absolute;font-style:normal;color:#f0cf6a;line-height:1;text-shadow:0 0 8px rgba(240,207,106,.55)}
.spe-spark.s1{left:2%;bottom:4%;font-size:1.2rem}
.spe-spark.s2{left:54%;top:-4%;font-size:.95rem}
.spe-spark.s3{right:4%;bottom:30%;font-size:1.1rem}
.spe-txt{position:relative;display:flex;flex-direction:column;gap:.3rem;min-width:0}
.spe-kicker{color:#f0cf6a;font-size:.95rem;font-weight:700;letter-spacing:.04em}
.spe-title{font-family:var(--font-heading);font-weight:600;font-size:1.55rem;line-height:1.1;color:#faf5ec}
.spe-after{font-family:var(--font-heading);font-style:italic;font-size:1.08rem;line-height:1.35;color:#ee8c9c}
.spe-wave{display:block;height:10px;width:120px;margin:.35rem 0 .25rem;background:${WAVE} repeat-x}
.spe-line{font-size:1.02rem;line-height:1.4;color:#eadfcb}
.spe-line b{color:#faf5ec}
.spe-foot{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:.6rem 1rem;margin-top:.5rem}
.spe-price{font-family:var(--font-heading);font-size:1.5rem;line-height:1;color:#f0cf6a}
.spe-price small{display:block;margin-top:.3rem;font-family:var(--font-body,inherit);font-size:.95rem;color:#eadfcb}
.spe-go{display:inline-flex;align-items:center;min-height:46px;padding:0 1.2rem;border-radius:999px;background:#c9a257;color:#2a1a12;font-weight:700;font-size:1rem;letter-spacing:.04em}
@media (min-width:760px){
 .spe{grid-template-columns:330px minmax(0,1fr);gap:2.2rem;align-items:center;padding:1.6rem 2rem;max-width:960px;margin:0 auto}
 .spe-art{height:250px;margin:0}
 .spe-title{font-size:2rem}
}
`;
