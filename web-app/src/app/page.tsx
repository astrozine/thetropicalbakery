'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { useTranslateLang } from '@/lib/useTranslateLang';
import { shellHref, type ShellLang } from '@/lib/shellCopy';
import SpEventCard from '@/components/sp/SpEventCard';
import { SP_WORKSHOP_ON } from '@/lib/spWorkshop';

/*
 * Home page, simple version (Andrew, 2026-11-13): "more simple and get people hungry".
 * Dolly is not selling the weekly tasting box right now, so the home shows the boxes she has made
 * as a showcase of the look and style, with no prices, stock or "buy now".
 * The old box-selling home is saved in src/components/home/BoxSaleHome.tsx (see the note there).
 */

// The boxes Dolly has already made: real photos, shown as a showcase only.
const BOXES = [
  { src: '/treats/media_1789712814475.jpg', alt: 'Caixa aberta com o selo da The Tropical Bakery' },
  { src: '/treats/media_1789712796150.jpg', alt: 'Caixa da Dolly com doces de frutas vermelhas, chocolate e cookies' },
  { src: '/treats/media_1789712998942.jpg', alt: 'Caixa de doces com bombom branco e cookies' },
];

// Everything on the site. The four with a `cut` are the big doors under the hero (a cut-out photo standing in front of
// a flat colour bed); the rest are a line of links under them.
// Each line in Portuguese, then English, Spanish, Dutch and German.
type L4 = Record<Exclude<ShellLang, 'pt'>, string>;
const OFFERS: { href: string; cut?: string; tone?: string; title: string; text: string; t: L4; x: L4 }[] = [
  { href: '/receitas', cut: 'tart', tone: 'guava', title: 'Receitas grátis', text: 'Duas receitas no seu e-mail',
    t: { en: 'Free recipes', es: 'Recetas gratis', nl: 'Gratis recepten', de: 'Gratis-Rezepte' },
    x: { en: 'Two recipes in your inbox', es: 'Dos recetas en tu correo', nl: 'Twee recepten in je mailbox', de: 'Zwei Rezepte per E-Mail' } },
  { href: '/sweet-escape/pt', title: 'E-book Sweet Escape', text: 'As receitas da Dolly',
    t: { en: 'Sweet Escape e-book', es: 'E-book Sweet Escape', nl: 'E-book Sweet Escape', de: 'E-Book Sweet Escape' },
    x: { en: 'Dolly’s recipes', es: 'Las recetas de Dolly', nl: 'De recepten van Dolly', de: 'Dollys Rezepte' } },
  { href: '/menu', cut: 'bundt', tone: 'mango', title: 'Doces para eventos', text: 'Festas, mesas e presentes',
    t: { en: 'Treats for events', es: 'Dulces para eventos', nl: 'Lekkernijen voor events', de: 'Süßes für Events' },
    x: { en: 'Parties, tables and gifts', es: 'Fiestas, mesas y regalos', nl: 'Feesten, tafels en cadeaus', de: 'Feiern, Buffets und Geschenke' } },
  { href: '/brunch', title: 'Brunch com a Dolly', text: 'Uma manhã à mesa',
    t: { en: 'Brunch with Dolly', es: 'Brunch con Dolly', nl: 'Brunch met Dolly', de: 'Brunch mit Dolly' },
    x: { en: 'A morning at the table', es: 'Una mañana a la mesa', nl: 'Een ochtend aan tafel', de: 'Ein Vormittag am Tisch' } },
  { href: '/cursos', cut: 'spatula', tone: 'teal', title: 'Cursos', text: 'Aprenda a fazer',
    t: { en: 'Classes', es: 'Cursos', nl: 'Cursussen', de: 'Kurse' },
    x: { en: 'Learn to make them', es: 'Aprende a hacerlos', nl: 'Leer ze zelf maken', de: 'Selbst machen lernen' } },
  { href: '/retreats', title: 'Retiros', text: 'Dias em Itamambuca',
    t: { en: 'Retreats', es: 'Retiros', nl: 'Retreats', de: 'Retreats' },
    x: { en: 'Days in Itamambuca', es: 'Días en Itamambuca', nl: 'Dagen in Itamambuca', de: 'Tage in Itamambuca' } },
  { href: '/coaching', cut: 'lime', tone: 'leaf', title: 'Coaching', text: 'Comer melhor, com a Dolly',
    t: { en: 'Coaching', es: 'Coaching', nl: 'Coaching', de: 'Coaching' },
    x: { en: 'Eat better, with Dolly', es: 'Come mejor, con Dolly', nl: 'Beter eten, met Dolly', de: 'Besser essen, mit Dolly' } },
  { href: '/vontade', title: 'App Bateu Vontade', text: 'Doce saudável na hora',
    t: { en: 'App “Bateu Vontade”', es: 'App “Bateu Vontade”', nl: 'App “Bateu Vontade”', de: 'App „Bateu Vontade“' },
    x: { en: 'A healthy treat, right now', es: 'Un dulce sano al instante', nl: 'Gezonde zoetigheid, meteen', de: 'Gesundes Süßes, sofort' } },
  { href: '/b2b', title: 'Parcerias', text: 'Para cafés e hotéis',
    t: { en: 'Partnerships', es: 'Alianzas', nl: 'Samenwerkingen', de: 'Partnerschaften' },
    x: { en: 'For cafés and hotels', es: 'Para cafés y hoteles', nl: 'Voor cafés en hotels', de: 'Für Cafés und Hotels' } },
];

