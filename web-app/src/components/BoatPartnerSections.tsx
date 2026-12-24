import React from 'react';
import GardenPlan from '@/components/garden/GardenPlan';

/**
 * The parts of the boats / charters / marinas page that the other partner pages don't have:
 * who it is for, where we deliver on the water, the three steps and the gluten note.
 * The copy lives in the page (pt in /b2b/barcos, en in /en/b2b/boats) so each language is written by hand.
 */
export interface BoatCopy {
  forWhoTitle: string;
  forWho: string[];
  whyTitle: string;
  why: string[];
  whereTitle: string;
  places: { name: string; text: string }[];
  rules: string[];
  howTitle: string;
  steps: string[];
  note: string;
  /** Alt text for the photo of guests sharing a box on board. */
  photoAlt: string;
}

export function BoatForWho({ c }: { c: BoatCopy }) {
  return (
    <section className="pt-sec" style={{ paddingBottom: 0 }}>
      <div className="pt-wrap pt-split">
        <h2 className="gd-h2">{c.forWhoTitle}</h2>
        <ul className="pt-rows">{c.forWho.map(w => <li key={w}><span>{w}</span></li>)}</ul>
      </div>
    </section>
  );
}

export function BoatDetails({ c }: { c: BoatCopy }) {
  return (
    <>
      {/* Guests sharing a box on board: what the partner is really selling */}
      <div className="pt-wrap" style={{ maxWidth: '1040px' }}>
        <GardenPlan plan="wide" photos={[{ src: '/assets/boat_guests_box.jpg', alt: c.photoAlt, w: 1080 }]} />
      </div>

      <section className="pt-sec">
        <div className="pt-wrap pt-split">
          <h2 className="gd-h2">{c.whereTitle}</h2>
          <div>
            <ul className="pt-rows">{c.places.map(p => <li key={p.name}><b>{p.name}</b><span>{p.text}</span></li>)}</ul>
            {c.rules.map(r => <p key={r} className="pt-small">{r}</p>)}
          </div>
        </div>
      </section>

      <section className="pt-sec" style={{ paddingTop: 0 }}>
        <div className="pt-wrap pt-split">
          <h2 className="gd-h2">{c.howTitle}</h2>
          <div>
            <ol className="pt-rows pt-rows--n">{c.steps.map((s, i) => <li key={s}><b aria-hidden>{i + 1}</b><span>{s}</span></li>)}</ol>
            <p className="pt-small">{c.note}</p>
          </div>
        </div>
      </section>
    </>
  );
}
