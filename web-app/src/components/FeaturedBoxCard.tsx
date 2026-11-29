'use client';

import React from 'react';
import Link from 'next/link';
import ZoomableImage from '@/components/ZoomableImage';
import SquiggleCta from '@/components/SquiggleCta';
import BoxItemList from '@/components/BoxItemList';
import type { BoxItem } from '@/lib/allergens';

interface FeaturedBoxCardProps {
  title: string;
  description: string;
  /** The treats typed one by one in the admin (with their names), when there are any. */
  items?: BoxItem[] | null;
  imageUrl: string;
  /** Already formatted for reading, e.g. "23 de setembro". */
  dateLabel: string;
  /** The words before the date on the gold badge (default "Apenas esta semana!"). */
  badge?: string;
  /** Where the button goes: this box's own page when several are on sale. */
  href?: string;
  /** "R$ 79" or "a partir de R$ 59", shown on the button. */
  priceText?: string;
}

/**
 * Homepage "this week's box". The photo fills its half of the rounded card edge to
 * edge (cover, no bars): side by side with the text on a wide screen, stacked at its
 * own proportions on a phone. Tap the photo to see it full size.
 */
export default function FeaturedBoxCard({ title, description, items, imageUrl, dateLabel, badge = 'Apenas esta semana!', href = '/caixas', priceText }: FeaturedBoxCardProps) {
  // "Chegada da Primavera: Sensações Amarelas" -> the part after the colon is the theme; give it its own colour and size.
  const colon = title.indexOf(':');
  const lead = colon > 0 ? title.slice(0, colon + 1) : title;
  const theme = colon > 0 ? title.slice(colon + 1).trim() : '';

  return (
    <div className="fbc">
      <style>{`
        .fbc { background: #fff; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(42,26,18,0.1); text-align: left; }
        .fbc-grid { display: grid; grid-template-columns: 1fr; }
        .fbc-photo { position: relative; background: #f5efe2; }
        .fbc-photo img { display: block; width: 100%; height: auto; object-fit: cover; }
        .fbc-theme { display: block; margin-top: 0.1em; font-size: 1.22em; line-height: 1.05; color: #e39a14; }
        .fbc-cta .btn.fbc-btn, .fbc-cta .btn.fbc-btn:hover { color: #2a1a12; font-weight: 800; letter-spacing: 0.14em; }
        .fbc-text { padding: clamp(1.75rem, 4vw, 3rem); display: flex; flex-direction: column; justify-content: center; }
        .fbc-cta { padding: 3.75rem clamp(1.25rem, 4vw, 2rem) 2.25rem; background: linear-gradient(180deg, #fff 0%, #fdf7ee 100%); }
        @media (min-width: 860px) {
          .fbc-grid { grid-template-columns: 1.15fr 1fr; }
          .fbc-photo { min-height: 420px; }
          .fbc-photo img { position: absolute; inset: 0; height: 100%; }
        }
      `}</style>

      <div className="fbc-grid">
        <div className="fbc-photo">
          <ZoomableImage src={imageUrl} alt={title} thumbWidth={1080} />
        </div>

        <div className="fbc-text">
          <span style={{ alignSelf: 'flex-start', display: 'inline-block', background: '#c9a257', color: 'white', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.975rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>
            {badge}{dateLabel ? ` • ${dateLabel}` : ''}
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.7rem)', color: '#2a1a12', fontFamily: 'var(--font-heading)', lineHeight: 1.1, marginBottom: '1.25rem' }}>
            {lead}
            {theme && <span className="fbc-theme">{theme}</span>}
          </h2>
          <BoxItemList description={description} items={items} tone="light" />
        </div>
      </div>

      <div className="fbc-cta">
        <SquiggleCta>
          <Link
            href={href}
            className="btn btn-primary fbc-btn"
            style={{ padding: '1.1rem 2rem', display: 'block', width: '100%', textAlign: 'center', background: 'linear-gradient(135deg, #c9a257, #c19b2e)', border: 'none', borderRadius: '40px' }}
          >
            Reservar Minha Caixa{priceText ? ` · ${priceText}` : ''}
          </Link>
        </SquiggleCta>
      </div>
    </div>
  );
}
