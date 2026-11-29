import { Carousel } from './Carousel';
import { TipCard } from './TipCard';
import type { EducationalContent } from '@/lib/learn';

export function TipCarousel({ tips }: { tips: Pick<EducationalContent, 'id' | 'category' | 'title' | 'description' | 'body'>[] }) {
  return (
    <Carousel itemCount={tips.length}>
      {tips.map((tip) => (
        <div key={tip.id} data-carousel-item className="snap-start shrink-0 w-[85%] sm:w-[320px]">
          <TipCard tip={tip} className="h-full" />
        </div>
      ))}
    </Carousel>
  );
}
