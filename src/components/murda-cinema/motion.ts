/**
 * Murda moshari ad landing — motion layer (approved round 6): Lenis smooth scroll, words that
 * rise, magnetic buttons, scroll-scrubbed story lines. Words split on spaces only, so Bangla
 * letters (and their vowel signs) are never cut. Everything is scoped to the page root and
 * reverted on unmount.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { MurdaShared } from './runtime';

export function startMotion(root: HTMLElement, M: MurdaShared): () => void {
  const ac = new AbortController();
  root.querySelectorAll<HTMLElement>('.split').forEach((el) => {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    const walk = (n: Node) => {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3 && c.textContent?.trim()) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) f.append(t);
            else {
              const s = document.createElement('span');
              s.className = 'w';
              s.textContent = t;
              f.append(s);
            }
          });
          (c as ChildNode).replaceWith(f);
        } else if (c.nodeType === 1 && (c as Element).tagName !== 'SMALL') walk(c);
      });
    };
    walk(el);
  });
  if (matchMedia('(hover:hover)').matches) {
    root.querySelectorAll<HTMLElement>('.mag').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + (x * 0.15).toFixed(1) + 'px,' + (y * 0.25).toFixed(1) + 'px)';
      }, { signal: ac.signal });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; }, { signal: ac.signal });
    });
  }
  if (M.reduce) return () => ac.abort();

  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', (e: { velocity?: number }) => { ScrollTrigger.update(); M.vel = e.velocity || 0; });
  const tick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')!;
      const t = id === '#top' ? 0 : root.querySelector<HTMLElement>(id);
      if (t !== null) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.8 }); }
    }, { signal: ac.signal })
  );
  M.lenis = lenis;

  const ctx = gsap.context(() => {
    const rise = { yPercent: 80, opacity: 0, rotateX: -40, filter: 'blur(10px)' };
    const show = { yPercent: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)' };
    gsap.set('.w', { transformPerspective: 700, transformOrigin: '50% 100%' });
    gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.2 })
      .fromTo('#hero .w', rise, { ...show, duration: 1.3, stagger: 0.05 }, 0)
      .from('#hero .fade', { opacity: 0, y: 18, filter: 'blur(8px)', duration: 1.1, stagger: 0.08 }, 0.25);
    {
      const L = gsap.utils.toArray<HTMLElement>('#grief .line');
      gsap.set(L, { opacity: 0 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: '#grief', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      L.forEach((l, i) => {
        const w = l.querySelectorAll('.w,small');
        tl.set(l, { opacity: 1 }, i);
        tl.fromTo(w, rise, { ...show, stagger: 0.05, duration: 0.35, ease: 'power3.out' }, i);
        if (i < L.length - 1) tl.to(w, { yPercent: -50, opacity: 0, filter: 'blur(10px)', stagger: 0.02, duration: 0.25, ease: 'power2.in' }, i + 0.72);
      });
      tl.to({}, { duration: 0.4 });
    }
    {
      const N = gsap.utils.toArray<HTMLElement>('#measure .nums div');
      const F = gsap.utils.toArray<HTMLElement>('#measure .feat');
      gsap.set(N, { opacity: 0 });
      gsap.set(F, { opacity: 0, y: 30 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: '#measure', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      N.forEach((n, i) => {
        const b = n.querySelector<HTMLElement>('b')!;
        const to = +(b.dataset.to || 0);
        const o = { v: 0 };
        tl.fromTo(n, { opacity: 0, y: 40, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.3, ease: 'power3.out' }, i * 0.8);
        tl.fromTo(o, { v: 0 }, { v: to, duration: 0.4, ease: 'power2.out', onUpdate: () => { b.textContent = o.v.toFixed(1).replace(/\d/g, (d) => M.D[+d]); } }, i * 0.8);
        if (i < 2) tl.to(n, { opacity: 0, y: -40, filter: 'blur(12px)', duration: 0.22 }, i * 0.8 + 0.55);
      });
      tl.to(N[2], { opacity: 0, y: -40, filter: 'blur(12px)', duration: 0.22 }, 2.15);
      if (innerWidth < 900) {
        /* phone: one promise at a time in the band under the screen */
        F.forEach((f, i) => {
          tl.to(f, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 2.35 + i * 0.55);
          if (i < F.length - 1) tl.to(f, { opacity: 0, y: -24, duration: 0.2 }, 2.35 + i * 0.55 + 0.4);
        });
      } else tl.to(F, { opacity: 1, y: 0, stagger: 0.14, duration: 0.4, ease: 'power3.out' }, 2.3);
      tl.to({}, { duration: 0.6 });
    }
    gsap.utils.toArray<HTMLElement>('#easy .h2,#gift .h2').forEach((h) =>
      gsap.fromTo(h.querySelectorAll('.w'), rise, { ...show, duration: 1.4, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } })
    );
    gsap.utils.toArray<HTMLElement>('#easy .fade,#gift .fade').forEach((el) =>
      gsap.from(el, { opacity: 0, y: 26, filter: 'blur(8px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } })
    );
    /* words leave before the next screen arrives, so text never slides across a film */
    gsap.utils.toArray<HTMLElement>('.scene').forEach((sec) => {
      const c = sec.querySelector('.copy');
      if (!c) return;
      const hero = sec.id === 'hero';
      gsap.fromTo(c, { opacity: 1, filter: 'blur(0px)' }, {
        opacity: 0, filter: 'blur(8px)', ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: sec, start: hero ? 'bottom 82%' : 'bottom 100%', end: hero ? 'bottom 52%' : 'bottom 78%', scrub: true },
      });
    });
    gsap.from('#listen', { opacity: 0, filter: 'blur(6px)', duration: 1, delay: 2.3, ease: 'expo.out' });
    gsap.fromTo('#listen', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '#hero', start: 'bottom 92%', end: 'bottom 70%', scrub: true } });
    gsap.from('.ohead>*', { opacity: 0, y: 34, filter: 'blur(8px)', stagger: 0.1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#order', start: 'top 60%' } });
    gsap.from('.panel', { opacity: 0, y: 60, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#order', start: 'top 55%' } });
  }, root);

  return () => {
    ac.abort();
    ctx.revert();
    gsap.ticker.remove(tick);
    lenis.destroy();
    M.lenis = undefined;
  };
}
