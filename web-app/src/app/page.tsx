'use client';

import Link from 'next/link';
import { optimizedSrc } from '@/lib/thumbs';
import { useTranslateLang } from '@/lib/useTranslateLang';
import { shellHref, type ShellLang } from '@/lib/shellCopy';
import GardenPlan, { GardenEdge } from '@/components/garden/GardenPlan';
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
  { src: '/treats/media_1789712835955.jpg', alt: 'Doce de frutas vermelhas com coco e bombons na caixa listrada' },
  { src: '/treats/media_1789712814475.jpg', alt: 'Caixa aberta com o selo da The Tropical Bakery' },
  { src: '/treats/media_1789712998942.jpg', alt: 'Caixa de doces com bombom branco e cookies' },
  { src: '/treats/media_1789712777199.jpg', alt: 'Tampa da caixa com o selo dourado da The Tropical Bakery' },
  { src: '/treats/media_1789712972031.jpg', alt: 'Caixa da The Tropical Bakery vista de cima' },
];

// Close-ups that make people hungry.
const TREATS = [
  { src: '/menu-items/Screenshot_20260513_114809_Edits.jpg', alt: 'Doce vegano da The Tropical Bakery' },
  { src: '/menu-items/20250823_121752.jpg', alt: 'Doce vegano da The Tropical Bakery' },
  { src: '/menu-items/20260620_163438.jpg', alt: 'Doce vegano da The Tropical Bakery' },
  { src: '/menu-items/Screenshot_20260810_135948_Photos.jpg', alt: 'Doce vegano da The Tropical Bakery' },
  { src: '/menu-items/1000240473 - Edited (1).jpg', alt: 'Doce vegano da The Tropical Bakery' },
  { src: '/menu-items/Screenshot_20260708_144013_Gallery.jpg', alt: 'Doce vegano da The Tropical Bakery' },
  { src: '/menu-items/20250907_143728.jpg', alt: 'Doce vegano da The Tropical Bakery' },
  { src: '/menu-items/Screenshot_20260415_110305_Gallery.jpg', alt: 'Doce vegano da The Tropical Bakery' },
];

