import { useMemo, useState } from 'react';
import { Library } from 'lucide-react';
import { useEntitlements, usePlanActivations, useProducts } from '@/lib/hooks';
import { canAccessPlan } from '@/lib/plans';
import { Spinner, EmptyState, PageHeader } from '@/components/ui';
import { PlanCarousel } from '@/components/PlanCarousel';
import { PlanFaq } from '@/components/PlanFaq';
import { classNames } from '@/lib/format';

export function PlanLibraryPage() {
  const { products, loading } = useProducts();
  const { activations, loading: actLoading } = usePlanActivations();
  const { entitlements, loading: entLoading } = useEntitlements();
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const used = Array.from(new Set(products.map((p) => p.category).filter((c): c is string => !!c)));
    return ['All', ...used.sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const filtered = useMemo(
    () => (category === 'All' ? products : products.filter((p) => p.category === category)),
    [products, category],
  );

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
        <section className="animate-fade-in">
          {categories.length > 2 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-thin -mx-1 px-1 mb-4">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={classNames(
                    'chip border whitespace-nowrap transition-colors',
                    category === c
                      ? 'bg-incendo-500 text-white border-incendo-500'
                      : 'border-ink-200 text-ink-800 hover:bg-ink-50 hover:border-ink-300'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          {filtered.length > 0 ? (
            <PlanCarousel
              products={filtered}
              activations={activations}
              isUnlocked={(p) => canAccessPlan(p, entitlements)}
            />
          ) : (
            <p className="text-sm text-ink-700">No plans in this category yet.</p>
          )}
        </section>
      )}

      <div className="pt-4">
        <PlanFaq />
      </div>
    </div>
  );
}
