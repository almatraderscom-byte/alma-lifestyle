'use client';

/**
 * Murda moshari ad landing (/murda) — full-video design approved 2026-12-06, shipped 1:1.
 * The markup is static HTML rendered on the server (fast first paint for ad clicks);
 * the runtime binds to it after hydration and cleans up on unmount.
 */
import { useEffect, useMemo, useRef } from 'react';
import { buildMurdaMarkup } from './markup';
import { bn, type MurdaRuntimeOptions } from './runtime';
import './murda-cinema.css';

export interface MurdaCinemaProps extends MurdaRuntimeOptions {
  compareAtPrice: number | null;
}

export function MurdaCinema(props: MurdaCinemaProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { price, compareAtPrice, dhakaCharge, outsideCharge, freeThreshold } = props;

  const html = useMemo(
    () =>
      buildMurdaMarkup({
        PRICE: '৳' + bn(price),
        COMPARE: compareAtPrice && compareAtPrice > price ? '<s>৳' + bn(compareAtPrice) + '</s>' : '',
        DHAKA: '৳' + bn(dhakaCharge),
        OUT: '৳' + bn(outsideCharge),
        FREE_NOTE: freeThreshold > 0 ? ' ৳' + bn(freeThreshold) + ' বা তার বেশি অর্ডারে ডেলিভারি ফ্রি।' : '',
      }),
    [price, compareAtPrice, dhakaCharge, outsideCharge, freeThreshold]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    import('./runtime').then(({ startRuntime }) => {
      if (!cancelled) stop = startRuntime(root, props);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
    // The page is built once per visit; props come from the server render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={rootRef}
      className="mc js"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
