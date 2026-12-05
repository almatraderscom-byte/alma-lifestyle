'use client';

/**
 * Murda moshari ad landing (/murda) — approved round 6 design, shipped 1:1.
 * The markup is static HTML rendered on the server (fast first paint for ad clicks);
 * the runtime, motion and 3D layers bind to it after hydration and clean up on unmount.
 */
import { useEffect, useMemo, useRef } from 'react';
import { buildMurdaMarkup } from './markup';
import { bn, type MurdaRuntimeOptions, type MurdaShared } from './runtime';
import './murda-cinema.css';

export interface MurdaCinemaProps extends MurdaRuntimeOptions {
  compareAtPrice: number | null;
  fontClassName: string;
}

export function MurdaCinema(props: MurdaCinemaProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { price, compareAtPrice, dhakaCharge, outsideCharge, freeThreshold, fontClassName } = props;

  const html = useMemo(
    () =>
      buildMurdaMarkup({
        PRICE: '৳' + bn(price),
        COMPARE: compareAtPrice && compareAtPrice > price ? '<s>৳' + bn(compareAtPrice) + '</s>' : '',
        DHAKA_V: 'dhaka',
        OUT_V: 'outside',
        DHAKA: '৳' + bn(dhakaCharge),
        OUT: '৳' + bn(outsideCharge),
        FREE_NOTE: freeThreshold > 0 ? ' ৳' + bn(freeThreshold) + ' বা তার বেশি অর্ডারে ডেলিভারি ফ্রি।' : '',
      }),
    [price, compareAtPrice, dhakaCharge, outsideCharge, freeThreshold]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const M: MurdaShared = {
      reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
      D: '০১২৩৪৫৬৭৮৯',
      vel: 0,
      sceneAt: () => ({ s: 0, white: 0, gone: false }),
    };
    let cancelled = false;
    const stops: Array<() => void> = [];
    (async () => {
      const [{ startRuntime }, { startMotion }] = await Promise.all([import('./runtime'), import('./motion')]);
      if (cancelled) return;
      stops.push(startRuntime(root, props, M));
      stops.push(startMotion(root, M));
      const { startHall } = await import('./hall');
      if (cancelled) return;
      stops.push(startHall(root, M));
    })();
    return () => {
      cancelled = true;
      stops.reverse().forEach((stop) => stop());
    };
    // The page is built once per visit; props come from the server render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={rootRef}
      className={'mc ' + fontClassName}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
