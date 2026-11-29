import React from 'react';
import Image from 'next/image';
import HeroPhoto from './HeroPhoto';
import WhatsAppGate, { type GateLocale } from './WhatsAppGate';

interface SplitHeroProps {
  eyebrow: string;
  title: string;
  intro: string;
  /** A single wide photo. Use `images` instead for portrait photos. */
  image?: string;
  /** Portrait (3:4) photos shown side by side, uncropped. */
  images?: string[];
  imageAlt: string;
  regionNote?: string;
  itamambucaBadge?: boolean;
  ctaHref: string;
  ctaLabel: string;
  /** Saved with the lead when the CTA is a WhatsApp link (see WhatsAppGate). */
  ctaTopic?: string;
  /** Language of the WhatsApp gate's own text. */
  ctaLocale?: GateLocale;
  /** Optional second, smaller photo layered onto the main one. */
  accentImage?: string;
  /** Portrait treat photos layered as tilted prints over the main photo. */
  treats?: string[];
  /**
   * Extra content under the button, shown only on big screens (HERO_EXTRA_MEDIA), where the portrait
   * photo is tall enough to sit beside it. The text then starts at the top instead of floating in the middle.
   */
  extra?: React.ReactNode;
}

/**
 * Text panel beside a full-strength photo. On narrow screens the photo wraps
 * above the text (flex-wrap: wrap-reverse) so the image is still the first
 * thing seen. The photo is never overlaid or dimmed — that's the whole point.
 */
/** Where SplitHero's `extra` shows: wide and tall enough that the photo (sized to the window height) is taller than the text. */
export const HERO_EXTRA_MEDIA = '(min-width: 1500px) and (min-height: 1050px)';

