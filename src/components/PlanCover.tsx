import { Waves, Bike, Footprints, Dumbbell, Moon, type LucideIcon } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Logo } from '@/components/Logo';
import { classNames } from '@/lib/format';

const DISCIPLINES: Record<string, { icon: LucideIcon; label: string }> = {
  Swim: { icon: Waves, label: 'Swim' },
  Bike: { icon: Bike, label: 'Bike' },
  Run: { icon: Footprints, label: 'Run' },
  Strength: { icon: Dumbbell, label: 'Strength' },
  Recovery: { icon: Moon, label: 'Recover' },
};

export function PlanCover({ product, className, size = 'md' }: { product: Product; className?: string; size?: 'md' | 'lg' }) {
  if (product.cover_image_url) {
    return <img src={product.cover_image_url} alt="" className={classNames('w-full object-cover', className)} />;
  }
  const big = size === 'lg';
  const bannerTitle = product.guidance?.banner_title;
  const disciplines = product.disciplines.filter((d) => DISCIPLINES[d]);
  return (
    <div className={classNames('relative overflow-hidden bg-ink-950 text-white', className)} aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_100%_0%,rgba(255,87,87,0.45),transparent_55%)]" />
      <div className="absolute -right-10 -bottom-16 h-56 w-56 rounded-full border-[18px] border-incendo-500/25" />
      <div className="absolute right-16 -bottom-24 h-56 w-56 rounded-full border-[10px] border-white/5" />
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-incendo-500 via-incendo-400 to-transparent" />
      <div className={classNames('relative h-full flex flex-col justify-between', big ? 'p-6 sm:p-8' : 'p-5')}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center rounded-lg bg-white px-2 py-1">
            <Logo className={big ? 'h-6 w-auto' : 'h-5 w-auto'} />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">{product.duration_weeks} weeks</span>
        </div>
        <div>
          {!bannerTitle && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-incendo-300">{product.category ?? 'Training plan'}</p>
          )}
          <p className={classNames('font-display font-extrabold leading-[1.05] mt-1 text-balance', bannerTitle && 'uppercase', big ? 'text-3xl sm:text-4xl' : 'text-2xl')}>
            {bannerTitle ?? product.name.split('–')[0].trim()}
          </p>
          {disciplines.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              {disciplines.map((d) => {
                const Icon = DISCIPLINES[d].icon;
                return (
                  <span key={d} title={DISCIPLINES[d].label} className="h-8 w-8 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
                    <Icon className="h-4 w-4 text-white" />
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
