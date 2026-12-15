# Mobile landing page method (the /sp wizard)

Andrew, 2026-12-15, after the São Paulo workshop page: "ok this is way better". This is the standard for every
landing page that ads or posts send people to on a phone. Reference build: `web-app/src/components/sp/SpFlow.tsx`
+ `sp.css` (on top of `components/courses/courseApp.css`, `ca-` classes), live at https://www.thetropicalbakery.com/sp.

Why: the long scrolling version ("info overload") did not work. Visitors from ads are on a phone, mostly women 45+,
and decide in seconds. One small task per screen, tap not scroll, feels like an app.

## 1. A wizard from the very first screen
- No long landing page. Screen 1 is already step 1 of the wizard.
- Typical order: **the offer** (what it is, one big headline) → **the product** (photos of what they get or make)
  → **when, where, how much** → **the booking steps** (how many, name, WhatsApp + e-mail, review) → **pay** (Pix).
- One task or one idea per screen. Each screen should fit a phone without scrolling (check at 390 × 664).
- Extra info (ingredients, map, FAQ) goes on small side screens reached by a text link, never on the main path.
- The hash is the screen (`#doces`, `#pessoas`…), so the phone's back button works.

## 2. Signposting
- Top bar: back button, **"Passo X de N · <step name>"**, a segmented progress bar (done = gold, current = bright
  gold glow), and a close button.
- One big button at the bottom, always visible, saying what it does ("Ver os 2 doces →", "Reservar minha vaga →").
- Under the button, one line that says **what comes next** ("Próximo: dia, local e preço",
  "Total R$ 760 · próximo: seu nome"). On screen 1: "Reserva em 1 minuto · pagamento por Pix".
- A small chip with date · time · price on the booking steps, so the offer never gets lost.

## 3. The look: Rio, Burle Marx, on every step
- Every screen, not only the first: dark espresso background (#2a1a12), teal (#1e5d54) and guava-stripe
  (#ee8c9c) organic "garden beds", gold rings (#c9a257 / #f0cf6a), small sparkles, a gold date seal.
- Cream serif headlines (site heading font), gold accents, white cards for anything to fill in or read closely.
- Gold gradient main button.
- Beds may poke past the edges: keep `overflow-x: hidden` on the scroll area so nothing scrolls sideways.

## 4. Big, yummy photos
- Every step opens with a large food photo (arch-shaped, gold ring, about a third of the screen),
  or two side by side for "the 2 things you get". The photo is the hero: it should make people hungry.
- Photos at natural shape, never stretched or over-cropped.
- **Real photos only** of Dolly, the family, Itamambuca and real classes. Anything generated or staged is
  labelled on the image: "Imagem ilustrativa" / "Fotos ilustrativas". Never caption a photo as a place
  it wasn't taken.

## 5. Readable for 45+
- Headlines about 2–2.4rem, body 1.05rem+, nothing under ~0.85rem. High contrast (cream on espresso,
  dark brown on white). Buttons at least 58px tall, round buttons 44px+.
- Plain words. Never "sugar-free" / "gluten-free": use "sem trigo" and
  "adoçados de forma natural, quase sem açúcar refinado".

## 6. The booking itself
- Save to the database first (e.g. `course_registrations`), then `pingAlerts()`, `trackMeta('Lead')` and the
  `email_contact_upsert` RPC with the right tags; then show Pix. Never let an alert or e-mail failure lose a booking.
- WhatsApp buttons go through `WhatsAppGate`, and only for questions: the page takes the booking itself.

## 7. Check before any ad money goes to it
- Open the **live** page at phone size (~390 px) with the cookie notice showing (clear `tb-cookie-consent-v2`
  in localStorage, restore it after) and tap through every step to the last screen before submit.
- Nothing fixed (cookie notice, banners) may cover the main button. No sideways scroll.
- Send Andrew phone screenshots of every step (the project chat needs them too).