// Quick look at everything on the site, shown right under the hero as a swipe row.
// Each line in Portuguese, then English, Spanish, Dutch and German.
type L4 = Record<Exclude<ShellLang, 'pt'>, string>;
const OFFERS: { href: string; img: string; title: string; text: string; t: L4; x: L4 }[] = [
  { href: '/receitas', img: '/menu-items/20250823_122444.jpg', title: 'Receitas grátis', text: 'Duas receitas no seu e-mail',
    t: { en: 'Free recipes', es: 'Recetas gratis', nl: 'Gratis recepten', de: 'Gratis-Rezepte' },
    x: { en: 'Two recipes in your inbox', es: 'Dos recetas en tu correo', nl: 'Twee recepten in je mailbox', de: 'Zwei Rezepte per E-Mail' } },
  { href: '/sweet-escape/pt', img: '/ebook/sweet-escape/pt/cover.webp', title: 'E-book Sweet Escape', text: 'As receitas da Dolly',
    t: { en: 'Sweet Escape e-book', es: 'E-book Sweet Escape', nl: 'E-book Sweet Escape', de: 'E-Book Sweet Escape' },
    x: { en: 'Dolly’s recipes', es: 'Las recetas de Dolly', nl: 'De recepten van Dolly', de: 'Dollys Rezepte' } },
  { href: '/menu', img: '/menu-items/Screenshot_20260518_122444_Gallery.jpg', title: 'Doces para eventos', text: 'Festas, mesas e presentes',
    t: { en: 'Treats for events', es: 'Dulces para eventos', nl: 'Lekkernijen voor events', de: 'Süßes für Events' },
    x: { en: 'Parties, tables and gifts', es: 'Fiestas, mesas y regalos', nl: 'Feesten, tafels en cadeaus', de: 'Feiern, Buffets und Geschenke' } },
  { href: '/brunch', img: '/menu-items/20260724_154636.jpg', title: 'Brunch com a Dolly', text: 'Uma manhã à mesa',
    t: { en: 'Brunch with Dolly', es: 'Brunch con Dolly', nl: 'Brunch met Dolly', de: 'Brunch mit Dolly' },
    x: { en: 'A morning at the table', es: 'Una mañana a la mesa', nl: 'Een ochtend aan tafel', de: 'Ein Vormittag am Tisch' } },
  { href: '/cursos', img: '/menu-items/20250914_132214.jpg', title: 'Cursos', text: 'Aprenda a fazer',
    t: { en: 'Classes', es: 'Cursos', nl: 'Cursussen', de: 'Kurse' },
    x: { en: 'Learn to make them', es: 'Aprende a hacerlos', nl: 'Leer ze zelf maken', de: 'Selbst machen lernen' } },
  { href: '/retreats', img: '/retreats/Beach shot Itamambuca.webp', title: 'Retiros', text: 'Dias em Itamambuca',
    t: { en: 'Retreats', es: 'Retiros', nl: 'Retreats', de: 'Retreats' },
    x: { en: 'Days in Itamambuca', es: 'Días en Itamambuca', nl: 'Dagen in Itamambuca', de: 'Tage in Itamambuca' } },
  { href: '/coaching', img: '/coaching/dolly-hero.webp', title: 'Coaching', text: 'Comer melhor, com a Dolly',
    t: { en: 'Coaching', es: 'Coaching', nl: 'Coaching', de: 'Coaching' },
    x: { en: 'Eat better, with Dolly', es: 'Come mejor, con Dolly', nl: 'Beter eten, met Dolly', de: 'Besser essen, mit Dolly' } },
  { href: '/vontade', img: '/menu-items/Screenshot_20260412_123155_Edits.jpg', title: 'App Bateu Vontade', text: 'Doce saudável na hora',
    t: { en: 'App “Bateu Vontade”', es: 'App “Bateu Vontade”', nl: 'App “Bateu Vontade”', de: 'App „Bateu Vontade“' },
    x: { en: 'A healthy treat, right now', es: 'Un dulce sano al instante', nl: 'Gezonde zoetigheid, meteen', de: 'Gesundes Süßes, sofort' } },
  { href: '/b2b', img: '/b2b-hero/treat-3.jpg', title: 'Parcerias', text: 'Para cafés e hotéis',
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
    treatsKicker: 'Fruta, castanha e cacau', treatsTitle: 'Um pedacinho de cada',
    whoKicker: 'Quem faz', whoTitle: 'Feito pela Dolly',
    whoText: 'Chef belga, da terra do chocolate, que trocou a cidade pela Mata Atlântica. Os doces dela são fruta, castanha e cacau, o mais perto possível de comida de verdade.',
    meet: 'Conheça a Dolly →',
  },
  en: {
    title: ['Treats that make your ', 'mouth water', '.'], text: 'Vegan and handmade by Dolly, between the “Mata Atlântica” jungle and the ocean.',
    pills: ['100% plant-based', 'Wheat-free', 'Handmade'], see: 'See the treats', free: 'Free recipes', offers: 'What you’ll find here',
    boxKicker: 'Fresh from our kitchen', boxTitle: 'Dolly’s boxes', boxLead: 'Striped paper, a gold seal, and treats that change with every edition.',
    treatsKicker: 'Fruit, nuts and cacao', treatsTitle: 'A little bite of each',
    whoKicker: 'Who makes them', whoTitle: 'Made by Dolly',
    whoText: 'A Belgian chef from the land of chocolate, who traded the city for the “Mata Atlântica” jungle. Her treats are fruit, nuts and cacao, as close as possible to real, whole food.',
    meet: 'Meet Dolly →',
  },
  es: {
    title: ['Dulces que hacen ', 'agua la boca', '.'], text: 'Veganos y hechos a mano por Dolly, entre la selva de la “Mata Atlântica” y el océano.',
    pills: ['100% vegetal', 'Sin trigo', 'Hecho a mano'], see: 'Ver los dulces', free: 'Recetas gratis', offers: 'Lo que encontrarás aquí',
    boxKicker: 'Recién salido de nuestra cocina', boxTitle: 'Las cajas de Dolly', boxLead: 'Papel a rayas, sello dorado y dulces que cambian en cada edición.',
    treatsKicker: 'Fruta, frutos secos y cacao', treatsTitle: 'Un bocadito de cada uno',
    whoKicker: 'Quién los hace', whoTitle: 'Hechos por Dolly',
    whoText: 'Una chef belga, de la tierra del chocolate, que cambió la ciudad por la selva de la “Mata Atlântica”. Sus dulces son fruta, frutos secos y cacao, lo más cerca posible de la comida de verdad.',
    meet: 'Conoce a Dolly →',
  },
  nl: {
    title: ['Zoetigheid om van te ', 'watertanden', '.'], text: 'Vegan en met de hand gemaakt door Dolly, tussen de jungle van de “Mata Atlântica” en de oceaan.',
    pills: ['100% plantaardig', 'Tarwevrij', 'Handgemaakt'], see: 'Bekijk de lekkernijen', free: 'Gratis recepten', offers: 'Wat je hier vindt',
    boxKicker: 'Vers uit onze keuken', boxTitle: 'De dozen van Dolly', boxLead: 'Gestreept papier, een gouden zegel en lekkernijen die elke editie anders zijn.',
    treatsKicker: 'Fruit, noten en cacao', treatsTitle: 'Een hapje van alles',
    whoKicker: 'Wie ze maakt', whoTitle: 'Gemaakt door Dolly',
    whoText: 'Een Belgische chef uit het land van de chocolade, die de stad ruilde voor de jungle van de “Mata Atlântica”. Haar lekkernijen zijn fruit, noten en cacao, zo dicht mogelijk bij echt, puur eten.',
    meet: 'Maak kennis met Dolly →',
  },
  de: {
    title: ['Süßes, das ', 'glücklich macht', '.'], text: 'Vegan, von Dolly von Hand gemacht, zwischen dem Dschungel der „Mata Atlântica“ und dem Ozean.',
    pills: ['100 % pflanzlich', 'Weizenfrei', 'Handgemacht'], see: 'Zu den Leckereien', free: 'Gratis-Rezepte', offers: 'Was es hier gibt',
    boxKicker: 'Frisch aus unserer Küche', boxTitle: 'Dollys Boxen', boxLead: 'Gestreiftes Papier, ein goldenes Siegel und Süßes, das bei jeder Ausgabe wechselt.',
    treatsKicker: 'Obst, Nüsse und Kakao', treatsTitle: 'Ein Häppchen von allem',
    whoKicker: 'Wer sie macht', whoTitle: 'Gemacht von Dolly',
    whoText: 'Eine belgische Köchin aus dem Land der Schokolade, die die Stadt gegen den Dschungel der „Mata Atlântica“ getauscht hat. Ihr Süßes ist Obst, Nüsse und Kakao, so nah wie möglich an echtem, natürlichem Essen.',
    meet: 'Lerne Dolly kennen →',
  },
} satisfies Record<ShellLang, unknown>;


