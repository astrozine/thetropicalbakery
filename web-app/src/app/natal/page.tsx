import type { Metadata } from 'next';
import NatalFlow from '@/components/natal/NatalFlow';
import { MINTY } from '@/lib/mintyNoel';

export const metadata: Metadata = {
  title: `${MINTY.name}: a árvore de Natal de chocolate da Chef Dolly · Ubatuba · The Tropical Bakery`,
  description: `Uma árvore de Natal que se come: casquinha de chocolate 70% e sorvete vegetal de caju com menta por dentro. ${MINTY.size}, R$ ${MINTY.priceBRL}. Encomendas até ${MINTY.orderByText}, retirada em Itamambuca ou entrega em Ubatuba.`,
  alternates: { canonical: '/natal' },
  openGraph: {
    title: `${MINTY.name} · a árvore de Natal que se come`,
    description: `Chocolate 70% por fora, sorvete de caju com menta por dentro. R$ ${MINTY.priceBRL}. Encomendas até ${MINTY.orderByText}.`,
    url: '/natal',
    locale: 'pt_BR',
    images: [{ url: MINTY.photos.inside, alt: 'Minty Noël aberta, com o recheio de menta' }],
  },
};

export default function Page() {
  return <NatalFlow />;
}
