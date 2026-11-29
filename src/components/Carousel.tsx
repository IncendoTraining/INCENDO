import { useRef, useState, useEffect, useCallback, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Generic horizontally-scrolling, snap-aligned carousel with prev/next arrow buttons.
// Falls back to plain touch/trackpad scrolling on mobile where the arrows are hidden.
// Pass items pre-rendered as children; each item's wrapper must carry data-carousel-item
// so the arrows can measure the actual rendered card width.
export function Carousel({ children, itemCount, emptyFallback }: { children: ReactNode; itemCount: number; emptyFallback?: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    updateArrows();
    el.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      el.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
    // Re-run (and reset scroll) whenever the item count changes, e.g. a category filter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateArrows, itemCount]);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-carousel-item]');
    const amount = (card?.offsetWidth ?? 320) + 16;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  if (itemCount === 0) return <>{emptyFallback ?? null}</>;

  return (
    <div className="relative group/carousel">
      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto scrollbar-thin snap-x snap-mandatory scroll-px-1 -mx-1 px-1 pb-1"
      >
        {children}
      </div>

      {canScrollPrev && (
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Previous"
          className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white border border-ink-200 shadow-card items-center justify-center text-ink-800 hover:text-incendo-600 hover:border-incendo-300 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      {canScrollNext && (
        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Next"
          className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white border border-ink-200 shadow-card items-center justify-center text-ink-800 hover:text-incendo-600 hover:border-incendo-300 transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
