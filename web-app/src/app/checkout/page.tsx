'use client';

import React, { useState, useEffect, useRef } from 'react';
import { trackMeta } from '@/lib/metaPixel';
import GardenPlan, { GardenEnd } from '@/components/garden/GardenPlan';
import '@/components/partners.css';
import Link from 'next/link';
import { CARE_PATH, FREEZER_WEEKS } from '@/lib/treatCare';
import { useCart, CartItem } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useBookPerk } from '@/components/useBookPerk';
import { BOOK_PERK, perkDiscount } from '@/lib/bookPerk';
import LoginPanel from '@/components/LoginPanel';
import DeliveryCalendar from '@/components/DeliveryCalendar';
import FulfillmentPicker, { readFulfillment } from '@/components/FulfillmentPicker';
import { generatePixData } from '@/utils/pix';
import { supabase } from '@/lib/supabase';
import { DELIVERY_ZONES, getZone, formatBRL } from '@/lib/deliveryZones';
import DietaryPicker, { DietaryValue } from '@/components/DietaryPicker';
import { legacyFlags, normalizeDiet, tagsFromLegacy } from '@/lib/dietary';
import { fetchSchedule, selectableDates, toISODate } from '@/lib/deliverySchedule';
import { BoxWindowFields, boxRange, inDeliveryWindow, longDay, saleState } from '@/lib/boxWindow';
import { AlsoOnSale } from '@/components/BoxCards';

const STORE_WHATSAPP = '5511932119196';
const DATE_KEY = 'checkout_delivery_date';

const parsePrice = (price: string) => parseFloat(price.replace(/[^\d,]/g, '').replace(',', '.')) || 0;

const labelStyle: React.CSSProperties = { display: 'block', fontSize: '1.02rem', fontWeight: 600, color: '#2a1a12', marginBottom: '0.45rem' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '1rem', border: '1.5px solid #cdb98f', borderRadius: 0, backgroundColor: '#fff', fontFamily: 'var(--font-body)', fontSize: '1.05rem' };

type PayMethod = 'pix' | 'card' | 'paypal' | 'stripe';

interface PlacedOrder {
  items: CartItem[];
  subtotal: number;
  /** The reader's gift (lib/bookPerk.ts), already off the total. */
  discount: number;
  fee: number;
  total: number;
  isBox: boolean;
  isPickup: boolean;
  date: string;
  zoneLabel: string;
  saved: boolean;
}

