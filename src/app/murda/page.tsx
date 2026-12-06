import type { Metadata } from 'next';
import { MurdaCinema } from '@/components/murda-cinema/MurdaCinema';
import { mergeStaticProductOverrides } from '@/lib/products-data';
import { loadProductBySlugServer, loadPublicSettingsServer } from '@/lib/storefront/server-data';
import { getFreeDeliveryThreshold, getZoneCharges } from '@/lib/delivery-settings';
import { MURDA_MOSHARI_PAGE } from '@/lib/content';

/**
 * /murda — the Facebook "order now" landing for the Smart Murda Moshari: the full-video design the owner
 * approved on 2026-12-06 (the ad film plays full screen behind the page, sound from the first tap, the order
 * form by the fourth screen, mosque orders ship free). One page: film, story, size, pack contents, and a form that
 * posts to the shop's order API (saved in the shop and synced to the ERP like any checkout order).
 * The long product page at /products/smart-murda-moshari is untouched.
 */
export const revalidate = 60;

/**
 * The murda product as it lives in the shop database (admin panel), owner-confirmed price ৳1,980
 * (2026-12-05). Do NOT point this at the static catalog slug `smart-murda-moshari`: no published
 * database row has that slug, so the order API tries to create one and fails on the duplicate SKU
 * ("এই SKU আগে থেকে অন্য পণ্যে আছে"), and the order is lost.
 */
const MURDA_SLUG = 'smart-murda-mosari-double-size-mm01';
const FALLBACK_PRICE = 1980;

/* Fonts: Anek Bangla (display, width axis) and Hind Siliguri 300–600, as in the approved design.
   Loaded as one Google Fonts stylesheet on this page only (a second next/font load of the same
   families broke the shop's Turbopack font build). */
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Anek+Bangla:wdth,wght@75..125,300..800&family=Hind+Siliguri:wght@300;400;500;600&display=swap';

export const metadata: Metadata = {
  title: 'স্মার্ট মুর্দা মশারি · শেষ বিদায় হোক পূর্ণ পর্দা আর সম্মানে',
  description:
    'চারদিক ঢাকা, উপরে নেট, আলাদা দরজা। মাপ ১০.৫ × ৬.৫ × ৬.৫ ফুট। ক্যাশ অন ডেলিভারি, সারাদেশে ডেলিভারি, অগ্রিম লাগবে না।',
  alternates: { canonical: '/murda' },
  robots: { index: false, follow: true },
  openGraph: {
    title: 'স্মার্ট মুর্দা মশারি',
    description: 'শেষ বিদায় হোক পূর্ণ পর্দা আর সম্মানে। ক্যাশ অন ডেলিভারি, সারাদেশে।',
    images: ['/murda/f/film.jpg'],
  },
  other: { 'theme-color': '#0a0908', 'format-detection': 'telephone=no' },
};

export default async function MurdaLandingPage() {
  const [loaded, settings] = await Promise.all([
    loadProductBySlugServer(MURDA_SLUG),
    loadPublicSettingsServer(),
  ]);
  const product = loaded ? mergeStaticProductOverrides(loaded) : null;
  const price = Math.round(product?.price ?? FALLBACK_PRICE);
  const compareAtPrice = product?.compareAtPrice != null ? Math.round(product.compareAtPrice) : null;
  const charges = getZoneCharges(settings);

  return (
    <>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link rel="stylesheet" href={FONTS_HREF} precedence="default" />
    <MurdaCinema
      /* If the database read fails, the slug still resolves to the same published row in the order API. */
      productId={product?.id ?? MURDA_SLUG}
      productSlug={product?.slug ?? MURDA_SLUG}
      productTitle={product?.title ?? 'স্মার্ট মুর্দা মশারী'}
      price={price}
      compareAtPrice={compareAtPrice}
      dhakaCharge={Math.round(charges.dhaka_city)}
      outsideCharge={Math.round(charges.outside_dhaka)}
      freeThreshold={Math.round(getFreeDeliveryThreshold(settings))}
      whatsappNumber={MURDA_MOSHARI_PAGE.hero.whatsappNumber}
    />
    </>
  );
}