/*
 * The home page in the languages we write ourselves (Andrew, 2026-11-17). Google Translate made the hero say
 * "Mouthwatering sweets ." (one huge word that ran into the photos) and "between the Atlantic Forest and the sea".
 * Visitors who pick English, Spanish, Dutch or German get these lines instead, marked so Google leaves them alone.
 * Our rule: a jungle and an ocean, and Portuguese names stay Portuguese, in quotes: “Mata Atlântica”.
 */
const COPY = {
  pt: {
    title: ['Doces que dão ', 'água na boca', '.'], text: 'Veganos, feitos à mão pela Dolly, entre a Mata Atlântica e o mar.',
    pills: ['100% vegetal', 'Sem trigo', 'Feito à mão'], see: 'Ver os doces', free: 'Receitas grátis', offers: 'O que tem por aqui',
    boxKicker: 'Já saiu da nossa cozinha', boxTitle: 'As caixas da Dolly', boxLead: 'Papel listrado, selo dourado e doces que mudam a cada edição.',
    meet: 'Conheça a Dolly', also: 'Também por aqui',
  },
  en: {
    title: ['Treats that make your ', 'mouth water', '.'], text: 'Vegan and handmade by Dolly, between the “Mata Atlântica” jungle and the ocean.',
    pills: ['100% plant-based', 'Wheat-free', 'Handmade'], see: 'See the treats', free: 'Free recipes', offers: 'What you’ll find here',
    boxKicker: 'Fresh from our kitchen', boxTitle: 'Dolly’s boxes', boxLead: 'Striped paper, a gold seal, and treats that change with every edition.',
    meet: 'Meet Dolly', also: 'Also here',
  },
  es: {
    title: ['Dulces que hacen ', 'agua la boca', '.'], text: 'Veganos y hechos a mano por Dolly, entre la selva de la “Mata Atlântica” y el océano.',
    pills: ['100% vegetal', 'Sin trigo', 'Hecho a mano'], see: 'Ver los dulces', free: 'Recetas gratis', offers: 'Lo que encontrarás aquí',
    boxKicker: 'Recién salido de nuestra cocina', boxTitle: 'Las cajas de Dolly', boxLead: 'Papel a rayas, sello dorado y dulces que cambian en cada edición.',
    meet: 'Conoce a Dolly', also: 'También aquí',
  },
  nl: {
    title: ['Zoetigheid om van te ', 'watertanden', '.'], text: 'Vegan en met de hand gemaakt door Dolly, tussen de jungle van de “Mata Atlântica” en de oceaan.',
    pills: ['100% plantaardig', 'Tarwevrij', 'Handgemaakt'], see: 'Bekijk de lekkernijen', free: 'Gratis recepten', offers: 'Wat je hier vindt',
    boxKicker: 'Vers uit onze keuken', boxTitle: 'De dozen van Dolly', boxLead: 'Gestreept papier, een gouden zegel en lekkernijen die elke editie anders zijn.',
    meet: 'Maak kennis met Dolly', also: 'Ook hier',
  },
  de: {
    title: ['Süßes, das ', 'glücklich macht', '.'], text: 'Vegan, von Dolly von Hand gemacht, zwischen dem Dschungel der „Mata Atlântica“ und dem Ozean.',
    pills: ['100 % pflanzlich', 'Weizenfrei', 'Handgemacht'], see: 'Zu den Leckereien', free: 'Gratis-Rezepte', offers: 'Was es hier gibt',
    boxKicker: 'Frisch aus unserer Küche', boxTitle: 'Dollys Boxen', boxLead: 'Gestreiftes Papier, ein goldenes Siegel und Süßes, das bei jeder Ausgabe wechselt.',
    meet: 'Lerne Dolly kennen', also: 'Auch hier',
  },
} satisfies Record<ShellLang, unknown>;


/** Cut-outs of Dolly's own photos (public/cut), so the things on the page stand in front of the garden. */
const cut = (name: string) => `/cut/${name}.webp`;

/** The hero's layers lean a little with the mouse, the near ones more than the far ones. Computers only. */
function useLean() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia('(hover: hover) and (min-width: 760px) and (prefers-reduced-motion: no-preference)').matches) return;
    const move = (e: PointerEvent) => {
      el.style.setProperty('--x', String((e.clientX / innerWidth - 0.5) * -2));
      el.style.setProperty('--y', String((e.clientY / innerHeight - 0.5) * -2));
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  return ref;
}