export default function SplitHero({
  eyebrow, title, intro, image, images, imageAlt, regionNote, itamambucaBadge, ctaHref, ctaLabel, ctaTopic, ctaLocale, accentImage, treats, extra,
}: SplitHeroProps) {
  const fitPortrait = images?.length === 1;
  const ctaStyle: React.CSSProperties = { alignSelf: 'flex-start', padding: '1rem 2.25rem', fontSize: '1rem', letterSpacing: '1px' };
  // "#ser-parceiro" jumps to the form on the same page; anything else is a WhatsApp link behind the gate.
  // "Parcerias para Hotéis" -> small kicker + a huge "HOTÉIS", so a visitor knows at a glance which program this is.
  const m = eyebrow.match(/^(Parcerias para|Partnerships for)\s+(.+)$/i);
  const kicker = m ? m[1] : null;
  const category = m ? m[2] : eyebrow;
  return (
    <section style={{ display: 'flex', flexWrap: 'wrap-reverse', background: '#2a1a12', overflow: 'hidden' }}>
      {/* Text panel */}
      <div style={{
        flex: '1 1 460px', display: 'flex', flexDirection: 'column', justifyContent: extra ? 'flex-start' : 'center',
        padding: 'clamp(2rem, 6vw, 5.5rem) clamp(1.5rem, 5vw, 4.5rem)',
        position: 'relative',
      }}>
        {kicker && (
          <span style={{ color: 'rgba(253,250,243,0.75)', letterSpacing: '0.28em', textTransform: 'uppercase', fontSize: 'clamp(0.85rem, 1.3vw, 1.05rem)', fontWeight: 600, marginBottom: '0.5rem' }}>
            {kicker}
          </span>
        )}
        <span style={{ fontFamily: 'var(--font-heading)', color: '#c9a257', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.02em', lineHeight: 1.05, fontSize: 'clamp(2.4rem, 6.2vw, 5rem)', marginBottom: '1.25rem', overflowWrap: 'anywhere' }}>
          {category}
        </span>
        <div style={{ width: '56px', height: '3px', background: '#c9a257', marginBottom: '1.75rem' }} />
        <h1 style={{ color: '#faf5ec', fontSize: 'clamp(1.5rem, 2.6vw, 2.2rem)', lineHeight: 1.25, marginBottom: '1.5rem' }}>
          {title}
        </h1>
        <p style={{ color: 'rgba(253,250,243,0.82)', fontSize: '1.08rem', lineHeight: 1.85, maxWidth: '540px', marginBottom: '1.75rem' }}>
          {intro}
        </p>
        {regionNote && (
          <p style={{ alignSelf: 'flex-start', background: 'rgba(212,175,55,0.14)', border: '1px solid rgba(212,175,55,0.5)', color: '#faf5ec', padding: '0.5rem 1.15rem', borderRadius: '30px', fontSize: '0.965rem', lineHeight: 1.5, marginBottom: '1.75rem' }}>
            📍 {regionNote}
          </p>
        )}
        {ctaHref.startsWith('#') ? (
          <a href={ctaHref} className="btn btn-secondary" style={ctaStyle}>{ctaLabel}</a>
        ) : (
          <WhatsAppGate
            href={ctaHref}
            topic={ctaTopic || eyebrow}
            tags={['parceiro']}
            locale={ctaLocale}
            className="btn btn-secondary"
            style={ctaStyle}
          >
            {ctaLabel}
          </WhatsAppGate>
        )}
        {extra && (
          <>
            <style>{`.sh-extra { display: none; } @media ${HERO_EXTRA_MEDIA} { .sh-extra { display: block; margin-top: 2.5rem; } }`}</style>
            <div className="sh-extra">{extra}</div>
          </>
        )}
      </div>

      {/* Photo */}
      {/* One portrait photo: on phones it is full-bleed like any other. On wide screens it floats, centred in the right half,
          sized to the window's height (146px = banner + menu) so it shows whole, instead of hugging the edge and leaving the
          middle of the page empty. */}
      {fitPortrait && <style>{`.sh-fit-col { flex: 1 1 460px; display: flex; } .sh-photo-fit { flex: 1 1 auto; }
        @media (min-width: 960px) {
          .sh-fit-col { align-items: center; justify-content: center; padding: 3rem clamp(1.5rem, 4vw, 4.5rem) 3rem 0; }
          .sh-photo-fit { flex: 0 0 auto; width: min(100%, calc((100svh - 146px - 6rem) * 0.75)); }
          .sh-photo-fit > :first-child { border-radius: 18px; overflow: hidden; box-shadow: 0 30px 70px rgba(0,0,0,0.5); }
          .sh-photo-fit > .sh-frame { border-radius: 10px; }
        }`}</style>}
      <PhotoColumn fit={fitPortrait}>
      <div className={fitPortrait ? 'sh-photo-fit' : undefined} style={{ flex: fitPortrait ? undefined : '1 1 460px', position: 'relative', minHeight: images?.length ? undefined : 'clamp(360px, 46vw, 760px)', display: images?.length ? 'grid' : 'block', gridTemplateColumns: images?.length ? `repeat(${images.length}, 1fr)` : undefined, gap: '4px' }}>
        {images?.length ? images.map((src, i) => (
          <HeroPhoto key={i} src={src} alt={`${imageAlt} ${i + 1}`} preload sizes={`(min-width: 900px) ${Math.round(50 / images.length)}vw, ${Math.round(100 / images.length)}vw`}
            style={{ aspectRatio: '3 / 4' }} />
        )) : (
          <HeroPhoto src={image ?? ''} alt={imageAlt} preload sizes="(min-width: 900px) 50vw, 100vw"
            style={{ position: 'absolute', inset: 0 }} />
        )}
        {/* Thin gold inner frame */}
        <div className="sh-frame" style={{ position: 'absolute', inset: 'clamp(12px, 1.6vw, 22px)', border: '1px solid rgba(212,175,55,0.7)', pointerEvents: 'none' }} />
        {accentImage && (
          <HeroPhoto src={accentImage} alt="" preload fadeFrame sizes="(min-width: 900px) 16vw, 30vw" style={{
            position: 'absolute', left: 'clamp(24px, 4vw, 56px)', bottom: 'clamp(24px, 4vw, 56px)',
            width: 'clamp(110px, 16vw, 200px)', aspectRatio: '1', borderRadius: '14px',
            border: '3px solid #faf5ec', boxShadow: '0 18px 40px rgba(0,0,0,0.4)', transform: 'rotate(-5deg)',
          }} />
        )}
        {treats && treats.length > 0 && (
          <div style={{ position: 'absolute', left: 'clamp(20px, 3.5vw, 56px)', bottom: 'clamp(20px, 3.5vw, 56px)', display: 'flex' }}>
            {treats.map((src, i) => (
              <HeroPhoto
                key={src}
                src={src}
                alt={`${imageAlt} — doces ${i + 1}`}
                preload
                fadeFrame
                sizes="(min-width: 900px) 13vw, 30vw"
                style={{
                  width: fitPortrait ? 'clamp(96px, 7.5vw, 150px)' : 'clamp(96px, 13vw, 210px)', aspectRatio: '3 / 4', borderRadius: '12px',
                  border: '3px solid #faf5ec', boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
                  transform: `rotate(${i % 2 === 0 ? -5 : 4}deg) translateY(${i % 2 === 0 ? 0 : -18}px)`,
                  marginLeft: i === 0 ? 0 : 'clamp(-34px, -2.5vw, -18px)',
                }}
              />
            ))}
          </div>
        )}
        {itamambucaBadge && (
          <div style={{ position: 'absolute', top: 'clamp(24px, 3vw, 40px)', right: 'clamp(24px, 3vw, 40px)', width: '84px', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.45))' }}>
            <Image src="/itamambuca-lockup.png" alt="The Tropical Bakery — Itamambuca" width={172} height={220} style={{ width: '100%', height: 'auto' }} />
          </div>
        )}
      </div>
      </PhotoColumn>
    </section>
  );
}

/** The centring column around a fitted portrait photo; nothing for the other layouts. */
function PhotoColumn({ fit, children }: { fit: boolean; children: React.ReactNode }) {
  return fit ? <div className="sh-fit-col">{children}</div> : <>{children}</>;
}
