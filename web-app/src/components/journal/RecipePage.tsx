import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import HandWrittenLang from '@/components/HandWrittenLang';
import RecipeBodyView from './RecipeBodyView';
import RecipeUnlock from './RecipeUnlock';
import RecipeCard, { chipNames } from './RecipeCard';
import ViewCount from './ViewCount';
import MoreWithDolly from './MoreWithDolly';
import { ALLERGENS } from '@/lib/allergens';
import { getRecipe } from '@/lib/journal/data';
import { SITE_URL } from '@/lib/email/layout';
import {
  DIFFICULTY, JOURNAL_COPY, JOURNAL_PATH, collectionHref, collectionTextOf, fmtBRL, fmtMinutes, priceOf, recipeHref, textOf,
  type JournalLang, type JournalRecipe, type RecipeBody,
} from '@/lib/journal/journal';
import './journal.css';

/** An Instagram post or reel link (what Andrew pastes) becomes its embed address; anything else is used as given. */
const embedUrl = (u: string) => {
  const m = u.match(/instagram\.com\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  return m ? `https://www.instagram.com/${m[1] === 'p' ? 'p' : 'reel'}/${m[2]}/embed` : u;
};

const iso = (min: number) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ''}${min % 60 ? `${min % 60}M` : ''}` || 'PT0M';

const ALLERGEN_EN: Record<string, string> = { castanhas: 'Tree nuts', amendoim: 'Peanuts', coco: 'Coconut', gergelim: 'Sesame', soja: 'Soy', aveia: 'Oats' };

/** Title, description and share photo of a recipe, in the page's language. */
export async function recipeMetadata(slug: string, lang: JournalLang): Promise<Metadata> {
  const { recipe } = await getRecipe(slug);
  const c = JOURNAL_COPY[lang];
  if (!recipe) return { title: `${c.name} | The Tropical Bakery` };
  const t = textOf(recipe, lang);
  const title = t.seo_title || `${t.title} | ${c.name}`;
  const description = t.seo_description || t.summary || c.metaDescription;
  const image = recipe.hero_url ? (recipe.hero_url.startsWith('http') ? recipe.hero_url : SITE_URL + recipe.hero_url) : undefined;
  return {
    title, description,
    alternates: {
      canonical: SITE_URL + recipeHref(lang, recipe),
      languages: { 'pt-BR': SITE_URL + recipeHref('pt', recipe), en: SITE_URL + recipeHref('en', recipe) },
    },
    openGraph: { title: t.title, description, type: 'article', images: image ? [{ url: image }] : undefined, locale: lang === 'en' ? 'en_US' : 'pt_BR' },
  };
}

/** Google's Recipe structured data. Premium recipes say so (isAccessibleForFree + the locked part), without the steps. */
function jsonLd(r: JournalRecipe, lang: JournalLang, body: RecipeBody | null, cats: string[]) {
  const t = textOf(r, lang);
  const image = r.hero_url ? [r.hero_url.startsWith('http') ? r.hero_url : SITE_URL + r.hero_url] : undefined;
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: t.title,
    description: t.summary || t.subtitle,
    image,
    author: { '@type': 'Person', name: 'Elisabeth Van Dam (Chef Dolly)' },
    publisher: { '@type': 'Organization', name: 'The Tropical Bakery', url: SITE_URL },
    datePublished: r.publish_at.slice(0, 10),
    prepTime: iso(r.prep_minutes),
    cookTime: iso(r.cook_minutes),
    totalTime: iso(r.prep_minutes + r.cook_minutes + r.chill_minutes),
    recipeYield: t.yield,
    recipeCategory: lang === 'en' ? 'Dessert' : 'Sobremesa',
    recipeCuisine: lang === 'en' ? 'Plant-based' : 'Vegana',
    keywords: [...cats, ...r.tags].join(', '),
    suitableForDiet: 'https://schema.org/VeganDiet',
    url: SITE_URL + recipeHref(lang, r),
    inLanguage: lang === 'en' ? 'en' : 'pt-BR',
  };
  if (body) {
    ld.recipeIngredient = body.sections.flatMap(s => s.ingredients);
    ld.recipeInstructions = body.sections.map(s => ({
      '@type': 'HowToSection', name: s.name,
      itemListElement: s.steps.map(x => ({ '@type': 'HowToStep', text: x })),
    }));
    ld.isAccessibleForFree = true;
  } else {
    ld.isAccessibleForFree = false;
    ld.hasPart = { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.rj-locked' };
    ld.offers = { '@type': 'Offer', price: priceOf(r).toFixed(2), priceCurrency: 'BRL', availability: 'https://schema.org/InStock' };
  }
  return ld;
}

/** One recipe: the hero photo, the story and what makes it special (always public), then the recipe or the paywall. */
export default async function RecipePage({ slug, lang }: { slug: string; lang: JournalLang }) {
  const { data, recipe, body } = await getRecipe(slug);
  if (!recipe) notFound();
  const c = JOURNAL_COPY[lang];
  const t = textOf(recipe, lang);
  const b = body ? ((body[lang] || body.pt) as RecipeBody) : null;
  const other: JournalLang = lang === 'pt' ? 'en' : 'pt';
  const cats = chipNames(recipe, data.categories, lang, 12);
  const dietCats = data.categories.filter(x => x.kind === 'dieta' && recipe.categories.includes(x.slug)).map(x => x.name[lang]);
  const related = data.recipes
    .filter(r => r.id !== recipe.id)
    .map(r => ({ r, score: r.categories.filter(x => recipe.categories.includes(x)).length }))
    .sort((a, z) => z.score - a.score || z.r.publish_at.localeCompare(a.r.publish_at))
    .slice(0, 3).map(x => x.r);
  const inCollections = data.collections.filter(k => k.published && k.recipe_ids.includes(recipe.id));
  const ingredientCount = t.count ?? (t.preview || []).length;
  const story = (t.story || '').split(/\n{2,}/).filter(Boolean);
  const en = lang === 'en';
  const words = t.title.split(' ');
  const titleLast = words.pop() || '';
  const titleHead = words.join(' ');
  // The series (collection) this recipe is part of, and its place in it: drives the kicker, the button and the series band.
  const seriesK = inCollections[0];
  const series = seriesK ? { k: seriesK, n: Math.max(1, seriesK.recipe_ids.indexOf(recipe.id) + 1) } : null;
  const glance: [string, string, string][] = [
    recipe.prep_minutes ? ['⏱', c.prep, fmtMinutes(recipe.prep_minutes, lang)] : null,
    recipe.cook_minutes ? ['🔥', c.cook, fmtMinutes(recipe.cook_minutes, lang)] : null,
    recipe.chill_minutes ? ['❄️', c.chill, fmtMinutes(recipe.chill_minutes, lang)] : null,
    t.yield ? ['🍽', c.yield, t.yield.replace(/^(Serves|Makes|Rende)\s+/i, '')] : null,
    ['📊', c.difficulty, DIFFICULTY[recipe.difficulty][lang]],
    ingredientCount ? ['🧺', en ? 'Ingredients' : 'Ingredientes', String(ingredientCount)] : null,
  ].filter(Boolean) as [string, string, string][];
  const showLadder = recipe.is_free || recipe.is_featured;
  const pageMap: [string, string][] = [
    ['#historia', en ? 'The story' : 'A história'],
    ['#receita-lock', recipe.is_free ? (en ? 'The recipe' : 'A receita') : (en ? `The recipe · ${fmtBRL(priceOf(recipe))}` : `A receita · ${fmtBRL(priceOf(recipe))}`)],
    ...(series ? [['#serie', en ? 'The series' : 'A série'] as [string, string]] : []),
    ...(showLadder ? [['#mais-dolly', en ? 'More with Dolly' : 'Mais com a Dolly'] as [string, string]] : []),
  ];

  return (
    <main className="rj">
      <HandWrittenLang lang={lang} paths={{ pt: recipeHref('pt', recipe), en: recipeHref('en', recipe) }} />
      <ViewCount slug={recipe.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(recipe, lang, b, cats)).replace(/</g, '\\u003c') }} />
      {/* ── HERO: the home page's language. Dark cocoa band, kicker, Bodoni title, gold buttons; the photo keeps its own shape
           and is shown small (never wider than 330px), inside an arch with a gold ring and a striped garden bed behind it. ── */}
      <header className="rj-rhero">
        <div className="rj-wrap">
          <nav className="rj-crumb rj-crumb--dark rj-noprint">
            <Link href={JOURNAL_PATH[lang]}>← {c.name}</Link>
            <Link href={recipeHref(other, recipe)} hrefLang={other} className="rj-pill rj-pill--dark">{c.other}</Link>
          </nav>
          <div className="rj-rhero__grid">
            {recipe.hero_url && (
              <figure className="rj-rhero__photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- natural size and shape on purpose (no crop, no upscale) */}
                <img src={recipe.hero_url} alt={t.title} decoding="async" fetchPriority="high" />
                <span className={`rj-badge${recipe.is_free ? '' : ' rj-badge--premium'}`}>{recipe.is_free ? c.free_badge : c.premium_badge}</span>
              </figure>
            )}
            <div className="rj-rhero__text">
              <p className="rj-rhero__kicker">{series ? `${collectionTextOf(series.k, lang).title} · ${en ? 'No.' : 'nº'} ${series.n}` : (cats[0] || c.name)}</p>
              <h1 className="rj-rhero__title">{titleHead}{titleHead && ' '}<em>{titleLast}</em></h1>
              {t.subtitle && <p className="rj-rhero__sub">{t.subtitle}</p>}
              {dietCats.length > 0 && <p className="rj-rhero__dots">{[en ? '100% plant-based' : '100% vegetal', ...dietCats].map(x => <span key={x}>{x}</span>)}</p>}
              <div className="rj-rhero__ctas rj-noprint">
                <a href="#receita-lock" className="rj-btn rj-btn--gold">↓ {c.jumpRecipe}{recipe.is_free ? '' : ` · ${fmtBRL(priceOf(recipe))}`}</a>
                {series
                  ? <Link href={collectionHref(lang, series.k.slug)} className="rj-btn rj-btn--ghost">{en ? 'See the whole series' : 'Ver a série completa'}</Link>
                  : <Link href={JOURNAL_PATH[lang]} className="rj-btn rj-btn--ghost">{en ? 'More recipes' : 'Mais receitas'}</Link>}
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="bm-calcadao rj-noprint" aria-hidden="true" />

      {/* ── At a glance: what you need to know before starting, then where everything is on this page. ── */}
      <section className="rj-glance" aria-label={en ? 'This recipe at a glance' : 'Esta receita num relance'}>
        <div className="rj-wrap">
          <p className="rj-kicker" data-sign="🧭">{en ? 'At a glance' : 'Num relance'}</p>
          <h2 className="rj-h2c">{en ? 'What’s in this recipe' : 'O que tem nesta receita'}</h2>
          {t.summary && <p className="rj-intro">{t.summary}</p>}
          <ul className="rj-glance__facts">
            {glance.map(([icon, k, v]) => <li key={k}><span aria-hidden>{icon}</span><small>{k.replace('/', '/\u200b')}</small><strong>{v}</strong></li>)}
          </ul>
          <nav className="rj-glance__map rj-noprint" aria-label={en ? 'On this page' : 'Nesta página'}>
            <b>{en ? 'On this page' : 'Nesta página'}</b>
            {pageMap.map(([href, label], i) => <a key={href} href={href}><span>{i + 1}</span>{label}</a>)}
          </nav>
        </div>
      </section>

      <div className="rj-wrap">
        <div className="rj-cols" id="historia">
          <div className="rj-prose">
            {story.length > 0 && (
              <section>
                <p className="rj-kicker rj-kicker--start" data-sign="📖">{en ? 'Step 1 · The story' : 'Passo 1 · A história'}</p>
                <h2 className="rj-h2">{en ? 'Why Dolly made it' : 'Por que a Dolly criou'}</h2>
                {story.map((para, i) => <p key={i} className={i === 0 ? 'rj-dropcap' : undefined}>{para}</p>)}
              </section>
            )}
            {(t.benefits || []).length > 0 && (
              <section>
                <h2 className="rj-kicker rj-kicker--start" data-sign="✨">{c.special}</h2>
                <ul className="rj-special">
                  {t.benefits!.map((x, i) => {
                    const k = x.indexOf(':');
                    return <li key={i}>{k > 0 && k < 40 ? <><b>{x.slice(0, k)}</b>{x.slice(k)}</> : x}</li>;
                  })}
                </ul>
              </section>
            )}
            {recipe.gallery.length > 0 && (
              <div className="rj-snaps">
                {recipe.gallery.map(src => (
                  // eslint-disable-next-line @next/next/no-img-element -- natural size and shape on purpose
                  <img key={src} src={src} alt={t.title} loading="lazy" decoding="async" />
                ))}
              </div>
            )}
          </div>
          <aside className="rj-aside">
            <div className="rj-aside__box">
              <h3>{c.dietInfo}</h3>
              {dietCats.length > 0 && <ul className="rj-tags" style={{ marginBottom: '0.6rem' }}>{dietCats.map(n => <li key={n}><span>{n}</span></li>)}</ul>}
              {recipe.contains.length > 0 && (
                <>
                  <p style={{ fontWeight: 700 }}>{c.contains}:</p>
                  <p>{recipe.contains.map(id => {
                    const a = ALLERGENS.find(x => x.id === id);
                    return a ? <span key={id} className="rj-allergen">{lang === 'en' ? ALLERGEN_EN[id] || a.label : a.label}</span> : null;
                  })}</p>
                </>
              )}
              <p>{c.kitchenNote}</p>
            </div>
            {!recipe.is_free && (
              <div className="rj-aside__box rj-aside__buy rj-noprint">
                <h3>{c.premium}</h3>
                <p><strong style={{ fontSize: '1.2rem' }}>{fmtBRL(priceOf(recipe))}</strong></p>
                <p>{c.payHint}</p>
                <p><a href="#receita-lock" className="rj-linkbtn">{c.unlock(fmtBRL(priceOf(recipe)))}</a></p>
              </div>
            )}
          </aside>
        </div>

        <div id="receita-lock" className="rj-stepband">
          <p className="rj-kicker" data-sign="👩‍🍳">{en ? 'Step 2 · Let’s bake' : 'Passo 2 · Mãos na massa'}</p>
          {b ? (
            <RecipeBodyView body={b} lang={lang} yieldText={t.yield} />
          ) : (
            <Suspense fallback={null}>
              <RecipeUnlock
                recipeId={data.live ? recipe.id : null} slug={recipe.slug} lang={lang}
                price={priceOf(recipe)} was={recipe.promo_price_brl ? recipe.price_brl : null}
                preview={t.preview || []} ingredientCount={ingredientCount} yieldText={t.yield} live={data.live}
              />
            </Suspense>
          )}
        </div>

        {recipe.video_url && (
          <div className="rj-video">
            {/\.(mp4|webm|mov)(\?|$)/i.test(recipe.video_url)
              ? <video src={recipe.video_url} controls playsInline preload="metadata" />
              : <iframe src={embedUrl(recipe.video_url)} title={c.video} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />}
          </div>
        )}
      </div>

      {/* ── The series this recipe belongs to: the other recipes, and the bundle price. ── */}
      {series && (
        <section id="serie" className="rj-band rj-band--cocoa rj-noprint">
          <div className="rj-wrap">
            <p className="rj-kicker rj-kicker--light" data-sign="📚">{en ? 'Step 3 · The series' : 'Passo 3 · A série'}</p>
            <h2 className="rj-h2c rj-h2c--light">{collectionTextOf(series.k, lang).title}</h2>
            <p className="rj-intro rj-intro--light">
              {en ? `${series.k.recipe_ids.length} recipes, all together for ${fmtBRL(priceOf(series.k))}.` : `${series.k.recipe_ids.length} receitas, todas juntas por ${fmtBRL(priceOf(series.k))}.`}
            </p>
            <div className="rj-grid rj-grid--dark">
              {series.k.recipe_ids.map(id => data.recipes.find(r => r.id === id)).filter((r): r is JournalRecipe => !!r)
                .map(r => <RecipeCard key={r.id} r={r} lang={lang} cats={data.categories} />)}
            </div>
            <p className="rj-intro" style={{ marginTop: '1.6rem', marginBottom: 0 }}>
              <Link href={collectionHref(lang, series.k.slug)} className="rj-btn rj-btn--gold">{en ? 'Get the whole series' : 'Levar a série completa'} · {fmtBRL(priceOf(series.k))}</Link>
            </p>
          </div>
        </section>
      )}

      {showLadder && (
        <MoreWithDolly lang={lang} premiumFrom={Math.min(...data.recipes.filter(r => !r.is_free).map(priceOf), 12.9)} />
      )}

      {related.length > 0 && (
        <section className="rj-band rj-band--cream rj-related rj-noprint">
          <div className="rj-wrap">
            <p className="rj-kicker" data-sign="🍰">{c.relatedKicker}</p>
            <h2 className="rj-h2c">{c.related}</h2>
            <div className="rj-grid">{related.map(r => <RecipeCard key={r.id} r={r} lang={lang} cats={data.categories} />)}</div>
            <p className="rj-intro" style={{ marginTop: '1.8rem', marginBottom: 0 }}><Link href={JOURNAL_PATH[lang]} className="rj-linkbtn">← {c.back}</Link></p>
          </div>
        </section>
      )}
    </main>
  );
}