export default function Home() {
  const tl = useTranslateLang();
  // Our own words for the languages we write; any other language (French, Italian) is left to Google.
  const lang: ShellLang = tl in COPY ? (tl as ShellLang) : 'pt';
  const c = COPY[lang];
  const own = lang !== 'pt';
  const stage = useLean();
  const title = (o: (typeof OFFERS)[number]) => (own ? o.t[lang as keyof L4] : o.title);
  return (
    // Keyed by language so React draws fresh text (Google swaps text nodes out, and React would update the old ones).
    <main key={lang} className={own ? 'hm notranslate' : 'hm'} translate={own ? 'no' : undefined} lang={own ? lang : undefined}>
      <style>{CSS}</style>

      {/* Hero: one line, two buttons, and Dolly stepping out of a niche in the garden with her tray */}
      <section className="hm-hero">
        <div className="hm-hero__copy">
          <img className="hm-hero__logo" src="/hero-logo-transparent.png" alt="The Tropical Bakery" />
          <p className="hm-kicker">Itamambuca · Ubatuba</p>
          <h1 className="hm-hero__title">{c.title[0]}<em>{c.title[1]}</em>{c.title[2]}</h1>
          <p className="hm-hero__text">{c.text}</p>
          <div className="hm-hero__ctas">
            <Link href={shellHref('/menu', lang)} className="hm-btn hm-btn--gold">{c.see}</Link>
            <Link href={shellHref('/receitas', lang)} className="hm-btn hm-btn--ghost">{c.free}</Link>
          </div>
          <ul className="hm-pills">{c.pills.map(p => <li key={p}>{p}</li>)}</ul>
        </div>
        <div className="hm-stage" ref={stage}>
          <i className="hm-bed hm-bed--mango" /><i className="hm-bed hm-bed--guava" /><i className="hm-niche" />
          <img className="hm-stage__dolly" src={cut('dolly')} alt="Dolly com uma tábua cheia dos seus doces" fetchPriority="high" />
          <img className="hm-stage__slice" src={cut('slice')} alt="Fatia de torta com calda de frutas vermelhas" />
          <img className="hm-stage__tower" src={cut('tower')} alt="Bolo de chocolate em camadas com uma cereja" />
          {/* Phones only: the pineapple seal arrives, sways once like a hanging sign, then settles in the corner */}
          <span className="hm-seal" aria-hidden="true"><span className="hm-seal__pop"><img src="/hero-logo-transparent.png" alt="" /></span></span>
        </div>
      </section>
      {/* The Copacabana promenade wave (Burle Marx) closes the dark hero */}
      <div className="bm-calcadao" aria-hidden="true" />

      {/* News (Dolly, 2026-12-08): the Dec 26 São Paulo class. Hides itself after the day. */}
      {SP_WORKSHOP_ON && <section className="hm-wrap hm-news" aria-label="Novidade"><SpEventCard variant="news" /></section>}

      {/* Four doors, then the rest of the site in one line */}
      <nav className="hm-wrap hm-doors" aria-label={c.offers}>
        <div className="hm-doors__grid">
          {OFFERS.filter(o => o.cut).map(o => (
            <Link key={o.href} href={shellHref(o.href, lang)} className={`hm-door hm-door--${o.tone}`}>
              <img className={`hm-door__${o.cut}`} src={cut(o.cut!)} alt="" loading="lazy" />
              <span><b>{title(o)}</b><small>{own ? o.x[lang as keyof L4] : o.text}</small></span>
            </Link>
          ))}
        </div>
        <p className="hm-also">
          <span>{c.also}</span>
          {OFFERS.filter(o => !o.cut).map(o => <Link key={o.href} href={shellHref(o.href, lang)}>{title(o)}</Link>)}
        </p>
      </nav>

      {/* The boxes Dolly has made (nothing to buy), laid on the table like prints */}
      <section id="caixas" className="hm-boxes">
        <div className="hm-wrap hm-boxes__in">
          <div>
            <h2 className="hm-h2">{c.boxTitle}</h2>
            <p className="hm-lead">{c.boxLead}</p>
            <Link href="/dolly" className="hm-btn hm-btn--gold">{c.meet}</Link>
          </div>
          <div className="hm-fan">
            {BOXES.map(b => <img key={b.src} src={optimizedSrc(b.src, 750)} alt={b.alt} loading="lazy" />)}
          </div>
        </div>
      </section>

    </main>
  );
}

