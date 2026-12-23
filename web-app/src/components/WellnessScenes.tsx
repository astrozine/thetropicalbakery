import React from 'react';
import GardenPlan from '@/components/garden/GardenPlan';

// "Como fica no seu espaço": the studio photos, below the partnership options, so a studio owner can picture it.
// One wide photo on top and two portraits under it, in the garden plan's order.
const SCENES = [
  { src: '/assets/wellness_street_table.jpg', alt: 'Duas alunas rindo numa mesinha na frente de um estúdio de yoga e pilates, com uma caixa kraft de doces aberta', w: 1200 as const },
  { src: '/assets/wellness_studio_reception.jpg', alt: 'Duas amigas com bolsas de tapete provando doces na recepção de um estúdio de pilates', pos: '50% 30%' },
  { src: '/assets/wellness_studio_box.jpg', alt: 'Duas amigas provando doces da caixa kraft na porta de um estúdio de pilates e yoga', pos: '50% 30%' },
];

export default function WellnessScenes() {
  return (
    <section className="pt-sec" style={{ paddingTop: 0 }}>
      <div className="pt-wrap pt-split" style={{ alignItems: 'center' }}>
        <div>
          <h2 className="gd-h2">Como fica no seu espaço</h2>
          <p className="gd-lead">
            A aula termina, a caixa abre na recepção e todo mundo fica mais um pouco. É esse momento que a gente leva para o seu estúdio.
          </p>
        </div>
        <GardenPlan plan="coastPhone" photos={SCENES} />
      </div>
    </section>
  );
}
