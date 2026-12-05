import type { Metadata } from 'next';
import { Anek_Bangla, Hind_Siliguri } from 'next/font/google';
import { MurdaCinema } from '@/components/murda-cinema/MurdaCinema';
import { mergeStaticProductOverrides } from '@/lib/products-data';
import { loadProductBySlugServer, loadPublicSettingsServer } from '@/lib/storefront/server-data';
import { getFreeDeliveryThreshold, getZoneCharges } from '@/lib/delivery-settings';
import { MURDA_MOSHARI_PAGE } from '@/lib/content';

/**
 * /murda — the Facebook "order now" landing for the Smart Murda Moshari (approved design round 6,
 * 2026-12-05). One page: film, story, size, pack contents, and a 3-field cash-on-delivery form that
 * posts to the shop's order API (saved in the shop and synced to the ERP like any checkout order).
 * The long product page at /products/smart-murda-moshari is untouched.
 */
export const revalidate = 60;

const MURDA_SLUG = 'smart-murda-moshari';

const anek = Anek_Bangla({
  subsets: ['bengali'],
  variable: '--font-anek',
  axes: ['wdth'],
  display: 'swap',
});

/* The page sets body text at weight 300, which the shop-wide font load does not include. */
const hind = Hind_Siliguri({
  subsets: ['bengali'],
  variable: '--font-hind-siliguri',
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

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
  other: { 'theme-color': '#0a0908' },
};

export default async function MurdaLandingPage() {
  const [loaded, settings] = await Promise.all([
    loadProductBySlugServer(MURDA_SLUG),
    loadPublicSettingsServer(),
  ]);
  const product = loaded ? mergeStaticProductOverrides(loaded) : null;
  const price = Math.round(product?.price ?? 1790);
  const compareAtPrice = product?.compareAtPrice != null ? Math.round(product.compareAtPrice) : null;
  const charges = getZoneCharges(settings);

  return (
    <MurdaCinema
      fontClassName={`${anek.variable} ${hind.variable}`}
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
  );
}
