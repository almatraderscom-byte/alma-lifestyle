/**
 * Murda moshari ad landing — order form, sound, film player, nav, scroll scene value.
 * Ported from the approved round 6 sample; the sample's fake submit is replaced by the
 * shop's real order API (POST /api/v1/orders), which saves the order and syncs it to the ERP.
 */
import { createOrderApi } from '@/lib/admin-api';
import { CHECKOUT } from '@/lib/content';
import { trackInitiateCheckout, trackPurchaseOnce, trackViewContent } from '@/lib/pixel';

export interface MurdaShared {
  reduce: boolean;
  D: string;
  vel: number;
  lite?: boolean;
  lenis?: { stop(): void; start(): void; scrollTo(t: string | number | HTMLElement, o?: object): void };
  sceneAt: () => { s: number; white: number; gone: boolean };
}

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
const toEn = (s: string) => s.replace(/[০-৯]/g, (c) => String(D.indexOf(c)));

export function startRuntime(root: HTMLElement, opt: MurdaRuntimeOptions, M: MurdaShared): () => void {
  const ac = new AbortController();
  const sig = { signal: ac.signal } as const;
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;
  const observers: IntersectionObserver[] = [];
  const reduce = M.reduce;
  const PRICE = opt.price;

  /* ---------- order form ---------- */
  let qty = 1;
  const odo = $('odo');
  let odoV = 0;
  let odoRaf = 0;
  function setOdo(n: number) {
    cancelAnimationFrame(odoRaf);
    const from = odoV;
    const t0 = performance.now();
    const dur = reduce ? 0 : 650;
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      const e = 1 - Math.pow(1 - k, 3);
      odoV = from + (n - from) * e;
      odo.textContent = bn(odoV);
      if (k < 1) odoRaf = requestAnimationFrame(step);
      else odoV = n;
    };
    odoRaf = requestAnimationFrame(step);
    odo.setAttribute('aria-label', 'মোট ' + bn(n) + ' টাকা');
  }
  const zoneInput = () => root.querySelector<HTMLInputElement>('input[name=zone]:checked')!;
  function delivery(subtotal: number) {
    if (subtotal >= opt.freeThreshold) return 0;
    return zoneInput().value === 'dhaka' ? opt.dhakaCharge : opt.outsideCharge;
  }
  function total() {
    const sub = PRICE * qty;
    const del = delivery(sub);
    $('q').textContent = bn(qty);
    $('sq').textContent = bn(qty);
    $('sp').textContent = '৳' + bn(sub);
    $('sd').textContent = del === 0 ? 'ফ্রি' : '৳' + bn(del);
    const t = sub + del;
    setOdo(t);
    return { sub, del, t };
  }
  $('minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); total(); }, sig);
  $('plus').addEventListener('click', () => { qty = Math.min(10, qty + 1); total(); }, sig);
  root.querySelectorAll<HTMLInputElement>('input[name=zone]').forEach((r) => r.addEventListener('change', total, sig));
  setOdo(1000);
  const panel = $('panel');
  const io1 = new IntersectionObserver(([e], o) => { if (e.isIntersecting) { total(); o.disconnect(); } }, { threshold: 0.3 });
  io1.observe(panel);
  observers.push(io1);
  $('giftLink').addEventListener('click', () => { $<HTMLInputElement>('forMosque').checked = true; }, sig);

  const phoneNorm = (v: string) => toEn(v).replace(/[\s-]/g, '').replace(/^(\+?88)/, '');
  const phoneOk = (v: string) => /^01[3-9]\d{8}$/.test(phoneNorm(v));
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
    const first = r.find((x) => !x[1]);
    if (first) $(first[0]).querySelector<HTMLElement>('input,textarea')?.focus();
    return !first;
  }
  [nameEl, phoneEl, addrEl].forEach((el) =>
    el.addEventListener('input', () => el.closest('.f')?.classList.remove('bad'), sig)
  );

  /* Meta Pixel: the page is a product view; the first touch of the form starts checkout.
     The pixel script loads after the page is interactive, so the view waits for it (up to 6 s). */
  let pixelWait = 0;
  const sendView = (tries: number) => {
    const w = window as Window & { fbq?: unknown };
    if (w.fbq || tries <= 0) {
      trackViewContent({ content_id: opt.productId, content_name: opt.productTitle, value: PRICE, currency: 'BDT', content_type: 'product' });
      return;
    }
    pixelWait = window.setTimeout(() => sendView(tries - 1), 300);
  };
  sendView(20);
  let started = false;
  $('form').addEventListener('focusin', () => {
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
    $('osum').textContent = 'মুর্দা মশারি × ' + bn(qty) + ' · মোট ৳' + bn(t);
    panel.classList.remove('ok');
    void panel.offsetHeight;
    panel.classList.add('ok');
    updBar();
    panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
  $('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('fail').classList.remove('on');
    if (!check()) return;
    busy(true);
    const { sub, del, t } = total();
    const forMosque = $<HTMLInputElement>('forMosque').checked;
    const inside = zoneInput().value === 'dhaka';
    try {
      const created = await createOrderApi({
        customerName: nameEl.value.trim(),
        customerPhone: phoneNorm(phoneEl.value),
        shippingAddress: addrEl.value.trim() + (forMosque ? ' (মসজিদে দানের জন্য)' : ''),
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
      success(created.orderNumber, t);
    } catch {
      busy(false);
      $('fail').classList.add('on');
    }
  }, sig);

  /* sticky order bar: after the hero button leaves, until the form shows */
  let heroGone = false;
  let formIn = false;
  const bar = $('bar');
  function updBar() { bar.classList.toggle('on', heroGone && !formIn && !panel.classList.contains('ok')); }
  const io2 = new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; updBar(); });
  io2.observe($('heroCta'));
  const io3 = new IntersectionObserver(([e]) => { formIn = e.isIntersecting; updBar(); }, { threshold: 0.05 });
  io3.observe($('order'));
  observers.push(io2, io3);

  /* the ad's own sound: browsers allow it only after a tap */
  const aud = $<HTMLAudioElement>('aud');
  const snd = $('snd');
  function setSound(on: boolean) {
    if (on) {
      aud.play().then(() => {
        snd.classList.add('on');
        snd.setAttribute('aria-pressed', 'true');
        $('sndT').textContent = 'শব্দ চলছে';
      }).catch(() => {});
    } else {
      aud.pause();
      snd.classList.remove('on');
      snd.setAttribute('aria-pressed', 'false');
      $('sndT').textContent = 'শব্দ';
    }
  }
  snd.addEventListener('click', () => setSound(aud.paused), sig);
  $<HTMLAnchorElement>('waOrder').href =
    'https://wa.me/' + opt.whatsappNumber + '?text=' + encodeURIComponent('আসসালামু আলাইকুম। আমি স্মার্ট মুর্দা মশারী অর্ডার করতে চাই।');

  /* full film: curtains part, the whole ad plays with its sound; closing returns you where you were */
  const film = $('film');
  const fv = $<HTMLVideoElement>('fv');
  let hadSound = false;
  let lastFocus: Element | null = null;
  function openFilm() {
    lastFocus = document.activeElement;
    hadSound = !aud.paused;
    if (hadSound) setSound(false);
    if (!fv.getAttribute('src')) fv.src = fv.dataset.src!;
    film.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    M.lenis?.stop();
    fv.currentTime = 0;
    fv.muted = false;
    fv.play().catch(() => {});
    requestAnimationFrame(() => requestAnimationFrame(() => film.classList.add('open')));
    $('fx').focus({ preventScroll: true });
  }
  function closeFilm(go: boolean) {
    fv.pause();
    film.classList.remove('open');
    setTimeout(() => {
      film.classList.remove('on');
      document.documentElement.style.overflow = '';
      M.lenis?.start();
      if (hadSound) setSound(true);
      if (go) {
        if (M.lenis) M.lenis.scrollTo('#order', { duration: 1.6 });
        else $('order').scrollIntoView({ behavior: 'smooth' });
      } else if (lastFocus instanceof HTMLElement) lastFocus.focus({ preventScroll: true });
    }, reduce ? 0 : 700);
  }
  $('listen').addEventListener('click', openFilm, sig);
  $('fx').addEventListener('click', () => closeFilm(false), sig);
  $('forder').addEventListener('click', (e) => { e.preventDefault(); closeFilm(true); }, sig);
  $('ftap').addEventListener('click', () => { if (fv.paused) fv.play().catch(() => {}); else fv.pause(); }, sig);
  fv.addEventListener('timeupdate', () => { $('fp').style.transform = 'scaleX(' + (fv.currentTime / (fv.duration || 50)).toFixed(4) + ')'; }, sig);
  fv.addEventListener('ended', () => closeFilm(true), sig);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && film.classList.contains('on')) closeFilm(false); }, sig);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !aud.paused) { aud.pause(); aud.dataset.resume = '1'; }
    else if (!document.hidden && aud.dataset.resume) { aud.play().catch(() => {}); delete aud.dataset.resume; }
  }, sig);

  /* nav hides on the way down, returns on the way up; gold line = how far you are */
  let lastY = 0;
  const nav = $('nav');
  const prog = $('prog');
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('hide', y > lastY && y > 200);
    lastY = y;
    prog.style.transform = 'scaleX(' + (y / (document.documentElement.scrollHeight - innerHeight)).toFixed(4) + ')';
  }, { passive: true, signal: ac.signal });

  /* scene value for the 3D camera: blends while the next section rises from 85% to 15% of the screen */
  const secs = [...root.querySelectorAll<HTMLElement>('[data-scene]')];
  const order = $('order');
  const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  M.sceneAt = () => {
    const vh = innerHeight;
    let s = 0;
    for (let i = 1; i < secs.length; i++) s += sm(vh * 0.85, vh * 0.15, secs[i].getBoundingClientRect().top);
    const ot = order.getBoundingClientRect().top;
    return { s, white: sm(vh * 1.3, vh * 0.7, ot), gone: ot < -vh * 0.2 };
  };
  const light = $('light');
  const LL = light.children[0] as HTMLElement;
  const LR = light.children[1] as HTMLElement;
  const bodyBg = document.body.style.background;
  function lightTick() {
    const { white } = M.sceneAt();
    const k = 1 - white;
    light.style.visibility = white > 0 ? 'visible' : 'hidden';
    LL.style.transform = 'translateX(' + (-101 * k).toFixed(2) + '%)';
    LR.style.transform = 'translateX(' + (101 * k).toFixed(2) + '%)';
    light.style.setProperty('--seam', (1 - Math.max(0, (white - 0.85) / 0.15)).toFixed(3));
    document.body.style.background = white > 0.98 ? '#f2ede3' : '#0a0908';
  }
  addEventListener('scroll', lightTick, { passive: true, signal: ac.signal });
  lightTick();

  return () => {
    ac.abort();
    clearTimeout(pixelWait);
    observers.forEach((o) => o.disconnect());
    cancelAnimationFrame(odoRaf);
    aud.pause();
    fv.pause();
    document.documentElement.style.overflow = '';
    document.body.style.background = bodyBg;
  };
}
