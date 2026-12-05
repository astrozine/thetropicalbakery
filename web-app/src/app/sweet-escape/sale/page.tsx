import type { Metadata } from 'next';
import SaleLanding from '@/components/sale/SaleLanding';
import { SALE_COPY } from '@/lib/saleCopy';

/** Ad-only: the US$ 3 sale (code SWEET3). Not in search, so the normal US$ 9 page stays the public price. */
export const metadata: Metadata = {
  title: SALE_COPY.en.meta,
  robots: { index: false, follow: false },
  openGraph: { title: SALE_COPY.en.meta, images: [{ url: '/ebook/sweet-escape/en/cover.webp', width: 1000, height: 1595, alt: 'Sweet Escape' }] },
};

export default function SweetEscapeSalePage() {
  return <SaleLanding lang="en" />;
}
