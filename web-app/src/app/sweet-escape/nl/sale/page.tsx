import type { Metadata } from 'next';
import SaleLanding from '@/components/sale/SaleLanding';
import { SALE_COPY } from '@/lib/saleCopy';

/** Ad-only: the € 3 sale (code SWEET3) for the Dutch ad. Not in search. */
export const metadata: Metadata = {
  title: SALE_COPY.nl.meta,
  robots: { index: false, follow: false },
  openGraph: { title: SALE_COPY.nl.meta, images: [{ url: '/ebook/sweet-escape/nl/cover.webp', width: 1000, height: 1595, alt: 'Sweet Escape' }] },
};

export default function SweetEscapeSaleNLPage() {
  return <SaleLanding lang="nl" />;
}
