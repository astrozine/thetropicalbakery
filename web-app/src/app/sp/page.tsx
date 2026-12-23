import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SpFlow from '@/components/sp/SpFlow';
import { SP_WORKSHOP as W, SP_WORKSHOP_ON } from '@/lib/spWorkshop';

export const metadata: Metadata = {
  title: `Oficina pós-Natal de doces veganos com a Chef Dolly · São Paulo, 26/12 · The Tropical Bakery`,
  description: `Sábado, 26 de dezembro, das 14h às 17h, na Vila Mariana: aprenda com a Chef Dolly a fazer um cheesecake de maracujá e tartelettes de mousse de chocolate, 100% vegetais, sem trigo e quase sem açúcar refinado. R$ ${W.priceBRL} por pessoa, só ${W.maxPeople} vagas.`,
  alternates: { canonical: '/sp' },
  openGraph: {
    title: 'Oficina pós-Natal de doces veganos · São Paulo, 26/12',
    description: `Você é maracujá ou chocolate? Faça os dois com a Chef Dolly. Sáb 26/12, 14h-17h, Vila Mariana. R$ ${W.priceBRL}.`,
    url: '/sp',
    locale: 'pt_BR',
    images: [{ url: W.heroImage, alt: 'Cheesecake de maracujá e tartelettes de chocolate' }],
  },
};

export default function Page() {
  if (!SP_WORKSHOP_ON) redirect('/cursos');
  return <SpFlow />;
}
