import { Link } from 'react-router-dom';
import { PlayCircle, FileText, Dumbbell, CheckCircle2, Trophy, BookOpen } from 'lucide-react';
import { usePlanActivations, useSessionPlanIds } from '@/lib/hooks';
import { Card, Spinner, EmptyState, PageHeader, Badge } from '@/components/ui';
import { PlanCover } from '@/components/PlanCover';
import type { Product } from '@/lib/types';

export function MyTrainingPage() {
  const { activations, loading } = usePlanActivations();
  const sessionPlanIds = useSessionPlanIds(activations.map((a) => a.product_id));

  if (loading || !sessionPlanIds) return <div className="surface-page"><Spinner className="h-32" /></div>;

  const activePlans = activations.filter((a) => !a.is_completed && a.product);
  const completedPlans = activations.filter((a) => a.is_completed && a.product);

  return (
    <div className="surface-page space-y-8">
      <PageHeader
        eyebrow="Your plans"
        title="My Training"
        subtitle="The plans you've started, with your current week and progress."
      />

      {activations.length === 0 ? (
        <EmptyState
          title="No plan started yet"
          description="Choose a plan from Training Plans to start Week 1."
          icon={<Dumbbell className="h-7 w-7" />}
          action={<Link to="/plans" className="btn-primary">Explore Training Plans</Link>}
        />
      ) : (
        <>
          {activePlans.length > 0 && (
            <section>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activePlans.map((a) => {
                  const p = a.product!;
                  if (!sessionPlanIds.has(p.id) && p.pdf_storage_path) return <GuidePlanCard key={a.id} product={p} />;
                  const pct = Math.round(((a.current_week - 1) / Math.max(1, p.duration_weeks)) * 100);
                  return (
                    <Card key={a.id} className="overflow-hidden flex flex-col">
                      <PlanCover product={p} className="h-32" />
                      <div className="p-5 flex flex-col flex-1">
                        <div className="flex items-center justify-between">
                          <Badge variant="flame">Active</Badge>
                          <span className="text-xs text-ink-600">Week {a.current_week} of {p.duration_weeks}</span>
                        </div>
                        <h3 className="mt-3 font-semibold">{p.name}</h3>
                        <div className="mt-3 h-1.5 rounded-full bg-ink-100 overflow-hidden">
                          <div className="h-full bg-incendo-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="mt-4 flex gap-2">
                          <Link to={`/training/week/${a.current_week}?product=${p.id}`} className="btn-primary flex-1 text-sm">
                            Continue <PlayCircle className="h-4 w-4" />
                          </Link>
                          <Link to={`/plans/${p.id}`} className="btn-secondary shrink-0 text-sm">Overview</Link>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          )}

          {completedPlans.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold text-ink-950">Completed</h2>
              <div className="space-y-2">
                {completedPlans.map((a) => (
                  <Card key={a.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2 className="h-5 w-5 text-success-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{a.product!.name}</p>
                        <p className="text-xs text-ink-600">{a.product!.duration_weeks} weeks · completed</p>
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Link to={`/plans/${a.product!.id}/complete`} className="btn-ghost text-xs"><Trophy className="h-3.5 w-3.5" /> Summary</Link>
                      {a.product!.pdf_storage_path && (
                        <Link to={`/training/pdf/${a.product!.id}`} className="btn-ghost text-xs"><FileText className="h-3.5 w-3.5" /> Guide</Link>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function GuidePlanCard({ product: p }: { product: Product }) {
  return (
    <Card className="overflow-hidden flex flex-col">
      <PlanCover product={p} className="h-32" />
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between">
          <Badge variant="success">Activated</Badge>
          <span className="text-xs text-ink-600">{p.duration_weeks}-week plan</span>
        </div>
        <h3 className="mt-3 font-semibold">{p.name}</h3>
        {p.subtitle && <p className="mt-1 text-xs text-ink-700">{p.subtitle}</p>}
        <p className="mt-3 text-xs text-ink-800 leading-relaxed flex-1">
          Start at Week 01. Every session in the plan comes with full instructions and a coach's cue.
        </p>
        <div className="mt-4 flex gap-2">
          <Link to={`/training/pdf/${p.id}`} className="btn-primary flex-1 text-sm">
            Open full plan <BookOpen className="h-4 w-4" />
          </Link>
          <Link to={`/plans/${p.id}`} className="btn-secondary shrink-0 text-sm">Overview</Link>
        </div>
      </div>
    </Card>
  );
}
