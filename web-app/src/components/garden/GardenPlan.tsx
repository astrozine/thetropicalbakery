import { useId } from 'react';
import { PLANS, type PlanName } from './plans';
import { optimizedSrc, type OptimizedWidth } from '@/lib/thumbs';
import './garden.css';

export type GardenPhoto = { src: string; alt: string; pos?: string; w?: OptimizedWidth };

/**
 * A Burle Marx garden plan: photos and flat colour beds that fit into each other, with one gold contour around each.
 * The shapes come from tools/garden-plans.py. Photos fill the plan's photo beds in order.
 */
export default function GardenPlan({ plan, photos, className = '', eager = false, children }: {
  plan: PlanName; photos: GardenPhoto[]; className?: string; eager?: boolean; children?: React.ReactNode;
}) {
  const P = PLANS[plan];
  // Unique per drawing: the same plan can be on a page twice (phone and desktop versions), and a hidden twin's shapes don't clip.
  const uid = useId().replace(/[^\w-]/g, '');
  const id = (i: number) => `gp-${uid}-${i}`;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const photoBeds = P.beds.map((b, i) => ({ ...b, i })).filter(b => b.k === 'ph');
  return (
    <div className={`gp gp--${plan} ${className}`} style={{ aspectRatio: `${P.w} / ${P.h}` }}>
      <svg className="gp-beds" viewBox={`0 0 ${P.w} ${P.h}`} aria-hidden="true" focusable="false">
        <defs>
          <pattern id={`${id(0)}-wave`} width="60" height="26" patternUnits="userSpaceOnUse"><path d="M0 13Q15 1 30 13T60 13" fill="none" stroke="#faf5ec" strokeWidth="3.2" /></pattern>
          <pattern id={`${id(0)}-row`} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V20" stroke="#2a1a12" strokeWidth="9" /></pattern>
          <pattern id={`${id(0)}-seed`} width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="8" cy="8" r="4.2" fill="#2a1a12" /><circle cx="25" cy="25" r="4.2" fill="#2a1a12" /></pattern>
          {photoBeds.map(b => (
            <clipPath key={b.i} id={id(b.i)} clipPathUnits="objectBoundingBox">
              <path d={b.d} transform={`scale(${1 / b.b[2]} ${1 / b.b[3]}) translate(${-b.b[0]} ${-b.b[1]})`} />
            </clipPath>
          ))}
        </defs>
        {P.beds.map((b, i) => b.k !== 'ph' && (
          <g key={i} className={`gp-bed gp-bed--${b.k}`}>
            <path d={b.d} />
            {b.k === 'teal' && <path d={b.d} style={{ fill: `url(#${id(0)}-wave)` }} />}
            {b.k === 'guava' && <path d={b.d} style={{ fill: `url(#${id(0)}-row)` }} />}
            {b.k === 'mango' && <path d={b.d} style={{ fill: `url(#${id(0)}-seed)` }} />}
          </g>
        ))}
      </svg>
      {photoBeds.map((b, n) => photos[n] && (
        <div key={b.i} className="gp-photo" style={{
          left: pct(b.b[0], P.w), top: pct(b.b[1], P.h), width: pct(b.b[2], P.w), height: pct(b.b[3], P.h), clipPath: `url(#${id(b.i)})`,
        }}>
          <img src={optimizedSrc(photos[n].src, photos[n].w ?? 750)} alt={photos[n].alt} style={{ objectPosition: photos[n].pos }}
            loading={eager ? undefined : 'lazy'} fetchPriority={eager && n < 2 ? 'high' : undefined} />
        </div>
      ))}
      <svg className="gp-lines" viewBox={`0 0 ${P.w} ${P.h}`} aria-hidden="true" focusable="false">
        {P.beds.map((b, i) => <path key={i} d={b.d} pathLength={1} style={{ animationDelay: `${i * 0.12}s` }} />)}
      </svg>
      {children}
    </div>
  );
}

// Three winding borders, so no two neighbouring edges look stamped from the same mould.
const EDGES = {
  a: ['M0 62C150 8 290 6 450 48S740 128 930 84 1230 -4 1440 40', 'M0 92C170 30 300 38 460 78S760 146 960 112 1250 50 1440 96'],
  b: ['M0 18C220 -14 420 30 620 78S1010 128 1190 74 1370 22 1440 26', 'M0 60C190 20 400 70 600 110S1020 158 1200 112 1370 66 1440 74'],
  c: ['M0 104C120 118 230 96 340 52S620 -12 800 26 1160 112 1440 34', 'M0 128C140 146 260 124 370 88S640 24 810 62 1180 142 1440 92'],
};

/** Where two sections meet: one ground flows into the next along a winding border, never a straight line. */
export function GardenEdge({ from, to, band, shape = 'a' }: { from: string; to: string; band: string; shape?: keyof typeof EDGES }) {
  const [outer, inner] = EDGES[shape];
  return (
    <svg className="gp-edge" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true" focusable="false" style={{ background: `linear-gradient(${from} 94%, ${to} 94%)` }}>
      {/* The band stops short of the bottom, or its colour shows through as a hairline there on fractional pixel ratios. */}
      <path fill={band} d={`${outer}V147H0Z`} />
      <path fill={to} d={`${inner}V151H0Z`} />
      <path fill="none" stroke="#c9a257" strokeWidth="2.5" vectorEffect="non-scaling-stroke" d={inner} />
    </svg>
  );
}

/** The last edge of a page: its ground runs into whatever follows, usually the dark footer (and covers the layout's 80px strip above it). */
export function GardenEnd({ from, to = '#2a1a12', band = '#1e5d54', shape = 'b' }: { from: string; to?: string; band?: string; shape?: keyof typeof EDGES }) {
  return <div className="gp-end"><GardenEdge from={from} band={band} to={to} shape={shape} /></div>;
}

/**
 * The dark opening of a page, like the home page's: words on the left, a garden of photos running off the right edge.
 * Phones get their own drawing of the garden above the words.
 */
export function GardenHero({ top, kicker, title, long = false, text, desk, phone, photos, children }: {
  /** Something small above the words, e.g. a language switch. */
  top?: React.ReactNode;
  /** A sentence instead of a name: set a size smaller so it keeps its shape. */
  long?: boolean;
  kicker: React.ReactNode; title: React.ReactNode; text?: React.ReactNode; desk: PlanName; phone: PlanName; photos: GardenPhoto[]; children?: React.ReactNode;
}) {
  return (
    <>
      <section className="gh">
        <div className="gh-garden">
          <GardenPlan plan={desk} photos={photos} className="gp--draw gp-desk" eager />
          <GardenPlan plan={phone} photos={photos} className="gp--draw gp-phone" eager />
        </div>
        <div className="gh-copy">
          {top}
          <p className="gd-kicker gd-kicker--light">{kicker}</p>
          <h1 className={`gh-title${long ? ' gh-title--long' : ''}`}>{title}</h1>
          {text && <p className="gh-text">{text}</p>}
          {children}
        </div>
      </section>
      <div className="bm-calcadao" aria-hidden="true" />
    </>
  );
}
