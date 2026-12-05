/**
 * Words for the ad-only Sweet Escape sale (code SWEET3, lib/ebook.ts BOOK_SALE) and the one-time live class with Dolly
 * that follows it on the thank-you page. English and Dutch only: the two ad audiences. Never "sugar-free" or "gluten-free".
 */
export type SaleLang = 'en' | 'nl';

export const SALE_COPY: Record<SaleLang, {
  meta: string;
  kicker: string; title: string; lead: string; ticks: string[];
  was: string; until: string; codeNote: string;
  recipesTitle: string; buyTitle: string; next: string;
}> = {
  en: {
    meta: 'Sweet Escape e-book: US$ 3 Christmas sale | The Tropical Bakery',
    kicker: 'Christmas sale · code SWEET3 applied',
    title: 'Kids bored of the same snack again?',
    lead: 'Sweet Escape is Dolly’s e-book of **7 colorful plant-based treats**, made with fruit, nuts and coconut. Every kid has a different favorite, so there is a color for each one.',
    ticks: ['80-page PDF, on your phone in a minute', 'No wheat, no dairy, no eggs', 'Easy enough to make with your kids'],
    was: 'normally {full}',
    until: 'Sale ends {date}',
    codeNote: 'Your code SWEET3 is already applied below. Nothing to type.',
    recipesTitle: 'The 7 treats inside',
    buyTitle: 'Get the book for {price}',
    next: 'The book arrives in your inbox the moment you pay.',
  },
  nl: {
    meta: 'Sweet Escape e-book: € 3 kerstactie | The Tropical Bakery',
    kicker: 'Kerstactie · code SWEET3 toegepast',
    title: 'Kinderen alweer uitgekeken op hetzelfde tussendoortje?',
    lead: 'Sweet Escape is het e-book van Dolly met **7 kleurrijke plantaardige traktaties**, gemaakt met fruit, noten en kokos. Elk kind heeft een andere favoriet, dus er is een kleur voor iedereen.',
    ticks: ['PDF van 80 pagina’s, binnen een minuut op je telefoon', 'Zonder tarwe, zuivel of eieren', 'Makkelijk om samen met de kinderen te maken'],
    was: 'normaal {full}',
    until: 'De actie loopt tot {date}',
    codeNote: 'Je code SWEET3 is hieronder al toegepast. Je hoeft niets te typen.',
    recipesTitle: 'De 7 traktaties in het boek',
    buyTitle: 'Haal het boek voor {price}',
    next: 'Het boek staat in je mailbox zodra je betaald hebt.',
  },
};

/** The one-time offer on a sale buyer's thank-you page, and what a live-class buyer sees after paying. */
export const LIVE_COPY: Record<SaleLang, {
  kicker: string; title: string; text: string; points: string[]; today: string; normally: string;
  button: string; small: string; decline: string; opening: string;
  bookedTitle: string; bookedText: string;
}> = {
  en: {
    kicker: 'One-time offer · only on this page',
    title: 'Stuck on a recipe? Cook it live with Dolly.',
    text: 'A private 45-minute video class. Pick any recipe from the book and Dolly walks you through it step by step, with your kids beside you if you like.',
    points: ['Dolly answers every question as you go', 'Pick a day and time that suits you', 'In English, Dutch, Portuguese or German'],
    today: '{price} today',
    normally: 'normally {full}',
    button: 'Yes, book my live class for {price}',
    small: 'Paid by card. Dolly writes to you within a day to pick a time.',
    decline: 'No thanks, I’ll cook on my own',
    opening: 'Opening the card page…',
    bookedTitle: 'You’re booked{name}!',
    bookedText: 'Dolly will write to you within one day to pick a time for your 45-minute live class. Choose your recipe and have the ingredients ready.',
  },
  nl: {
    kicker: 'Eenmalig aanbod · alleen op deze pagina',
    title: 'Vast bij een recept? Maak het live samen met Dolly.',
    text: 'Een privé videoles van 45 minuten. Kies een recept uit het boek en Dolly begeleidt je stap voor stap, gerust met de kinderen erbij.',
    points: ['Dolly beantwoordt al je vragen terwijl je bezig bent', 'Jij kiest een dag en uur dat past', 'In het Nederlands, Engels, Portugees of Duits'],
    today: '{price} vandaag',
    normally: 'normaal {full}',
    button: 'Ja, boek mijn live les voor {price}',
    small: 'Betalen met kaart. Dolly schrijft je binnen een dag om een moment te kiezen.',
    decline: 'Nee bedankt, ik probeer het zelf',
    opening: 'De betaalpagina gaat open…',
    bookedTitle: 'Geboekt{name}!',
    bookedText: 'Dolly schrijft je binnen één dag om een moment te kiezen voor je live les van 45 minuten. Kies alvast je recept en leg de ingrediënten klaar.',
  },
};
