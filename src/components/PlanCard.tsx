import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, Gauge, PlayCircle } from 'lucide-react';
import type { Product, PlanActivation } from '@/lib/types';
import { isFreePlan, priceLabel } from '@/lib/plans';
import { Card } from '@/components/ui';
import { PlanCover } from '@/components/PlanCover';

export function PlanCard({ product, activation, unlocked, className }: {
  product: Product;
  activation: PlanActivation | undefined;
  unlocked: boolean;
  className?: string;
}) {
  const free = isFreePlan(product);
  const cta = activation
    ? activation.is_completed ? 'View programme' : 'Continue programme'
    : unlocked ? 'Start programme' : 'View programme';
  return (
    <Link to={`/plans/${product.id}`} className={`group block animate-fade-in ${className ?? ''}`}>
      <Card className="overflow-hidden h-full flex flex-col transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
        <div className="relative">
          <PlanCover product={product} className="h-48 transition-transform duration-500 group-hover:scale-[1.02]" />
          <span className={`absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-bold tracking-wider shadow-lg ${free ? 'bg-incendo-500 text-white' : 'bg-white text-ink-950'}`}>
            {priceLabel(product).toUpperCase()}
          </span>
        </div>
        <div className="p-5 flex flex-col flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-700">
            {product.level && <span className="inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5" /> {product.level}</span>}
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {product.duration_weeks} weeks</span>
          </div>
          <h2 className="mt-2 text-lg font-bold text-ink-950 leading-snug">{product.name}</h2>
          {product.disciplines.length > 0 && (
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-incendo-600">{product.disciplines.join(' • ')}</p>
          )}
          {product.description && <p className="mt-2 text-sm text-ink-800 line-clamp-3 flex-1">{product.description}</p>}
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="btn-primary text-sm flex-1 justify-center">
              {activation ? <PlayCircle className="h-4 w-4" /> : null}
              {cta}
              {!activation && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </span>
            {activation?.is_completed && <CheckCircle2 className="h-6 w-6 text-success-600 shrink-0" aria-label="Completed" />}
          </div>
        </div>
      </Card>
    </Link>
  );
}
