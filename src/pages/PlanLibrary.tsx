import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, Gauge, Library, PlayCircle } from 'lucide-react';
import { useEntitlements, usePlanActivations, useProducts } from '@/lib/hooks';
import { canAccessPlan, isFreePlan, priceLabel } from '@/lib/plans';
import { Card, Spinner, EmptyState, PageHeader } from '@/components/ui';
import { PlanCover } from '@/components/PlanCover';
import { PlanFaq } from '@/components/PlanFaq';

export function PlanLibraryPage() {
  const { products, loading } = useProducts();
  const { activations, loading: actLoading } = usePlanActivations();
  const { entitlements, loading: entLoading } = useEntitlements();

  if (loading || actLoading || entLoading) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }

  return (
    <div className="surface-page space-y-8">
      <PageHeader
        eyebrow="Plan library"
        title="Training Plans"
        subtitle="Structured plans by Henri Schoeman. Follow them week by week and track every session."
      />

      {products.length === 0 ? (
        <EmptyState
          title="New programmes are on the way"
          description="The plan library is being refreshed. Check back soon for your next INCENDO programme."
          icon={<Library className="h-7 w-7" />}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => {
            const activation = activations.find((a) => a.product_id === p.id);
            const unlocked = canAccessPlan(p, entitlements);
            const free = isFreePlan(p);
            const cta = activation
              ? activation.is_completed ? 'View programme' : 'Continue programme'
              : unlocked ? 'Start programme' : 'View programme';
            return (
              <Link key={p.id} to={`/plans/${p.id}`} className="group block animate-fade-in">
                <Card className="overflow-hidden h-full flex flex-col transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                  <div className="relative">
                    <PlanCover product={p} className="h-48 transition-transform duration-500 group-hover:scale-[1.02]" />
                    <span className={`absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-bold tracking-wider shadow-lg ${free ? 'bg-incendo-500 text-white' : 'bg-white text-ink-950'}`}>
                      {priceLabel(p).toUpperCase()}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-700">
                      {p.level && <span className="inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5" /> {p.level}</span>}
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {p.duration_weeks} weeks</span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-ink-950 leading-snug">{p.name}</h2>
                    {p.disciplines.length > 0 && (
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-incendo-600">{p.disciplines.join(' • ')}</p>
                    )}
                    {p.description && <p className="mt-2 text-sm text-ink-800 line-clamp-3 flex-1">{p.description}</p>}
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
          })}
        </div>
      )}

      <div className="pt-4">
        <PlanFaq />
      </div>
    </div>
  );
}
