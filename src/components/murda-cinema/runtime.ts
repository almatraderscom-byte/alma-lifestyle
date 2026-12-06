/**
 * Murda moshari ad landing — runtime for the full-video design approved 2026-12-06.
 * The ad film plays full screen behind the page; the first tap anywhere turns its sound on (phones allow
 * sound only after a tap) and the header button turns it off or on again. Order form posts to the shop's
 * real order API (POST /api/v1/orders), which saves the order and syncs it to the ERP.
 * Orders for a mosque ship free (owner, 2026-12-06).
 */
import { createOrderApi } from '@/lib/admin-api';
import { CHECKOUT } from '@/lib/content';
import { trackInitiateCheckout, trackPurchaseOnce, trackStep, trackViewContent } from '@/lib/pixel';

export interface MurdaRuntimeOptions {
  productId: string;
  productSlug: string;
  productTitle: string;
  price: number;
  dhakaCharge: number;
  outsideCharge: number;
  freeThreshold: number;
  whatsappNumber: string;
}

const D = '০১২৩৪৫৬৭৮৯';
export const bn = (n: number) => Math.round(n).toLocaleString('en-IN').replace(/\d/g, (d) => D[+d]);
const bnDigits = (s: string) => s.replace(/\d/g, (d) => D[+d]);
const toEn = (s: string) => s.replace(/[০-৯]/g, (c) => String(D.indexOf(c)));