const CSS = `
.hm { background: #faf5ec; color: #2a1a12; overflow-x: clip; }
.hm-wrap { max-width: 1200px; margin: 0 auto; padding: 0 1.25rem; }
.hm-h2 { margin: 0 0 0.8rem; font-family: var(--font-heading); font-weight: 500; font-size: clamp(2.3rem, 5vw, 4rem); line-height: 1.04; letter-spacing: -0.02em; color: #faf5ec; text-wrap: balance; }
.hm-lead { margin: 0 0 1.6rem; max-width: 30ch; color: #e6efe9; font-size: clamp(1.1rem, 1.6vw, 1.3rem); line-height: 1.5; text-wrap: pretty; }
.hm-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 58px; padding: 0 1.7rem; font-weight: 600; font-size: 1.05rem; letter-spacing: 0.03em; text-decoration: none; transition: background .2s, color .2s, border-color .2s, transform .2s, box-shadow .2s; }
.hm-btn--gold { background: linear-gradient(#e0ba70, #c39a4c); color: #2a1a12; box-shadow: inset 0 1px 0 rgba(255,255,255,0.5), 0 3px 0 #8d6b2c, 0 10px 18px rgba(0,0,0,0.3); }
.hm-btn--gold:hover { background: linear-gradient(#ebca86, #cfa657); }
.hm-btn--gold:active { transform: translateY(3px); box-shadow: inset 0 1px 0 rgba(255,255,255,0.5), 0 0 0 #8d6b2c, 0 4px 8px rgba(0,0,0,0.3); }
.hm-btn--ghost { border: 1.5px solid rgba(250,245,236,0.6); color: #faf5ec; }
.hm-btn--ghost:hover { border-color: #f0cf6a; color: #f0cf6a; }

/* hero: words left, stage right. Depth = far beds, a carved niche, Dolly, then the treats in front of everything. */
.hm-hero { position: relative; z-index: 1; background: radial-gradient(90% 90% at 70% 40%, #4a3022 0%, #2a1a12 70%); color: #faf5ec; }
.hm-hero__copy { min-width: 0; container-type: inline-size; padding: 1rem 1.25rem 1.4rem; }
.hm-hero__logo { display: none; }
.hm-kicker { margin: 0 0 0.35rem; font-size: 1rem; font-weight: 600; letter-spacing: 0.04em; color: #f0cf6a; }
.hm-hero__title { margin: 0 0 0.7rem; font-family: var(--font-heading); font-weight: 500; font-size: clamp(2.5rem, 13cqi, 6rem); line-height: 0.98; letter-spacing: -0.025em; color: #fbf4e8; text-wrap: balance; overflow-wrap: break-word; }
.hm-hero__title em { font-style: italic; color: #ee8c9c; }
.hm-hero__text { margin: 0 0 1.1rem; max-width: 34ch; color: #eadfcb; font-size: clamp(1.1rem, 1.7vw, 1.35rem); line-height: 1.45; text-wrap: pretty; }
.hm-hero__ctas { display: flex; flex-wrap: wrap; gap: 0.7rem; }
.hm-pills { list-style: none; display: none; flex-wrap: wrap; gap: 0.3rem 1rem; margin: 1.5rem 0 0; padding: 0; }
.hm-pills li { color: #eadfcb; font-size: 1rem; }
.hm-pills li::before { content: ''; display: inline-block; width: 9px; height: 7px; border-radius: 58% 42% 46% 54% / 44% 52% 48% 56%; background: #ee8c9c; margin-right: 0.5rem; vertical-align: middle; }
@media (max-width: 759px) { .hm-hero { display: flex; flex-direction: column-reverse; } .hm-hero__ctas .hm-btn { flex: 1 1 auto; padding: 0 1rem; } }

.hm-stage { --x: 0; --y: 0; position: relative; height: 350px; }
.hm-stage > * { position: absolute; }
.hm-stage img { display: block; height: auto; }
.hm-bed { box-shadow: 0 0 0 2px #c9a257, 0 22px 34px rgba(0,0,0,0.5); transition: translate .5s cubic-bezier(0.16, 1, 0.3, 1); translate: calc(var(--x) * 4px) calc(var(--y) * 4px); }
.hm-bed--mango { left: 7%; top: 21%; width: 34%; height: 62%; border-radius: 58% 42% 46% 54% / 44% 52% 48% 56%; background: radial-gradient(#2a1a12 2.6px, transparent 3.1px) 0 0 / 17px 17px, #e2b04a; }
.hm-bed--guava { right: 5%; bottom: 6%; width: 38%; height: 60%; border-radius: 40% 60% 56% 44% / 58% 42% 58% 42%; background: repeating-linear-gradient(62deg, #ee8c9c 0 8px, #7c3340 8px 12px); }
.hm-niche { left: 50%; bottom: 0; width: 52%; height: 90%; margin-left: -26%; border-radius: 999px 999px 0 0; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='18'%3E%3Cpath d='M0 9Q11 1 22 9T44 9' fill='none' stroke='%23faf5ec' stroke-opacity='.75' stroke-width='2.2'/%3E%3C/svg%3E"), #1e5d54;
  box-shadow: inset 0 26px 46px rgba(0,0,0,0.62), inset 14px 0 30px rgba(0,0,0,0.35), 0 0 0 4px #2a1a12, 0 0 0 7px #c9a257, 0 24px 40px rgba(0,0,0,0.5); clip-path: inset(-40px -40px 0 -40px); }
.hm-stage__dolly { left: 50%; bottom: 0; width: 282px; margin-left: -141px; filter: drop-shadow(0 16px 16px rgba(0,0,0,0.5)); transition: translate .5s cubic-bezier(0.16, 1, 0.3, 1); translate: calc(var(--x) * 9px) 0; clip-path: inset(-40px -40px 0 -40px); }
.hm-stage__slice, .hm-stage__tower { transition: translate .5s cubic-bezier(0.16, 1, 0.3, 1); translate: calc(var(--x) * 20px) calc(var(--y) * 12px); filter: drop-shadow(0 14px 10px rgba(0,0,0,0.5)) drop-shadow(0 3px 3px rgba(0,0,0,0.35)); }
.hm-stage__slice { left: 2%; bottom: -4px; width: 31%; }
.hm-stage__tower { right: 3%; bottom: -8px; width: 22%; }
@media (min-width: 760px) {
  .hm-hero { display: grid; grid-template-columns: minmax(0, 46fr) minmax(0, 54fr); align-items: stretch; min-height: min(calc(100svh - 150px), 760px); padding-right: max(0rem, calc((100vw - 1340px) / 2)); }
  .hm-hero__copy { align-self: center; padding: 1.5rem 1.5rem 1.5rem max(1.5rem, calc((100vw - 1160px) / 2)); }
  .hm-hero__logo { display: block; width: clamp(76px, 7vw, 108px); height: auto; margin: 0 0 1.2rem; transform: rotate(-4deg); filter: drop-shadow(0 14px 22px rgba(0,0,0,0.5)); }
  .hm-hero__title { font-size: clamp(2.8rem, 14cqi, 5.6rem); }
  .hm-pills { display: flex; }
  .hm-stage { height: auto; min-height: 520px; container-type: size; }
  .hm-stage > * { --u: min(1cqh, 1.18cqw); }
  .hm-stage .hm-stage__dolly { width: auto; height: calc(97 * var(--u)); max-width: none; margin: 0; translate: calc(-50% + var(--x) * 9px) 0; }
  .hm-bed--mango { height: calc(62 * var(--u)); top: auto; bottom: calc(17 * var(--u)); }
  .hm-bed--guava { height: calc(60 * var(--u)); }
  .hm-niche { width: calc(56 * var(--u)); margin-left: calc(-28 * var(--u)); height: calc(88 * var(--u)); }
  .hm-stage__slice { width: calc(34 * var(--u)); left: 0; bottom: -34px; }
  .hm-stage__tower { width: calc(25 * var(--u)); right: 5%; bottom: -46px; }
}

/* Phone hero seal (Andrew, 2026-11-22): the pineapple logo arrives, sways once like a hanging shop sign and settles.
   Since Dolly stands in the middle (2026-12-23) it settles in the corner. Computers keep the logo above the title. */
.hm-stage .hm-seal { display: none; }
@media (max-width: 759px) {
  .hm-stage .hm-seal { display: block; left: 5%; top: 14px; width: 74px; pointer-events: none; }
  .hm-seal__pop { display: block; transform-origin: 0 0; animation: hm-seal-pop 4.2s linear 0.7s both; }
  .hm-seal img { display: block; width: 100%; height: auto; transform-origin: 50% 3%;
    filter: drop-shadow(0 12px 14px rgba(0,0,0,0.45)) drop-shadow(0 2px 4px rgba(0,0,0,0.3));
    animation: hm-seal-swing 4.2s linear 0.7s both; }}
/* Generated from a spring (the size) and a damped pendulum (the swing, hung from the top of the sign), so it moves like a real object. */
@keyframes hm-seal-pop {
  0.0% { opacity: 0.000; transform: translateY(16.0px) scale(0.4500); }
  0.83% { opacity: 0.117; transform: translateY(14.1px) scale(0.5109); }
  1.67% { opacity: 0.233; transform: translateY(12.3px) scale(0.6588); }
  2.5% { opacity: 0.350; transform: translateY(10.4px) scale(0.8491); }
  3.33% { opacity: 0.467; transform: translateY(8.5px) scale(1.0485); }
  4.17% { opacity: 0.583; transform: translateY(6.7px) scale(1.2342); }
  5.0% { opacity: 0.700; transform: translateY(4.8px) scale(1.3924); }
  5.83% { opacity: 0.817; transform: translateY(2.9px) scale(1.5169); }
  6.67% { opacity: 0.933; transform: translateY(1.1px) scale(1.6069); }
  7.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6654); }
  8.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6973); }
  9.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.7087); }
  10.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.7054); }
  10.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6928); }
  11.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.6753); }
  12.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6564); }
  13.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6384); }
  14.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.6227); }
  15.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.6102); }
  15.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6010); }
  16.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.5948); }
  17.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.5913); }
  18.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.5898); }
  19.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.5899); }
  20.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.5909); }
  20.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.5925); }
  21.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.5943); }
  22.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.5960); }
  23.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.5975); }
  24.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.5988); }
  25.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.5997); }
  25.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6004); }
  26.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.6008); }
  27.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6010); }
  28.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6010); }
  29.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.6009); }
  30.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.6007); }
  30.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6006); }
  31.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.6004); }
  32.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6003); }
  33.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6001); }
  34.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  35.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  35.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.5999); }
  36.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.5999); }
  37.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.5999); }
  38.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.5999); }
  39.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.5999); }
  40.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.5999); }
  40.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  41.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  42.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  43.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  44.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  45.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  45.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  46.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  47.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  48.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  49.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  50.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  50.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  51.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  52.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  53.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  54.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  55.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  55.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  56.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  57.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  58.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  59.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.6000); }
  60.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.5910); }
  60.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.5407); }
  61.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.4626); }
  62.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.3720); }
  63.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.2805); }
  64.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.1957); }
  65.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.1223); }
  65.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.0627); }
  66.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.0173); }
  67.5% { opacity: 1.000; transform: translateY(0.0px) scale(0.9852); }
  68.33% { opacity: 1.000; transform: translateY(0.0px) scale(0.9646); }
  69.17% { opacity: 1.000; transform: translateY(0.0px) scale(0.9536); }
  70.0% { opacity: 1.000; transform: translateY(0.0px) scale(0.9499); }
  70.83% { opacity: 1.000; transform: translateY(0.0px) scale(0.9515); }
  71.67% { opacity: 1.000; transform: translateY(0.0px) scale(0.9565); }
  72.5% { opacity: 1.000; transform: translateY(0.0px) scale(0.9635); }
  73.33% { opacity: 1.000; transform: translateY(0.0px) scale(0.9712); }
  74.17% { opacity: 1.000; transform: translateY(0.0px) scale(0.9787); }
  75.0% { opacity: 1.000; transform: translateY(0.0px) scale(0.9855); }
  75.83% { opacity: 1.000; transform: translateY(0.0px) scale(0.9913); }
  76.67% { opacity: 1.000; transform: translateY(0.0px) scale(0.9960); }
  77.5% { opacity: 1.000; transform: translateY(0.0px) scale(0.9994); }
  78.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.0018); }
  79.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.0033); }
  80.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.0040); }
  80.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.0042); }
  81.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.0040); }
  82.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.0035); }
  83.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.0029); }
  84.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.0022); }
  85.0% { opacity: 1.000; transform: translateY(0.0px) scale(1.0016); }
  85.83% { opacity: 1.000; transform: translateY(0.0px) scale(1.0011); }
  86.67% { opacity: 1.000; transform: translateY(0.0px) scale(1.0006); }
  87.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.0002); }
  88.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.0000); }
  89.17% { opacity: 1.000; transform: translateY(0.0px) scale(0.9998); }
  90.0% { opacity: 1.000; transform: translateY(0.0px) scale(0.9997); }
  90.83% { opacity: 1.000; transform: translateY(0.0px) scale(0.9997); }
  91.67% { opacity: 1.000; transform: translateY(0.0px) scale(0.9997); }
  92.5% { opacity: 1.000; transform: translateY(0.0px) scale(0.9997); }
  93.33% { opacity: 1.000; transform: translateY(0.0px) scale(0.9997); }
  94.17% { opacity: 1.000; transform: translateY(0.0px) scale(0.9998); }
  95.0% { opacity: 1.000; transform: translateY(0.0px) scale(0.9998); }
  95.83% { opacity: 1.000; transform: translateY(0.0px) scale(0.9999); }
  96.67% { opacity: 1.000; transform: translateY(0.0px) scale(0.9999); }
  97.5% { opacity: 1.000; transform: translateY(0.0px) scale(1.0000); }
  98.33% { opacity: 1.000; transform: translateY(0.0px) scale(1.0000); }
  99.17% { opacity: 1.000; transform: translateY(0.0px) scale(1.0000); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes hm-seal-swing {
  0.0% { transform: rotate(0.00deg); }
  0.83% { transform: rotate(0.00deg); }
  1.67% { transform: rotate(0.00deg); }
  2.5% { transform: rotate(0.00deg); }
  3.33% { transform: rotate(0.00deg); }
  4.17% { transform: rotate(0.00deg); }
  5.0% { transform: rotate(0.00deg); }
  5.83% { transform: rotate(0.00deg); }
  6.67% { transform: rotate(0.00deg); }
  7.5% { transform: rotate(0.00deg); }
  8.33% { transform: rotate(0.00deg); }
  9.17% { transform: rotate(0.00deg); }
  10.0% { transform: rotate(0.00deg); }
  10.83% { transform: rotate(0.42deg); }
  11.67% { transform: rotate(3.19deg); }
  12.5% { transform: rotate(5.50deg); }
  13.33% { transform: rotate(7.21deg); }
  14.17% { transform: rotate(8.27deg); }
  15.0% { transform: rotate(8.64deg); }
  15.83% { transform: rotate(8.36deg); }
  16.67% { transform: rotate(7.50deg); }
  17.5% { transform: rotate(6.17deg); }
  18.33% { transform: rotate(4.52deg); }
  19.17% { transform: rotate(2.67deg); }
  20.0% { transform: rotate(0.79deg); }
  20.83% { transform: rotate(-0.98deg); }
  21.67% { transform: rotate(-2.54deg); }
  22.5% { transform: rotate(-3.79deg); }
  23.33% { transform: rotate(-4.65deg); }
  24.17% { transform: rotate(-5.11deg); }
  25.0% { transform: rotate(-5.17deg); }
  25.83% { transform: rotate(-4.84deg); }
  26.67% { transform: rotate(-4.20deg); }
  27.5% { transform: rotate(-3.31deg); }
  28.33% { transform: rotate(-2.25deg); }
  29.17% { transform: rotate(-1.13deg); }
  30.0% { transform: rotate(-0.01deg); }
  30.83% { transform: rotate(1.01deg); }
  31.67% { transform: rotate(1.87deg); }
  32.5% { transform: rotate(2.52deg); }
  33.33% { transform: rotate(2.94deg); }
  34.17% { transform: rotate(3.12deg); }
  35.0% { transform: rotate(3.05deg); }
  35.83% { transform: rotate(2.77deg); }
  36.67% { transform: rotate(2.31deg); }
  37.5% { transform: rotate(1.73deg); }
  38.33% { transform: rotate(1.07deg); }
  39.17% { transform: rotate(0.39deg); }
  40.0% { transform: rotate(-0.26deg); }
  40.83% { transform: rotate(-0.84deg); }
  41.67% { transform: rotate(-1.31deg); }
  42.5% { transform: rotate(-1.64deg); }
  43.33% { transform: rotate(-1.83deg); }
  44.17% { transform: rotate(-1.87deg); }
  45.0% { transform: rotate(-1.78deg); }
  45.83% { transform: rotate(-1.56deg); }
  46.67% { transform: rotate(-1.25deg); }
  47.5% { transform: rotate(-0.88deg); }
  48.33% { transform: rotate(-0.47deg); }
  49.17% { transform: rotate(-0.07deg); }
  50.0% { transform: rotate(0.31deg); }
  50.83% { transform: rotate(0.63deg); }
  51.67% { transform: rotate(0.88deg); }
  52.5% { transform: rotate(1.05deg); }
  53.33% { transform: rotate(1.12deg); }
  54.17% { transform: rotate(1.11deg); }
  55.0% { transform: rotate(1.02deg); }
  55.83% { transform: rotate(0.86deg); }
  56.67% { transform: rotate(0.66deg); }
  57.5% { transform: rotate(0.42deg); }
  58.33% { transform: rotate(0.18deg); }
  59.17% { transform: rotate(-0.06deg); }
  60.0% { transform: rotate(-0.27deg); }
  60.83% { transform: rotate(-0.45deg); }
  61.67% { transform: rotate(-0.58deg); }
  62.5% { transform: rotate(-0.65deg); }
  63.33% { transform: rotate(-0.68deg); }
  64.17% { transform: rotate(-0.65deg); }
  65.0% { transform: rotate(-0.58deg); }
  65.83% { transform: rotate(-0.47deg); }
  66.67% { transform: rotate(-0.34deg); }
  67.5% { transform: rotate(-0.19deg); }
  68.33% { transform: rotate(-0.05deg); }
  69.17% { transform: rotate(0.09deg); }
  70.0% { transform: rotate(0.21deg); }
  70.83% { transform: rotate(0.31deg); }
  71.67% { transform: rotate(0.37deg); }
  72.5% { transform: rotate(0.40deg); }
  73.33% { transform: rotate(0.40deg); }
  74.17% { transform: rotate(0.38deg); }
  75.0% { transform: rotate(0.32deg); }
  75.83% { transform: rotate(0.25deg); }
  76.67% { transform: rotate(0.17deg); }
  77.5% { transform: rotate(0.08deg); }
  78.33% { transform: rotate(-0.01deg); }
  79.17% { transform: rotate(-0.09deg); }
  80.0% { transform: rotate(-0.15deg); }
  80.83% { transform: rotate(-0.20deg); }
  81.67% { transform: rotate(-0.23deg); }
  82.5% { transform: rotate(-0.24deg); }
  83.33% { transform: rotate(-0.24deg); }
  84.17% { transform: rotate(-0.21deg); }
  85.0% { transform: rotate(-0.18deg); }
  85.83% { transform: rotate(-0.13deg); }
  86.67% { transform: rotate(-0.08deg); }
  87.5% { transform: rotate(-0.02deg); }
  88.33% { transform: rotate(0.03deg); }
  89.17% { transform: rotate(0.07deg); }
  90.0% { transform: rotate(0.11deg); }
  90.83% { transform: rotate(0.13deg); }
  91.67% { transform: rotate(0.14deg); }
  92.5% { transform: rotate(0.15deg); }
  93.33% { transform: rotate(0.14deg); }
  94.17% { transform: rotate(0.12deg); }
  95.0% { transform: rotate(0.09deg); }
  95.83% { transform: rotate(0.07deg); }
  96.67% { transform: rotate(0.03deg); }
  97.5% { transform: rotate(0.00deg); }
  98.33% { transform: rotate(-0.03deg); }
  99.17% { transform: rotate(-0.05deg); }
  100% { transform: rotate(0deg); }
}
@media (prefers-reduced-motion: reduce) {
  .hm-seal img, .hm-seal__pop { animation: none; }
}


.hm-news { padding-top: 1.6rem; }

/* doors: each treat stands on its colour bed and reaches out over the top of it */
.hm-doors { padding-top: clamp(4.2rem, 8vw, 7rem); padding-bottom: clamp(2rem, 4vw, 3.4rem); }
.hm-doors__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3.6rem 0.9rem; }
.hm-door { position: relative; display: flex; flex-direction: column; padding: 8.4rem 0.9rem 1.1rem; color: #2a1a12; text-decoration: none; background: var(--bed);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.4), 0 2px 3px rgba(42,26,18,0.2), 0 18px 28px -8px rgba(42,26,18,0.4); transition: transform .35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow .35s; }
.hm-door::before { content: ''; position: absolute; inset: 6px; border: 1.5px solid rgba(250,245,236,0.55); pointer-events: none; border-radius: inherit; }
.hm-door--guava { --bed: #ee8c9c; border-radius: 0 0 0 60px; padding-left: 1.7rem; }
.hm-door--mango { --bed: #e2b04a; border-radius: 0 0 60px 0; }
.hm-door--teal { --bed: #1e5d54; color: #faf5ec; border-radius: 0 0 0 60px; padding-left: 1.7rem; }
.hm-door--leaf { --bed: #a9bd7f; border-radius: 0 0 60px 0; }
.hm-door img { position: absolute; left: 50%; bottom: calc(100% - 8rem); width: auto; height: auto; max-width: 92%; max-height: 10.6rem; translate: -50% 0; filter: drop-shadow(0 14px 9px rgba(42,26,18,0.42)) drop-shadow(0 2px 2px rgba(42,26,18,0.3)); transition: transform .45s cubic-bezier(0.16, 1, 0.3, 1); transform-origin: 50% 100%; }
/* Dolly's half-length photo ends in a straight line, so it stands on a sill. */
.hm-door .hm-door__spatula { max-width: calc(100% - 12px); border-bottom: 2px solid #c9a257; }
.hm-door b, .hm-door small { display: block; }
.hm-door b { font-family: var(--font-heading); font-weight: 500; font-size: clamp(1.3rem, 2.1vw, 1.75rem); line-height: 1.1; }
.hm-door small { margin-top: 0.3rem; font-size: clamp(1rem, 1.2vw, 1.08rem); line-height: 1.3; }
@media (hover: hover) { .hm-door:hover { transform: translateY(-6px); box-shadow: inset 0 1px 0 rgba(255,255,255,0.4), 0 4px 6px rgba(42,26,18,0.18), 0 30px 40px -10px rgba(42,26,18,0.45); } .hm-door:hover img { transform: scale(1.07) rotate(-2deg); } }
.hm-also { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 0 1.5rem; margin: 2rem 0 0; font-size: 1.08rem; }
.hm-also span { color: #594a42; }
.hm-also a { display: inline-flex; align-items: center; min-height: 44px; color: #2a1a12; font-weight: 600; text-decoration: underline; text-decoration-color: #c9a257; text-decoration-thickness: 2px; text-underline-offset: 6px; }
.hm:lang(de) .hm-door, .hm:lang(nl) .hm-door { hyphens: auto; }
@media (min-width: 900px) {
  .hm-doors__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.4rem; }
  .hm-door { padding: 11.4rem 1.5rem 1.6rem; }
  .hm-door--guava, .hm-door--teal { padding-left: 2.2rem; }
  .hm-door img { bottom: calc(100% - 10.8rem); max-height: 15rem; }
}

/* boxes: prints on a teal table, the middle one on top */
.hm-boxes { background: radial-gradient(80% 120% at 70% 30%, #2a7367 0%, #1e5d54 60%, #184c44 100%); overflow: hidden; margin-bottom: -80px; }
.hm-boxes__in { display: grid; gap: 1.6rem; align-items: center; padding-top: 3rem; padding-bottom: 3.4rem; }
.hm-fan { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); align-items: center; }
.hm-fan img { grid-row: 1; display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border: 6px solid #faf5ec; box-shadow: 0 3px 5px rgba(0,0,0,0.3), 0 24px 34px -6px rgba(0,0,0,0.55); transition: transform .5s cubic-bezier(0.16, 1, 0.3, 1); }
.hm-fan img:nth-child(1) { grid-column: 1 / 6; transform: rotate(-5deg); }
.hm-fan img:nth-child(2) { grid-column: 4 / 10; z-index: 1; }
.hm-fan img:nth-child(3) { grid-column: 8 / 13; transform: rotate(5deg); }
@media (min-width: 760px) { .hm-boxes__in { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 3rem; padding-top: 4rem; padding-bottom: 4.5rem; } }
`;
