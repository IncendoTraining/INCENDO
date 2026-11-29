import { Carousel } from './Carousel';
import { PlanCard } from './PlanCard';
import type { Product, PlanActivation } from '@/lib/types';

export function PlanCarousel({ products, activations, isUnlocked }: {
  products: Product[];
  activations: PlanActivation[];
  isUnlocked: (p: Product) => boolean;
}) {
  return (
    <Carousel itemCount={products.length}>
      {products.map((p) => (
        <div key={p.id} data-carousel-item className="snap-start shrink-0 w-[85%] sm:w-[340px]">
          <PlanCard
            product={p}
            activation={activations.find((a) => a.product_id === p.id)}
            unlocked={isUnlocked(p)}
            className="h-full"
          />
        </div>
      ))}
    </Carousel>
  );
}