export function startRuntime(root: HTMLElement, opt: MurdaRuntimeOptions): () => void {
  const ac = new AbortController();
  const sig = { signal: ac.signal } as const;
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;
  const observers: IntersectionObserver[] = [];
  const timers: number[] = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PRICE = opt.price;

  /* iOS: :active press states need a touch listener; dark rubber-band behind the page */
  document.addEventListener('touchstart', () => {}, { passive: true, signal: ac.signal });
  const bodyBg = document.body.style.background;
  document.body.style.background = '#0a0908';

  /* haptics: Android vibrates; iOS (WebKit 18+) ticks when a hidden switch is toggled inside a tap */
  const hl = document.createElement('label');
  hl.setAttribute('aria-hidden', 'true');
  hl.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0';
  const hi = document.createElement('input');
  hi.type = 'checkbox';
  hi.setAttribute('switch', '');
  hi.tabIndex = -1;
  hl.append(hi);
  root.append(hl);
  const tick = () => {
    try {
      if (typeof navigator.vibrate === 'function') navigator.vibrate(8);
      else hl.click();
    } catch { /* no haptics on this phone */ }
  };

  /* funnel steps (Meta custom events Murda_*): each once per visit, so the counts show where visitors stop */
  const stepsSent = new Set<string>();
  const step = (n: string) => {
    if (stepsSent.has(n)) return;
    stepsSent.add(n);
    trackStep('Murda_' + n);
  };

  /* headline words rise one by one (split on spaces only, so Bangla letters stay whole) */
  const h1 = $('h1');
  if (!h1.dataset.split) {
    h1.dataset.split = '1';
    const words = (h1.textContent || '').split(' ');
    h1.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.style.setProperty('--i', String(i));
      s.textContent = w;
      if (i) h1.append(' ');
      h1.append(s);
    });
  }

  /* curtains part once the film can show (at most 1.2 s) */
  const v = $<HTMLVideoElement>('v');
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    root.classList.add('open');
    requestAnimationFrame(() => root.classList.add('ready'));
  };
  v.addEventListener('playing', open, sig);
  timers.push(window.setTimeout(open, 1200));
  v.play().catch(() => {});

  /* sound: on from the first tap anywhere; the header button then turns it off or on */
  const snd = $('snd');
  const sndT = $('sndT');
  let userSet = false;
  function sound(on: boolean): Promise<boolean> {
    if (on) {
      v.muted = false;
      return v.play().then(() => {
        snd.classList.add('on');
        snd.setAttribute('aria-pressed', 'true');
        sndT.textContent = 'শব্দ';
        return true;
      }).catch(() => { v.muted = true; return false; });
    }
    v.muted = true;
    snd.classList.remove('on');
    snd.setAttribute('aria-pressed', 'false');
    sndT.textContent = 'বন্ধ';
    return Promise.resolve(false);
  }
  const evs = ['pointerup', 'touchend', 'click', 'keydown'] as const;
  const first = (e: Event) => {
    if (userSet || (e.target as Element | null)?.closest?.('#snd')) return;
    /* keep listening until a tap really starts the sound */
    sound(true).then((ok) => { if (ok) { stopFirst(); step('sound_on'); } });
  };
  const stopFirst = () => evs.forEach((t) => document.removeEventListener(t, first, true));
  evs.forEach((t) => document.addEventListener(t, first, { capture: true, signal: ac.signal }));
  snd.addEventListener('click', () => { userSet = true; stopFirst(); tick(); sound(v.muted); }, sig);
  v.addEventListener('timeupdate', () => {
    $('vp').style.transform = 'scaleX(' + (v.currentTime / (v.duration || 50)).toFixed(4) + ')';
    if (v.duration) {
      const r = v.currentTime / v.duration;
      if (r >= 0.5) step('film_half');
      if (r >= 0.95) step('film_end');
    }
  }, sig);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) v.pause();
    else v.play().catch(() => {});
  }, sig);

  /* the film dims a little as words come up, so text always reads */
  const onScroll = () => {
    const y = scrollY;
    const h = innerHeight;
    root.style.setProperty('--dim', Math.min(0.32, Math.max(0, (y - h * 0.25) / h) * 0.4).toFixed(3));
    root.style.setProperty('--p', Math.min(1, y / (h * 2)).toFixed(3));
    const depth = y / Math.max(1, document.documentElement.scrollHeight - h);
    if (depth >= 0.25) step('scroll_25');
    if (depth >= 0.5) step('scroll_50');
    if (depth >= 0.75) step('scroll_75');
  };
  addEventListener('scroll', onScroll, { passive: true, signal: ac.signal });
  onScroll();

  /* chapters rise in once and stay; size numbers count up */
  const count = (el: Element) => {
    el.querySelectorAll<HTMLElement>('[data-to]').forEach((b) => {
      const to = +(b.dataset.to || 0);
      const t0 = performance.now();
      const dur = reduce ? 0 : 1300;
      const st = (n: number) => {
        const k = dur ? Math.min(1, (n - t0) / dur) : 1;
        const e = 1 - Math.pow(1 - k, 3);
        b.textContent = bnDigits((to * e).toFixed(1));
        if (k < 1) requestAnimationFrame(st);
      };
      requestAnimationFrame(st);
    });
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); count(e.target); }
  }), { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  root.querySelectorAll('.rv').forEach((el) => io.observe(el));
  observers.push(io);

  /* every order button: a light tick */
  root.querySelectorAll<HTMLAnchorElement>('a[href="#order"]').forEach((a) => a.addEventListener('click', () => { tick(); step('order_btn'); }, sig));

  /* order bar: shows once the hero button is gone, hides while the form is on screen */
  let heroGone = false;
  let formIn = false;
  const sbar = $('sbar');
  const panel = $('panel');
  const upd = () => sbar.classList.toggle('on', heroGone && !formIn && !panel.classList.contains('ok'));
  const io2 = new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); });
  io2.observe($('heroCta'));
  const io3 = new IntersectionObserver(([e]) => { formIn = e.isIntersecting; if (formIn) step('form_seen'); upd(); }, { threshold: 0.12 });
  io3.observe(panel);
  observers.push(io2, io3);

  /* ---------- order form ---------- */
  let qty = 1;
  const form = $<HTMLFormElement>('form');
  const forMosque = $<HTMLInputElement>('forMosque');
  const zoneInput = () => root.querySelector<HTMLInputElement>('input[name=zone]:checked')!;
  function delivery(subtotal: number) {
    if (forMosque.checked) return 0;
    if (opt.freeThreshold > 0 && subtotal >= opt.freeThreshold) return 0;
    return zoneInput().value === 'dhaka' ? opt.dhakaCharge : opt.outsideCharge;
  }
  function total() {
    const sub = PRICE * qty;
    const del = delivery(sub);
    form.classList.toggle('mosque', forMosque.checked);
    $('q').textContent = bn(qty);
    $('sq').textContent = bn(qty);
    $('sp').textContent = '৳' + bn(sub);
    const sd = $('sd');
    sd.textContent = del === 0 ? (forMosque.checked ? 'ফ্রি (মসজিদ)' : 'ফ্রি') : '৳' + bn(del);
    sd.classList.toggle('sd-free', del === 0);
    const t = sub + del;
    $('st').textContent = '৳' + bn(t);
    return { sub, del, t };
  }
  total();
  $('minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); tick(); total(); }, sig);
  $('plus').addEventListener('click', () => { qty = Math.min(10, qty + 1); tick(); total(); }, sig);
  root.querySelectorAll<HTMLInputElement>('input[name=zone],input[name=for]').forEach((r) =>
    r.addEventListener('change', () => { tick(); total(); }, sig)
  );
  $('giftLink').addEventListener('click', () => { forMosque.checked = true; total(); }, sig);

  const phoneNorm = (val: string) => toEn(val).replace(/[\s-]/g, '').replace(/^(\+?88)/, '');
  const phoneOk = (val: string) => /^01[3-9]\d{8}$/.test(phoneNorm(val));
  const nameEl = $<HTMLInputElement>('name');
  const phoneEl = $<HTMLInputElement>('phone');
  const addrEl = $<HTMLTextAreaElement>('addr');
  function check() {
    const r: [string, boolean][] = [
      ['fName', nameEl.value.trim().length >= 2],
      ['fPhone', phoneOk(phoneEl.value)],
      ['fAddr', addrEl.value.trim().length >= 8],
    ];
    r.forEach(([id, ok]) => $(id).classList.toggle('bad', !ok));
    const firstBad = r.find((x) => !x[1]);
    if (firstBad) $(firstBad[0]).querySelector<HTMLElement>('input,textarea')?.focus();
    return firstBad ? firstBad[0] : '';
  }
  [nameEl, phoneEl, addrEl].forEach((el) =>
    el.addEventListener('input', () => el.closest('.f')?.classList.remove('bad'), sig)
  );
  nameEl.addEventListener('focus', () => step('field_name'), sig);
  phoneEl.addEventListener('focus', () => step('field_phone'), sig);
  addrEl.addEventListener('focus', () => step('field_addr'), sig);
  /* keyboard "next" moves to the next field like a native form */
  nameEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); phoneEl.focus(); } }, sig);
  phoneEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addrEl.focus(); } }, sig);

  /* Meta Pixel: the page is a product view; the first touch of the form starts checkout.
     The pixel script loads after the page is interactive, so the view waits for it (up to 6 s). */
  const sendView = (tries: number) => {
    const w = window as Window & { fbq?: unknown };
    if (w.fbq || tries <= 0) {
      trackViewContent({ content_id: opt.productId, content_name: opt.productTitle, value: PRICE, currency: 'BDT', content_type: 'product' });
      return;
    }
    timers.push(window.setTimeout(() => sendView(tries - 1), 300));
  };
  sendView(20);
  let started = false;
  form.addEventListener('focusin', () => {
    if (started) return;
    started = true;
    trackInitiateCheckout({ value: PRICE * qty, currency: 'BDT', num_items: qty, contents: [{ id: opt.productId, quantity: qty, item_price: PRICE }] });
  }, sig);

  const btn = $<HTMLButtonElement>('submit');
  function busy(on: boolean) {
    btn.disabled = on;
    btn.classList.toggle('busy', on);
    $('sLabel').textContent = on ? 'পাঠানো হচ্ছে…' : 'অর্ডার নিশ্চিত করুন';
  }
  function success(orderNumber: string, t: number) {
    busy(false);
    $('ono').textContent = orderNumber;
    $('osum').textContent = 'মুর্দা মশারি × ' + bn(qty) + ' · মোট ৳' + bn(t) + (forMosque.checked ? ' · ডেলিভারি ফ্রি' : '');
    panel.classList.remove('ok');
    void panel.offsetHeight;
    panel.classList.add('ok');
    tick();
    upd();
    panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    $('fail').classList.remove('on');
    step('submit_try');
    const bad = check();
    if (bad) { step('bad_' + bad.slice(1).toLowerCase()); tick(); return; }
    tick();
    busy(true);
    const { sub, del, t } = total();
    const mosque = forMosque.checked;
    const inside = zoneInput().value === 'dhaka';
    try {
      const created = await createOrderApi({
        customerName: nameEl.value.trim(),
        customerPhone: phoneNorm(phoneEl.value),
        shippingAddress: addrEl.value.trim() + (mosque ? ' (মসজিদে দানের জন্য · ডেলিভারি ফ্রি)' : ''),
        shippingCity: inside ? 'Dhaka' : 'Outside Dhaka',
        paymentMethod: CHECKOUT.paymentCod,
        items: [{
          productId: opt.productId,
          productSlug: opt.productSlug,
          quantity: qty,
          unitPriceBdt: PRICE,
          productTitle: opt.productTitle,
          productSku: opt.productSlug,
        }],
        subtotalBdt: sub,
        shippingCostBdt: del,
        totalBdt: t,
      });
      trackPurchaseOnce({
        orderNumber: created.orderNumber,
        value: t,
        currency: 'BDT',
        content_type: 'product',
        num_items: qty,
        contents: [{ id: opt.productId, quantity: qty, item_price: PRICE }],
      });
      step('order_ok');
      success(created.orderNumber, t);
    } catch {
      step('order_fail');
      busy(false);
      $('fail').classList.add('on');
    }
  }, sig);

  $('waOrder').addEventListener('click', () => step('whatsapp'), sig);
  $<HTMLAnchorElement>('waOrder').href =
    'https://wa.me/' + opt.whatsappNumber + '?text=' + encodeURIComponent('আসসালামু আলাইকুম। আমি স্মার্ট মুর্দা মশারী অর্ডার করতে চাই।');

  return () => {
    ac.abort();
    stopFirst();
    timers.forEach((t) => clearTimeout(t));
    observers.forEach((o) => o.disconnect());
    v.pause();
    hl.remove();
    document.body.style.background = bodyBg;
  };
}