// Hero photos are shown no bigger than their real size (the originals are ~1000px phone photos;
// stretching one across the whole screen made it look pixelated).
const HERO = [
  { src: '/treats/media_1789712796150.jpg', alt: 'Caixa da Dolly com doces de frutas vermelhas, chocolate e cookies' },
  { src: '/menu-items/20250823_121752.jpg', alt: 'Bolinhas de frutas vermelhas com morangos e cerejas' },
  { src: '/menu-items/Screenshot_20260401_193246_Edits.jpg', alt: 'Calda de chocolate escorrendo sobre torta de menta' },
  { src: '/menu-items/20260620_163438.jpg', alt: 'Torta rosada com flores brancas' },
];

export default function Home() {
  const tl = useTranslateLang();
  // Our own words for the languages we write; any other language (French, Italian) is left to Google.
  const lang: ShellLang = tl in COPY ? (tl as ShellLang) : 'pt';
  const c = COPY[lang];
  const own = lang !== 'pt';
  return (
    // Keyed by language so React draws fresh text (Google swaps text nodes out, and React would update the old ones).
    <main key={lang} className={own ? 'hm notranslate' : 'hm'} translate={own ? 'no' : undefined} lang={own ? lang : undefined}>
      <style>{CSS}</style>

      {/* Hero: one line, two buttons, and Dolly's four treats planted in a Burle Marx garden plan */}
      <section className="hm-hero">
        <div className="hm-hero__inner">
          <div className="hm-hero__copy">
            <img className="hm-hero__logo" src="/hero-logo-transparent.png" alt="The Tropical Bakery" />
            <p className="hm-kicker">Itamambuca · Ubatuba</p>
            <h1 className="hm-hero__title">{c.title[0]}<em>{c.title[1]}</em>{c.title[2]}</h1>
            <p className="hm-hero__text">{c.text}</p>
            <div className="hm-hero__ctas">
              <a href="#caixas" className="hm-btn hm-btn--dark">{c.see}</a>
              <Link href={shellHref('/receitas', lang)} className="hm-btn hm-btn--ghost">{c.free}</Link>
            </div>
            <ul className="hm-pills">
              {c.pills.map(p => <li key={p}>{p}</li>)}
            </ul>
          </div>
          <div className="hm-hero__garden">
            <GardenPlan plan="heroDesk" photos={HERO} className="gp--draw hm-desk" eager />
            <GardenPlan plan="heroPhone" photos={HERO} className="gp--draw hm-phone" eager>
              {/* Phones only: the pineapple seal arrives over the four treats, sways once like a hanging sign, then settles in the middle */}
              <span className="hm-seal" aria-hidden="true"><span className="hm-seal__pop"><img src="/hero-logo-transparent.png" alt="" /></span></span>
            </GardenPlan>
          </div>
        </div>
      </section>
      {/* The Copacabana promenade wave (Burle Marx) closes the dark hero */}
      <div className="bm-calcadao" aria-hidden="true" />

      {/* News (Dolly, 2026-12-08): the Dec 26 São Paulo class. Hides itself after the day. */}
      {SP_WORKSHOP_ON && <section className="hm-wrap hm-news" aria-label="Novidade"><SpEventCard variant="news" /></section>}

      {/* Everything on the site at a glance: all nine, nothing hidden behind a swipe */}
      <section className="hm-offers" aria-label={c.offers}>
        <div className="hm-wrap">
          <h2 className="hm-h2 hm-h2--center">{c.offers}</h2>
          <div className="hm-offers__row">
            {OFFERS.map(o => (
              <Link key={o.href} href={shellHref(o.href, lang)} className="hm-offer">
                <img src={optimizedSrc(own && o.href === '/sweet-escape/pt' ? `/ebook/sweet-escape/${lang}/cover.webp` : o.img, 384)} alt="" loading="lazy" />
                <b>{own ? o.t[lang as keyof L4] : o.title}</b>
                <small>{own ? o.x[lang as keyof L4] : o.text}</small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* The boxes Dolly has made: the look and style, nothing to buy */}
      <GardenEdge from="#faf5ec" band="#ee8c9c" to="#1e5d54" shape="b" />
      <section id="caixas" className="hm-sec hm-sec--teal">
        <div className="hm-wrap">
          <div className="hm-head">
            <p className="hm-kicker hm-kicker--light">{c.boxKicker}</p>
            <h2 className="hm-h2 hm-h2--light">{c.boxTitle}</h2>
            <p className="hm-lead hm-lead--light">{c.boxLead}</p>
          </div>
          <GardenPlan plan="boxesDesk" photos={BOXES} className="hm-desk" />
          <GardenPlan plan="boxesPhone" photos={BOXES} className="hm-phone" />
        </div>
      </section>

      {/* Close-ups: one winding border of eight beds. Phones swipe along it, desktop sees it whole */}
      <GardenEdge from="#1e5d54" band="#e2b04a" to="#2a1a12" shape="c" />
      <section className="hm-sec hm-sec--dark">
        <div className="hm-wrap hm-head">
          <p className="hm-kicker hm-kicker--light">{c.treatsKicker}</p>
          <h2 className="hm-h2 hm-h2--light">{c.treatsTitle}</h2>
        </div>
        <div className="hm-treats">
          <GardenPlan plan="treats" photos={TREATS} />
        </div>
      </section>

      {/* Who makes it */}
      <GardenEdge from="#2a1a12" band="#ee8c9c" to="#faf5ec" shape="a" />
      <section className="hm-sec hm-sec--who">
        <div className="hm-wrap hm-dolly">
          <GardenPlan plan="dolly" photos={[{ src: '/dolly/dolly-portrait.jpg', alt: 'Dolly, a confeiteira da The Tropical Bakery', pos: '50% 40%', w: 1080 }]} />
          <div>
            <p className="hm-kicker">{c.whoKicker}</p>
            <h2 className="hm-h2">{c.whoTitle}</h2>
            <p className="hm-lead hm-lead--left">{c.whoText}</p>
            <Link href="/dolly" className="hm-btn hm-btn--ink">{c.meet}</Link>
          </div>
        </div>
      </section>
      {/* The page's ground runs into the footer the same way (covers the layout's 80px strip above it) */}
      <div className="hm-end"><GardenEdge from="#faf5ec" band="#1e5d54" to="#2a1a12" shape="b" /></div>

    </main>
  );
}

const CSS = `
.hm { background: #faf5ec; color: #2a1a12; overflow-x: clip; }
.hm-wrap { max-width: 1200px; margin: 0 auto; padding: 0 1.25rem; }
.hm-kicker { margin: 0 0 0.6rem; font-size: 1rem; font-weight: 600; letter-spacing: 0.04em; color: #86651a; }
.hm-kicker--light { color: #f0cf6a; }
.hm-h2 { margin: 0 0 0.7rem; font-family: var(--font-heading); font-weight: 500; font-size: clamp(2.3rem, 5.4vw, 4.25rem); line-height: 1.04; letter-spacing: -0.02em; color: #2a1a12; text-wrap: balance; }
.hm-h2--light { color: #faf5ec; }
.hm-h2--center { text-align: center; font-size: clamp(2rem, 4vw, 3rem); margin-bottom: 1.6rem; }
.hm-lead { margin: 0; max-width: 34ch; color: #594a42; font-size: clamp(1.1rem, 1.6vw, 1.3rem); line-height: 1.55; text-wrap: pretty; }
.hm-lead--light { color: #e6efe9; }
.hm-lead--left { max-width: 44ch; margin-bottom: 1.8rem; }
.hm-head { margin-bottom: clamp(1.5rem, 3vw, 2.5rem); }
.hm-sec { padding: clamp(1.5rem, 4vw, 3.5rem) 0; }
.hm-sec--teal { background: #1e5d54; }
.hm-sec--dark { background: #2a1a12; overflow: hidden; }
.hm-desk { display: none; }
@media (min-width: 760px) { .hm-desk { display: block; } .hm-phone { display: none; } }

/* buttons */
.hm-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 58px; padding: 0 1.7rem; font-weight: 600; font-size: 1.05rem; letter-spacing: 0.03em; text-decoration: none; transition: background .2s, color .2s, border-color .2s; }
.hm-btn--dark { background: #c9a257; color: #2a1a12; }
.hm-btn--dark:hover { background: #e2c27a; }
.hm-btn--ghost { border: 1.5px solid rgba(250,245,236,0.6); color: #faf5ec; }
.hm-btn--ghost:hover { border-color: #f0cf6a; color: #f0cf6a; }
.hm-btn--ink { background: #2a1a12; color: #faf5ec; }
.hm-btn--ink:hover { background: #1e5d54; }

/* hero */
.hm-hero { background: #2a1a12; color: #faf5ec; overflow: hidden; padding-bottom: 1.2rem; }
@media (min-width: 760px) { .hm-hero { padding-bottom: 0; } }
.hm-hero__copy { min-width: 0; container-type: inline-size; padding: 0.9rem 1.25rem 1.2rem; }
.hm-hero__logo { display: none; }
.hm-hero .hm-kicker { color: #f0cf6a; margin-bottom: 0.35rem; }
.hm-hero__title { margin: 0 0 0.9rem; font-family: var(--font-heading); font-weight: 500; font-size: clamp(2.7rem, 15cqi, 6.25rem); line-height: 0.98; letter-spacing: -0.025em; color: #fbf4e8; text-wrap: balance; overflow-wrap: break-word; }
.hm-hero__title em { font-style: italic; color: #ee8c9c; }
.hm-hero__text { margin: 0 0 1.15rem; max-width: 32ch; color: #eadfcb; font-size: clamp(1.12rem, 1.7vw, 1.35rem); line-height: 1.5; text-wrap: pretty; }
.hm-hero__ctas { display: flex; flex-wrap: wrap; gap: 0.7rem; }
.hm-pills { list-style: none; display: flex; flex-wrap: wrap; gap: 0.3rem 1rem; margin: 1.3rem 0 0; padding: 0; }
.hm-pills li { color: #eadfcb; font-size: 1rem; }
.hm-pills li::before { content: ''; display: inline-block; width: 9px; height: 7px; border-radius: 58% 42% 46% 54% / 44% 52% 48% 56%; background: #ee8c9c; margin-right: 0.5rem; vertical-align: middle; }
@media (max-width: 759px) { .hm-hero__inner { display: flex; flex-direction: column-reverse; } .hm-hero__ctas .hm-btn { flex: 1 1 auto; } }
@media (min-width: 760px) {
  .hm-hero__inner { display: grid; grid-template-columns: minmax(0, 42fr) minmax(0, 58fr); align-items: center; }
  /* The garden always fills the hero's height; when the words need more room it grows off the right edge. */
  .hm-hero__garden { position: relative; align-self: stretch; min-height: min(52.2vw, 900px); }
  .hm-hero__garden .gp { position: absolute; left: 0; top: 0; width: auto; height: 100%; }
  .hm-hero__copy { padding: 2rem 1.5rem 2rem max(1.5rem, calc((100vw - 1160px) / 2)); }
  .hm-hero__logo { display: block; width: clamp(84px, 9vw, 140px); height: auto; margin: 0 0 1.5rem; filter: drop-shadow(0 14px 22px rgba(0,0,0,0.45)); }
}
/* Very wide screens: the garden stops growing (sharp photos, headline still on the first screen) and keeps to the right edge. */
@media (min-width: 1720px) { .hm-hero__inner { grid-template-columns: minmax(0, 1fr) 1000px; } }

/* Phone hero seal (Andrew, 2026-11-22): the four treats show first, then the pineapple logo rises over them,
   sways once like a hanging shop sign and settles as a seal in the middle of the photos. Desktop keeps the logo above the title. */
.hm-seal { display: none; }
@media (max-width: 759px) {
  .hm-seal { display: grid; place-items: center; position: absolute; inset: 0; pointer-events: none; }
  .hm-seal__pop { position: relative; display: grid; place-items: center; width: 34%; max-width: 190px; animation: hm-seal-pop 4.2s linear 0.7s both; }
  .hm-seal img { display: block; width: 100%; height: auto; transform-origin: 50% 3%;
    filter: drop-shadow(0 14px 22px rgba(42,26,18,0.35)) drop-shadow(0 2px 4px rgba(42,26,18,0.25));
    animation: hm-seal-swing 4.2s linear 0.7s both; }}
@keyframes hm-veil { 0% { opacity: 0; } 22% { opacity: 1; } 60% { opacity: 1; } 100% { opacity: 0.35; } }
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
  .hm-seal img, .hm-seal__pop, .hm-seal::before { animation: none; }
  .hm-seal::before { opacity: 0.35; }
}

/* news + offers */
.hm-news { padding-top: 1.6rem; }
.hm-offers { padding: clamp(2.2rem, 5vw, 4rem) 0 1rem; }
.hm-offers__row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.3rem 0.8rem; }
.hm-offer { display: block; text-align: center; text-decoration: none; color: #2a1a12; }
.hm:lang(de) .hm-offer, .hm:lang(nl) .hm-offer { hyphens: auto; }
.hm-offer:nth-child(2) img, .hm-offer:nth-child(3) img { object-position: center top; }
.hm-offer img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; object-position: center 30%; border-radius: 58% 42% 46% 54% / 44% 52% 48% 56%; margin: 0 0 0.75rem; background: #f3ece0; box-shadow: 0 0 0 3px #faf5ec, 0 0 0 5px #c9a257; transition: border-radius .7s cubic-bezier(0.16, 1, 0.3, 1); }
.hm-offer:nth-child(3n+2) img { border-radius: 40% 60% 56% 44% / 58% 42% 58% 42%; }
.hm-offer:nth-child(3n) img { border-radius: 52% 48% 38% 62% / 40% 58% 42% 60%; }
.hm-offer:hover img { border-radius: 44% 56% 60% 40% / 56% 44% 56% 44%; }
.hm-offer b { display: block; font-family: var(--font-heading); font-weight: 600; font-size: clamp(1.02rem, 1.5vw, 1.25rem); line-height: 1.15; }
.hm-offer small { display: block; margin-top: 0.25rem; color: #594a42; font-size: clamp(0.95rem, 1.2vw, 1.05rem); line-height: 1.3; }
@media (min-width: 760px) {
  .hm-offers__row { display: flex; flex-wrap: wrap; justify-content: center; gap: 2.2rem 2.4rem; }
  .hm-offer { width: calc((100% - 9.6rem) / 5); }
}

/* boxes: the teal ground is the path between the beds here */
.hm-sec--teal .gp-lines path { stroke: #f0cf6a; }
@media (min-width: 760px) { .hm-sec--teal .hm-head { display: grid; grid-template-columns: auto minmax(0, 30ch); justify-content: space-between; align-items: end; } .hm-sec--teal .hm-head .hm-kicker { grid-column: 1 / -1; } .hm-sec--teal .hm-h2 { margin: 0; } }

/* treats border */
.hm-treats { overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.hm-treats::-webkit-scrollbar { display: none; }
.hm-treats .gp { width: max(100%, 1180px); }

/* Dolly */
.hm-dolly { display: grid; gap: 1.8rem; align-items: center; }
.hm-dolly .gp { width: calc(100% + 1.25rem); margin-left: -1.25rem; }
@media (min-width: 760px) { .hm-dolly { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 4.5rem; } .hm-dolly .gp { width: 100%; margin: 0; } }
.hm-end { margin-bottom: -80px; }
`;