/** One checkout for everything: Degustation Boxes and Menu de Eventos items, always ending in Pix. */
/** Shown beside "your cart is empty". */
const EMPTY_PHOTOS = ['/menu-items/1000215018.jpg', '/b2b-hero/treat-1.jpg', '/b2b-hero/treat-8.jpg', '/menu-items/20250914_132214.jpg'].map(src => ({ src, alt: '' }));

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, profile, saveProfile } = useAuth();
  // Bought Sweet Escape? Show the 15% before they pay (signed in only; the server decides it again on the order).
  const perk = useBookPerk(user?.id);
  const [step, setStep] = useState(1);
  const [pixPayload, setPixPayload] = useState('');
  const [pixQR, setPixQR] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  // Card, PayPal and Stripe only appear once their keys are in Vercel (see /api/pay/methods).
  const [payMethod, setPayMethod] = useState<PayMethod>('pix');
  const [available, setAvailable] = useState<{ card: boolean; paypal: boolean; stripe: boolean }>({ card: false, paypal: false, stripe: false });

  useEffect(() => {
    fetch('/api/pay/methods', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => setAvailable({ card: !!j.card, paypal: !!j.paypal, stripe: !!j.stripe }))
      .catch(() => { /* Pix only */ });
  }, []);

  // Meta pixel: once per visit to the checkout, as soon as the cart (read from localStorage) is there.
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || !items.length) return;
    checkoutTracked.current = true;
    trackMeta('InitiateCheckout', {
      content_ids: items.map(i => i.id), content_type: 'product',
      num_items: items.reduce((n, i) => n + i.quantity, 0), value: totalPrice,
    });
  }, [items, totalPrice]);

  const [formData, setFormData] = useState({ name: '', email: '', whatsapp: '', address: '', date: '' });
  const [affiliateCode, setAffiliateCode] = useState('');
  const [zoneId, setZoneId] = useState('zone1');
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [diet, setDiet] = useState<DietaryValue>({ tags: [], allergens: [], notes: '' });

  const boxItems = items.filter(i => i.kind === 'box');
  const hasBox = boxItems.length > 0;
  const boxCount = boxItems.reduce((n, i) => n + i.quantity, 0);

  // The boxes in the cart as the database has them now: their delivery window, ordering window
  // and stock. The calendar only offers days inside the window.
  const boxIdsKey = boxItems.map(i => i.tasting_box_id).filter(Boolean).sort().join(',');
  const [boxRows, setBoxRows] = useState<(BoxWindowFields & { id: string; title: string })[]>([]);
  useEffect(() => {
    if (!boxIdsKey) return;
    supabase.from('tasting_boxes').select('*').in('id', boxIdsKey.split(','))
      .then(({ data }) => setBoxRows((data as (BoxWindowFields & { id: string; title: string })[]) || []));
  }, [boxIdsKey]);
  const boxWindows = boxRows.map(boxRange);   // each one rolls over on its own (a pre-sale never does)
  // Pickup is only for boxes. The address is never on the site: it appears in Minha Conta once the Pix is confirmed.
  const isPickup = hasBox && fulfillment === 'pickup';
  const zone = getZone(zoneId);
  const deliveryFee = hasBox && !isPickup ? (zone?.fee ?? 0) : 0;
  const total = totalPrice + deliveryFee;

  // Pre-fill with anything the customer already gave us (earlier order, or their account)
  useEffect(() => {
    const savedName = localStorage.getItem('checkout_fullName');
    const savedPhone = localStorage.getItem('checkout_phone');
    const savedAddress = localStorage.getItem('checkout_address');
    const savedDate = localStorage.getItem(DATE_KEY);
    const savedFulfillment = readFulfillment();   // chosen on the box page
    if (savedFulfillment) setFulfillment(savedFulfillment);
    setFormData(prev => ({
      ...prev,
      name: prev.name || savedName || '',
      whatsapp: prev.whatsapp || savedPhone || '',
      address: prev.address || savedAddress || '',
      date: prev.date || savedDate || '',
    }));
  }, []);

  useEffect(() => {
    if (!profile && !user) return;
    setFormData(prev => ({
      ...prev,
      name: profile?.full_name || prev.name,
      whatsapp: profile?.phone || prev.whatsapp,
      address: profile?.address || prev.address,
      email: user?.email || prev.email,
    }));
    if (profile) {
      // Only a zone that still exists: an old profile can hold a zone id that was since renamed, and
      // an unknown id used to show no delivery fee at all (the server now refuses it outright).
      if (profile.delivery_zone && getZone(profile.delivery_zone)) setZoneId(profile.delivery_zone);
      // An account from before migration 19 only has the five booleans.
      setDiet(normalizeDiet({
        tags: profile.diet_tags?.length ? profile.diet_tags : tagsFromLegacy(profile),
        allergens: profile.allergens_avoid || [],
        notes: profile.diet_notes || '',
      }));
    }
  }, [profile, user]);

  useEffect(() => {
    if (formData.name) localStorage.setItem('checkout_fullName', formData.name);
    if (formData.whatsapp) localStorage.setItem('checkout_phone', formData.whatsapp);
    if (formData.address) localStorage.setItem('checkout_address', formData.address);
  }, [formData.name, formData.whatsapp, formData.address]);

  const setDate = (date: string) => {
    setFormData(f => ({ ...f, date }));
    setError('');
    try { localStorage.setItem(DATE_KEY, date); } catch { /* private mode */ }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.whatsapp || (!isPickup && !formData.address)) return;
    setError('');

    if (isPickup && !user) {
      setError('Para retirar, entre na sua conta acima. É na sua conta que mostramos o endereço e a data de retirada.');
      return;
    }

    if (hasBox && !isPickup && zone && boxCount < zone.minBoxes) {
      setError(`O pedido mínimo para esta região é de ${zone.minBoxes} caixas.`);
      return;
    }

    if (hasBox) {
      // The date must really be a box day (a stale saved date may no longer be).
      const schedule = await fetchSchedule();
      const selectable = selectableDates(schedule);
      if (!formData.date || !selectable.includes(formData.date)) {
        setError('Escolha um dia de entrega no calendário acima.');
        return;
      }
      // Re-read each box: ordering window, delivery window and stock can change while someone shops.
      const { data: fresh } = await supabase.from('tasting_boxes').select('*').in('id', boxItems.map(i => i.tasting_box_id).filter(Boolean) as string[]);
      for (const item of boxItems) {
        const row = (fresh as (BoxWindowFields & { id: string; title: string })[] | null)?.find(b => b.id === item.tasting_box_id);
        if (!row) continue;
        const { state, opensOn } = saleState(row, inDeliveryWindow(selectable, row));
        if (state === 'soldout') { setError(`"${row.title}" esgotou. Tire a caixa do carrinho para continuar.`); return; }
        if (state === 'soon') { setError(`Os pedidos de "${row.title}" abrem ${opensOn ? longDay(opensOn) : 'em breve'}.`); return; }
        if (state === 'closed') { setError(`Os pedidos de "${row.title}" foram encerrados. Tire a caixa do carrinho para continuar.`); return; }
        if (!inDeliveryWindow([formData.date], row, selectable).length) { setError('Esse dia está fora das entregas desta edição. Escolha outro dia no calendário.'); return; }
        const left = Math.max(0, row.total_quantity - row.sold_quantity);
        if (row.total_quantity > 0 && item.quantity > left) { setError(`Restam só ${left} unidades de "${row.title}". Ajuste a quantidade no carrinho.`); return; }
      }
    } else if (!formData.date) {
      setError('Escolha uma data de entrega.');
      return;
    }

    setSubmitting(true);

    const method: PayMethod = (payMethod === 'card' && available.card) || (payMethod === 'paypal' && available.paypal) || (payMethod === 'stripe' && available.stripe) ? payMethod : 'pix';

    // The server places the order and prices it from the database. This page only says WHAT was picked;
    // what it costs (and the reference the Pix code and the card page use) comes back in the answer.
    let order: { reference: string; subtotal: number; discount?: number; fee: number; total: number };
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/checkout/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
        body: JSON.stringify({
          items: items.map(i => ({ id: i.id, kind: i.kind ?? 'events', quantity: i.quantity, tasting_box_id: i.tasting_box_id, box_size: i.box_size, box_picks: i.box_picks })),
          customer: { name: formData.name, email: formData.email, whatsapp: formData.whatsapp, address: formData.address },
          fulfillment: isPickup ? 'pickup' : 'delivery',
          zoneId,
          date: formData.date,
          affiliateCode,
          diet,
          payMethod: method,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.reference) {
        setError(json.error || 'Não conseguimos registrar o pedido agora. Tente de novo em instantes ou fale com a gente no WhatsApp.');
        setSubmitting(false);
        return;
      }
      order = json;
    } catch {
      setError('Sem conexão com o servidor. Confira sua internet e tente de novo.');
      setSubmitting(false);
      return;
    }
    const transactionId = order.reference;
    // Meta pixel: the order is saved with its server-side total. Sent here, before a card/PayPal redirect,
    // because the visitor may never come back to this site. eventID = the order reference, so any later
    // server-side send (Conversions API) of the same order counts once.
    trackMeta('Purchase', {
      content_ids: items.map(i => i.id), content_type: 'product',
      num_items: items.reduce((n, i) => n + i.quantity, 0), value: order.total,
    }, transactionId);
    const { payload, base64 } = method === 'pix' ? await generatePixData({ value: order.total, transactionId }) : { payload: '', base64: '' };

    const flags = legacyFlags(diet.tags);

    // Remember these details so the next order is one click lighter.
    await saveProfile({
      full_name: formData.name,
      phone: formData.whatsapp,
      // A pickup has no delivery address, so don't overwrite the one on their account.
      ...(isPickup ? {} : { address: formData.address }),
      ...(hasBox && !isPickup ? { delivery_zone: zoneId } : {}),
      ...flags,
      diet_tags: diet.tags,
      allergens_avoid: diet.allergens,
      diet_notes: diet.notes.trim() || null,
    } as never);

    const saved = true;   // the server saved it (or answered with an error above)

    // Feed the CRM through the controlled function (the customer list itself stays
    // private). Everyone who orders lands here, box or event, with their diet — that
    // is what lets Dolly write to "quem evita castanha" instead of to everybody.
    const crmArgs = {
      p_full_name: formData.name,
      p_whatsapp_number: formData.whatsapp,
      p_location: isPickup ? 'Retirada no home bakery' : `${formData.address}${hasBox && zone ? ` - ${zone.label}` : ''}`,
      p_email: user?.email ?? (formData.email || null),
      p_is_vegan: flags.is_vegan,
      p_is_gluten_free: flags.is_gluten_free,
      p_is_sugar_free: flags.is_sugar_free,
      p_is_salt_free: flags.is_salt_free,
      p_is_oil_free: flags.is_oil_free,
    };
    const { error: crmError } = await supabase.rpc('upsert_crm_customer', {
      ...crmArgs,
      p_diet_tags: diet.tags,
      p_allergens: diet.allergens,
      p_diet_notes: diet.notes.trim() || null,
    });
    // Migration 19 not run yet: still record the customer with the old fields.
    if (crmError) {
      const { error: retry } = await supabase.rpc('upsert_crm_customer', crmArgs);
      if (retry) console.error('CRM save error:', retry);
    }

    // Keep them on the right e-mail list: box buyers hear about boxes, event orders about events.
    if (formData.email) {
      await supabase.rpc('email_contact_upsert', {
        p_email: formData.email,
        p_full_name: formData.name,
        p_tags: hasBox ? ['cliente'] : ['eventos'],
        p_source: 'checkout',
      });
      // And what they can eat, so campaigns can be aimed properly.
      await supabase.rpc('email_contact_set_diet', {
        p_email: formData.email,
        p_diet_tags: diet.tags,
        p_allergens: diet.allergens,
        p_notes: diet.notes.trim() || null,
      });
    }

    // Card / PayPal / Stripe: hand the customer to the payment page. The order is already saved,
    // so the cart can be emptied; if the payment fails the return page offers a retry.
    if (method !== 'pix') {
      try {
        const res = await fetch(`/api/pay/${method === 'card' ? 'mercadopago' : method}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference: transactionId }),
        });
        const json = await res.json();
        if (!res.ok || !json.url) throw new Error(json.error || 'Não foi possível abrir o pagamento.');
        clearCart();
        try { localStorage.removeItem(DATE_KEY); } catch { /* ignore */ }
        window.location.href = json.url;
        return;
      } catch (err) {
        setError(`${err instanceof Error ? err.message : 'Não foi possível abrir o pagamento.'} Seu pedido foi guardado: tente de novo ou pague por Pix.`);
        setSubmitting(false);
        return;
      }
    }

    setPlaced({
      items: [...items], subtotal: order.subtotal, discount: order.discount || 0, fee: order.fee, total: order.total, isBox: hasBox, isPickup,
      date: formData.date, zoneLabel: isPickup ? 'Retirada' : (zone?.label ?? ''), saved,
    });
    setPixPayload(payload);
    setPixQR(base64);
    clearCart();
    try { localStorage.removeItem(DATE_KEY); } catch { /* ignore */ }
    setSubmitting(false);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyPix = () => {
    navigator.clipboard.writeText(pixPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (items.length === 0 && step === 1) {
    return (
      <main className="pt" style={{ minHeight: 0 }}>
        <section className="pt-sec" style={{ minHeight: '60vh' }}>
          <div className="pt-wrap pt-why">
            <div>
              <h1 className="gd-h2">Seu Carrinho está vazio</h1>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.4rem' }}>
                <Link href="/caixas" className="gd-btn gd-btn--ink">Pedir a Caixa de Degustação</Link>
                <Link href="/menu" className="gd-btn gd-btn--gold">Menu de Eventos</Link>
              </div>
            </div>
            <GardenPlan plan="heroPhone" photos={EMPTY_PHOTOS} />
          </div>
        </section>
        <GardenEnd from="#faf5ec" />
      </main>
    );
  }

  const shown = step === 2 && placed ? placed.items : items;
  const shownSubtotal = step === 2 && placed ? placed.subtotal : totalPrice;
  const shownFee = step === 2 && placed ? placed.fee : deliveryFee;
  const shownDiscount = step === 2 && placed ? placed.discount : perk ? perkDiscount(totalPrice) : 0;
  const shownTotal = step === 2 && placed ? placed.total : total - shownDiscount;
  const shownIsBox = step === 2 && placed ? placed.isBox : hasBox;
  const shownIsPickup = step === 2 && placed ? placed.isPickup : isPickup;

  const waProof = placed
    ? `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(
        `Olá Tropical Bakery! Acabei de fazer um pedido pelo site 🌴\n\n` +
        placed.items.map(i => `*${i.quantity}x* ${i.name}`).join('\n') +
        `\n\n*Total:* ${formatBRL(placed.total)}` +
        (placed.date ? `\n*${placed.isPickup ? 'Retirada' : 'Entrega'}:* ${new Date(placed.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}` : '') +
        `\n\nVou enviar o comprovante do Pix por aqui.`
      )}`
    : '';

  return (
    <main style={{ minHeight: '100vh', paddingTop: '8rem', paddingBottom: '4rem', paddingLeft: '1rem', paddingRight: '1rem', backgroundColor: 'var(--color-background)' }}>
      <div className="container" style={{ maxWidth: '1200px' }}>

        {/* Progress Steps */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem', backgroundColor: step === 1 ? 'var(--color-secondary)' : 'var(--color-primary)', color: '#fff' }}>1</div>
            <span style={{ fontWeight: 'bold', color: step === 1 ? 'var(--color-secondary)' : 'var(--color-primary)' }}>Dados</span>
          </div>
          <div style={{ height: '2px', width: '4rem', backgroundColor: '#e5e7eb', overflow: 'hidden' }}>
            <div style={{ height: '100%', backgroundColor: 'var(--color-secondary)', transition: 'width 0.5s', width: step === 2 ? '100%' : '0%' }}></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem', backgroundColor: step === 2 ? 'var(--color-secondary)' : '#e5e7eb', color: step === 2 ? '#fff' : '#9ca3af' }}>2</div>
            <span style={{ fontWeight: 'bold', color: step === 2 ? 'var(--color-secondary)' : '#9ca3af' }}>Pagamento</span>
          </div>
        </div>

        {/* Another box on sale (a special edition next to the box of the week): add it to the same order and delivery. */}
        {step === 1 && hasBox && (
          <div style={{ marginBottom: '2rem' }}>
            <AlsoOnSale excludeIds={boxItems.map(i => i.tasting_box_id || '').filter(Boolean)}
              sub="Vai no mesmo pedido e chega na mesma entrega." />
          </div>
        )}

        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', flexDirection: 'row-reverse' }}>

          {/* RIGHT: SUMMARY */}
          <div style={{ flex: '1 1 350px' }}>
            <div className="liquid-glass-card" style={{ padding: '2rem', position: 'sticky', top: '8rem' }}>
              <h2 data-sign="🛍️" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(212,175,55,0.3)', fontFamily: 'var(--font-heading)' }}>Resumo do Pedido</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '40vh', overflowY: 'auto' }}>
                {shown.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ width: '4rem', height: '4rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(212,175,55,0.3)', position: 'relative', flexShrink: 0 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <span style={{ position: 'absolute', top: '-4px', right: '-4px', backgroundColor: 'var(--color-primary)', color: 'white', fontSize: '0.925rem', width: '1.2rem', height: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', fontWeight: 'bold' }}>{item.quantity}</span>
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '1rem', lineHeight: 1.2, marginBottom: '0.2rem' }}>{item.name}</p>
                      <p style={{ fontWeight: 'bold', color: 'var(--color-primary)', fontSize: '1rem' }}>{formatBRL(parsePrice(item.price) * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(212,175,55,0.3)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', color: '#555' }}>
                  <span>Subtotal</span>
                  <span>{formatBRL(shownSubtotal)}</span>
                </div>
                {shownDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '1rem', color: '#1e6b3c', fontWeight: 600 }}>
                    <span>🎁 {BOOK_PERK.line}</span>
                    <span>-{formatBRL(shownDiscount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', color: '#555' }}>
                  <span>{shownIsPickup ? 'Retirada' : 'Entrega'}</span>
                  <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>
                    {shownIsPickup ? 'Retirada (grátis)' : shownIsBox ? (shownFee === 0 ? 'Grátis' : formatBRL(shownFee)) : 'A combinar'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(212,175,55,0.3)' }}>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>Total</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-secondary)' }}>{formatBRL(shownTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* LEFT: FORM OR PIX */}
          <div style={{ flex: '2 1 500px' }}>
            {step === 1 ? (
              <form onSubmit={handleCheckout} className="liquid-glass-card" style={{ padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem)' }}>
                <h2 data-sign={isPickup ? '🏡' : '🚚'} style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: '2rem', fontFamily: 'var(--font-heading)', textAlign: 'center' }}>{isPickup ? 'Informações de Retirada' : 'Informações de Entrega'}</h2>

                <div style={{ marginBottom: '1.5rem' }}>
                  <LoginPanel />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label style={labelStyle}>Nome Completo</label>
                    <input required type="text" placeholder="Ex: João da Silva" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} style={inputStyle} />
                  </div>

                  <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={labelStyle}>E-mail</label>
                      <input required type="email" placeholder="seu@email.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} style={inputStyle} />
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={labelStyle}>WhatsApp (com DDD)</label>
                      <input required type="tel" placeholder="Ex: 11999999999" value={formData.whatsapp} onChange={e => setFormData({ ...formData, whatsapp: e.target.value })} style={inputStyle} />
                    </div>
                  </div>

                  {hasBox && (
                    <div>
                      <label style={labelStyle}>Como você quer receber?</label>
                      <FulfillmentPicker value={fulfillment} onChange={v => { setFulfillment(v); setError(''); }} />
                      {isPickup && (
                        <p style={{ fontSize: '0.96rem', color: '#7a6a61', marginTop: '0.6rem', lineHeight: 1.6 }}>
                          Por segurança, o endereço não fica público: depois que confirmarmos o seu Pix, ele aparece em <strong>Minha Conta</strong>, junto com o dia da retirada. Por isso a retirada pede que você esteja com a conta ativa (acima).
                        </p>
                      )}
                    </div>
                  )}

                  {hasBox && !isPickup && (
                    <div>
                      <label style={labelStyle}>Região de Entrega</label>
                      <select value={zoneId} onChange={e => setZoneId(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                        {DELIVERY_ZONES.map(z => (
                          <option key={z.id} value={z.id}>{z.label} — {z.fee === 0 ? 'entrega grátis' : `+${formatBRL(z.fee)}`}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {!isPickup && (
                    <div>
                      <label style={labelStyle}>Endereço Completo</label>
                      <input required type="text" placeholder="Rua, Número, Bairro, Pousada / referência" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} style={inputStyle} />
                    </div>
                  )}

                  <div>
                    <label style={labelStyle}>Restrições Alimentares</label>
                    <p style={{ fontSize: '0.975rem', color: '#7a6a61', lineHeight: 1.65, margin: '-0.25rem 0 0.85rem' }}>
                      Quanto mais você contar, melhor a gente cuida de você: conferimos cada doce contra a sua lista
                      e só te avisamos das novidades que combinam com o seu jeito de comer.
                    </p>
                    <DietaryPicker value={diet} onChange={setDiet} />
                  </div>

                  <div>
                    <label style={labelStyle}>Código de indicação <span style={{ textTransform: 'none', fontWeight: 400, color: '#a89a90' }}>(opcional)</span></label>
                    <input
                      type="text" value={affiliateCode}
                      onChange={e => setAffiliateCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
                      placeholder="Quem te indicou? Digite o código"
                      style={{ ...inputStyle, letterSpacing: '0.05em' }}
                    />
                  </div>

                  <div>
                    {hasBox ? (
                      <>
                        <label style={labelStyle}>{isPickup ? 'Quando você quer retirar sua caixa?' : 'Quando você quer receber sua caixa?'}</label>
                        <DeliveryCalendar value={formData.date} onChange={setDate} windows={boxWindows} fulfillment={fulfillment}
                          title={isPickup ? 'Dia da retirada' : 'Dia da entrega'} />
                        <p style={{ fontSize: '0.96rem', color: '#7a6a61', marginTop: '0.6rem', lineHeight: 1.6 }}>
                          🧊 Vai guardar para depois? No freezer os doces ficam ótimos por até {FREEZER_WEEKS} semanas.{' '}
                          <Link href={CARE_PATH} target="_blank" style={{ color: '#a8843f', fontWeight: 600 }}>Como guardar</Link>
                        </p>
                      </>
                    ) : (
                      <>
                        <label style={labelStyle}>Data desejada para a entrega</label>
                        <input
                          required type="date"
                          min={toISODate(new Date(Date.now() + 3 * 86400000))}
                          value={formData.date}
                          onChange={e => setDate(e.target.value)}
                          style={inputStyle}
                        />
                        <p style={{ fontSize: '0.95rem', color: '#7a6a61', marginTop: '0.5rem', lineHeight: 1.6 }}>
                          Encomendas do Menu de Eventos precisam de pelo menos 3 dias. Confirmamos a data e os detalhes com você pelo WhatsApp.
                        </p>
                      </>
                    )}
                    {error && <p style={{ color: '#c0392b', fontSize: '1rem', marginTop: '0.75rem' }}>{error}</p>}
                  </div>
                </div>

                <div style={{ marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid rgba(212,175,55,0.3)' }}>
                  {(available.card || available.paypal || available.stripe) && (
                    <div style={{ marginBottom: '1.75rem' }}>
                      <label style={labelStyle}>Como você quer pagar?</label>
                      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {([
                          ['pix', '⚡', 'Pix', 'Na hora · sem taxa', true],
                          ['card', '💳', 'Cartão de crédito', 'Parcele em até 6x', available.card],
                          ['stripe', '🌍', 'Cartão internacional', 'Cartão de fora do Brasil, sem Pix', available.stripe],
                          ['paypal', '🅿️', 'PayPal', 'Inclusive cartões de fora do Brasil', available.paypal],
                        ] as const).filter(m => m[4]).map(([value, emoji, title, hint]) => {
                          const on = payMethod === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setPayMethod(value)}
                              style={{ flex: '1 1 170px', textAlign: 'left', padding: '0.9rem 1rem', borderRadius: '12px', cursor: 'pointer', border: `2px solid ${on ? '#c9a257' : '#e8e1d7'}`, background: on ? 'rgba(212,175,55,0.14)' : 'rgba(255,255,255,0.7)', color: '#2a1a12' }}
                            >
                              <span style={{ fontSize: '1.4rem' }} aria-hidden>{emoji}</span>{' '}
                              <strong>{title}</strong>
                              <span style={{ display: 'block', fontSize: '0.95rem', color: '#7a6a61', marginTop: '0.2rem' }}>{hint}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div style={{ textAlign: 'center' }}>
                    <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', padding: '1.2rem', fontSize: '1.1rem', borderRadius: '8px', opacity: submitting ? 0.7 : 1 }}>
                      {submitting
                        ? (payMethod === 'pix' ? 'Gerando seu Pix...' : 'Abrindo o pagamento...')
                        : payMethod === 'card' ? 'Pagar com cartão ➔' : payMethod === 'paypal' ? 'Pagar com PayPal ➔' : payMethod === 'stripe' ? 'Pagar com cartão internacional ➔' : 'Continuar para Pagamento ➔'}
                    </button>
                    <p style={{ fontSize: '0.925rem', color: '#888', marginTop: '1rem' }}>
                      🔒 {payMethod === 'pix' ? 'Pagamento 100% seguro via Pix' : payMethod === 'card' ? 'Pagamento seguro pelo Mercado Pago — não guardamos os dados do seu cartão' : payMethod === 'stripe' ? 'Pagamento seguro pela Stripe, cobrado em reais (seu banco converte) — não guardamos os dados do seu cartão' : 'Pagamento seguro pelo PayPal — não guardamos os dados do seu cartão'}
                    </p>
                  </div>
                </div>
              </form>
            ) : (
              <div className="liquid-glass-card" style={{ padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem)', textAlign: 'center' }}>
                <h2 data-sign="💳" style={{ fontSize: 'clamp(1.8rem, 5vw, 2.5rem)', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>Pagamento Pix</h2>
                <p style={{ color: 'var(--color-text)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                  {placed?.saved === false
                    ? 'Não conseguimos registrar o pedido automaticamente. Faça o Pix e nos chame no WhatsApp para confirmar.'
                    : 'Seu pedido foi registrado. Realize o pagamento para confirmar a produção.'}
                </p>

                {placed?.isBox && placed.date && (
                  <div style={{ margin: '0 auto 2rem', maxWidth: '440px', padding: '1rem 1.25rem', borderRadius: '16px', background: 'linear-gradient(135deg, #2a1a12 0%, #5a3d2e 100%)', color: '#faf5ec', textAlign: 'left', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '2rem' }} aria-hidden>🎉</span>
                    <div>
                      <p style={{ fontSize: '0.925rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#ffd166', fontWeight: 700 }}>{placed.isPickup ? 'Sua caixa fica pronta para retirada' : 'Sua caixa chega'}</p>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem' }}>
                        {new Date(placed.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                      </p>
                    </div>
                  </div>
                )}

                {placed?.isPickup && (
                  <p style={{ margin: '-0.75rem auto 2rem', maxWidth: '440px', fontSize: '1rem', lineHeight: 1.7, color: '#594a42' }}>
                    🔒 O endereço para retirada aparece em <Link href="/minha-conta" style={{ color: '#a8843f', fontWeight: 700, textDecoration: 'underline' }}>Minha Conta</Link> assim que confirmarmos o seu Pix.
                  </p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
                  <div style={{ padding: '1rem', backgroundColor: '#fff', border: '2px solid rgba(212,175,55,0.3)', borderRadius: '12px', marginBottom: '1rem' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pixQR} alt="QR Code Pix" style={{ width: '220px', height: '220px', objectFit: 'contain' }} />
                  </div>
                  <p style={{ fontSize: '0.975rem', fontWeight: 500, color: '#666' }}>Abra o app do seu banco e escaneie o QR Code acima</p>
                </div>

                <div style={{ maxWidth: '400px', margin: '0 auto', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.975rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>Pix Copia e Cola</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.8)', border: '1px solid rgba(212,175,55,0.5)', borderRadius: '8px', padding: '0.5rem', position: 'relative' }}>
                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#666', fontSize: '0.975rem', paddingLeft: '0.5rem', paddingRight: '1rem', width: '100%' }}>{pixPayload}</div>
                    <button
                      onClick={copyPix}
                      className="btn"
                      style={{ padding: '0.75rem 1rem', minWidth: '130px', fontSize: '0.95rem', borderRadius: '6px', backgroundColor: copied ? '#1e5d54' : 'var(--color-primary)', color: 'white' }}
                    >
                      {copied ? '✅ Copiado!' : 'Copiar Código'}
                    </button>
                  </div>
                </div>

                <a href={waProof} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ display: 'inline-block', padding: '0.9rem 1.75rem', marginBottom: '0.5rem' }}>
                  Enviar comprovante pelo WhatsApp
                </a>

                <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(212,175,55,0.3)' }}>
                  <p style={{ fontSize: '0.975rem', color: 'var(--color-text)', backgroundColor: 'rgba(212,175,55,0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(212,175,55,0.2)' }}>
                    💡 <strong>Atenção:</strong> Seu pedido só começará a ser produzido após a confirmação do pagamento pelo banco.
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </main>
  );
}
