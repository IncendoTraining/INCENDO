import { useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Clock, FileText, HelpCircle, Lightbulb, Target, Trophy, ChevronRight, Lock, GraduationCap, Apple, HeartPulse } from 'lucide-react';
import { useEntitlements, useProduct, usePlanActivations } from '@/lib/hooks';
import { usePlanProgress } from '@/lib/planProgress';
import { canAccessPlan } from '@/lib/plans';
import { useAuth } from '@/lib/auth';
import { Card, Spinner, EmptyState } from '@/components/ui';
import { SPORT_META } from '@/components/sports';
import { DAY_NAMES_FULL, formatDuration, classNames } from '@/lib/format';

export function WeekPage() {
  const { week } = useParams<{ week: string }>();
  const [searchParams] = useSearchParams();
  const weekNum = parseInt(week ?? '1', 10);
  const { activations, loading: actLoading } = usePlanActivations();
  const productId = searchParams.get('product') ?? activations.find((a) => !a.is_completed)?.product_id ?? null;
  const { product, loading: prodLoading } = useProduct(productId);
  const { entitlements, loading: entLoading } = useEntitlements();
  const { user } = useAuth();
  const unlocked = !!product && canAccessPlan(product, entitlements, !!user);
  const progress = usePlanProgress(unlocked ? product : null);
  const [pending, setPending] = useState<Record<string, true>>({});
  const [toggleError, setToggleError] = useState('');

  if (actLoading || prodLoading || entLoading || (unlocked && progress.loading)) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }

  if (!product || !unlocked) {
    return (
      <div className="surface-page">
        <EmptyState
          title="No active programme"
          description="Start a programme from the plan library to see your weekly sessions here."
          icon={<Lock className="h-7 w-7" />}
          action={<Link to="/plans" className="btn-primary">Plan Library</Link>}
        />
      </div>
    );
  }

  const { weekList, activation, isDone, allDone, completions } = progress;
  const current = weekList.find((w) => w.week === weekNum);
  const weekPath = (w: number) => `/training/week/${w}?product=${product.id}`;
  const sessions = current?.sessions ?? [];
  const meta = current?.meta;
  const weekPct = current && current.total ? Math.round((current.done / current.total) * 100) : 0;

  const handleToggle = async (sessionId: string) => {
    if (sessionId in pending) return;
    if (!activation) {
      const r = await progress.activate(product.id);
      if (!r.ok) { setToggleError(r.error ?? 'Start the programme first.'); return; }
    }
    setPending((m) => ({ ...m, [sessionId]: true }));
    setToggleError('');
    const ok = await completions.toggle(sessionId);
    if (!ok) setToggleError('We could not save that. Check your connection and try again.');
    setPending((m) => { const n = { ...m }; delete n[sessionId]; return n; });
  };

  return (
    <div className="surface-page space-y-6">
      <Link to={`/plans/${product.id}`} className="inline-flex items-center gap-1.5 text-sm text-ink-700 hover:text-ink-950 transition-colors">
        <ArrowLeft className="h-4 w-4" /> {product.name}
      </Link>

      {/* Week switcher */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="tablist" aria-label="Weeks">
        {weekList.map((w) => {
          const done = w.total > 0 && w.done === w.total;
          const selected = w.week === weekNum;
          return (
            <Link
              key={w.week}
              to={weekPath(w.week)}
              role="tab"
              aria-selected={selected}
              className={classNames(
                'shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold transition-all flex items-center gap-2',
                selected ? 'bg-ink-950 border-ink-950 text-white shadow-md' : 'bg-white border-ink-200 text-ink-900 hover:border-ink-300',
              )}
            >
              {done && <CheckCircle2 className={classNames('h-4 w-4', selected ? 'text-success-400' : 'text-success-600')} />}
              Week {w.week}
            </Link>
          );
        })}
      </div>

      {!current ? (
        <EmptyState title="Week not found" description="This programme doesn't have that week." action={<Link to={weekPath(1)} className="btn-primary">Go to Week 1</Link>} />
      ) : (
        <>
          <div className="animate-fade-in">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-incendo-600">Week {weekNum} of {weekList.length}</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-ink-950">{meta?.title ?? `Week ${weekNum}`}</h1>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {meta?.objectives && (
              <Card className="p-5 sm:col-span-2 border-l-4 border-l-incendo-500">
                <p className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-incendo-600"><Target className="h-4 w-4" /> This week's purpose</p>
                <p className="mt-2 text-sm text-ink-900 leading-relaxed">{meta.objectives}</p>
              </Card>
            )}
            <Card className={classNames('p-5', !meta?.objectives && 'sm:col-span-3')}>
              <p className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-ink-700"><Clock className="h-4 w-4" /> Approx. weekly time</p>
              <p className="mt-2 text-sm font-semibold text-ink-950 leading-snug">{meta?.time_estimate ?? formatDuration(current.minutes)}</p>
            </Card>
          </div>

          <Card className="p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-900 font-medium">{current.done} of {current.total} sessions complete</span>
              <span className="font-semibold text-ink-950 tabular-nums">{weekPct}%</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-ink-100 overflow-hidden">
              <div className={classNames('h-full rounded-full transition-all duration-700', weekPct === 100 ? 'bg-success-500' : 'bg-incendo-500')} style={{ width: `${weekPct}%` }} />
            </div>
            {!activation && <p className="mt-3 text-xs text-ink-700">Ticking off a session starts this programme for you.</p>}
            {toggleError && <p className="mt-3 text-sm text-error-600">{toggleError}</p>}
          </Card>

          {meta?.block_notes && (
            <Card className="p-5 bg-warning-500/5 border-warning-500/30">
              <p className="text-sm text-ink-900 leading-relaxed whitespace-pre-line">{meta.block_notes}</p>
            </Card>
          )}

          <div className="space-y-3">
            {sessions.map((s) => {
              const sport = SPORT_META[s.sport];
              const done = isDone(s.id);
              const busy = s.id in pending;
              return (
                <div
                  key={s.id}
                  className={classNames(
                    'card p-4 sm:p-5 flex items-start gap-4 transition-all duration-300',
                    done ? 'bg-success-500/5 border-success-500/30' : 'hover:shadow-md',
                  )}
                >
                  <div className={classNames('h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors', done ? 'bg-success-500/15' : sport.bg)}>
                    {done ? <CheckCircle2 className="h-6 w-6 text-success-600" /> : <sport.icon className={classNames('h-6 w-6', sport.color)} />}
                  </div>
                  <Link to={`/training/session/${s.id}`} className="group min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-700">{DAY_NAMES_FULL[s.day_of_week]}</p>
                    <p className={classNames('mt-0.5 font-semibold flex items-center gap-1', done ? 'text-ink-700' : 'text-ink-950')}>
                      <span className={classNames(done && 'line-through decoration-success-500/60')}>{s.title}</span>
                      <ChevronRight className="h-4 w-4 text-ink-500 transition-transform group-hover:translate-x-0.5" />
                    </p>
                    <p className="text-xs text-ink-700 mt-0.5">
                      {sport.label}{s.duration_min ? ` · ${formatDuration(s.duration_min)}` : ''}{done ? ' · Completed' : ''}
                    </p>
                    {s.coach_notes && !done && (
                      <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-800 leading-relaxed">
                        <Lightbulb className="h-3.5 w-3.5 text-incendo-500 shrink-0 mt-0.5" /> {s.coach_notes}
                      </p>
                    )}
                  </Link>
                  <button
                    onClick={() => handleToggle(s.id)}
                    disabled={busy}
                    aria-label={done ? 'Mark as not complete' : 'Mark as complete'}
                    aria-pressed={done}
                    className={classNames(
                      'shrink-0 rounded-full p-1 transition-transform active:scale-90',
                      done && 'animate-[bounce_0.4s_ease-out_1]',
                    )}
                  >
                    {done ? <CheckCircle2 className="h-7 w-7 text-success-600" /> : <Circle className="h-7 w-7 text-ink-400 hover:text-incendo-500 transition-colors" />}
                  </button>
                </div>
              );
            })}
          </div>

          {allDone && (
            <Link to={`/plans/${product.id}/complete`} className="block animate-fade-in">
              <Card className="p-5 flex items-center gap-4 bg-ink-950 text-white border-ink-950">
                <Trophy className="h-7 w-7 text-incendo-400 shrink-0" />
                <div className="flex-1">
                  <p className="font-semibold">Every session complete</p>
                  <p className="text-sm text-white/80">See your end-of-programme summary and next steps.</p>
                </div>
                <ChevronRight className="h-5 w-5" />
              </Card>
            </Link>
          )}

          {meta && (meta.coaching_lesson || meta.nutrition_advice || meta.recovery_advice) && (
            <div className="space-y-3">
              {meta.coaching_lesson && (
                <Card className="p-5 border-l-4 border-l-incendo-500">
                  <p className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-incendo-600">
                    <GraduationCap className="h-4 w-4" /> Coaching lesson
                  </p>
                  <p className="mt-2 text-sm text-ink-900 leading-relaxed">{meta.coaching_lesson}</p>
                </Card>
              )}
              {meta.nutrition_advice && (
                <Card className="p-5 border-l-4 border-l-success-500">
                  <p className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-success-700">
                    <Apple className="h-4 w-4" /> Nutrition this week
                  </p>
                  <p className="mt-2 text-sm text-ink-900 leading-relaxed">{meta.nutrition_advice}</p>
                </Card>
              )}
              {meta.recovery_advice && (
                <Card className="p-5 border-l-4 border-l-warning-500">
                  <p className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-warning-600">
                    <HeartPulse className="h-4 w-4" /> Recovery this week
                  </p>
                  <p className="mt-2 text-sm text-ink-900 leading-relaxed">{meta.recovery_advice}</p>
                </Card>
              )}
            </div>
          )}

          {meta?.check_in_questions && meta.check_in_questions.length > 0 && (
            <Card className="p-5">
              <p className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-ink-900"><HelpCircle className="h-4 w-4" /> Weekly reflection</p>
              <ol className="mt-3 space-y-2.5">
                {meta.check_in_questions.map((q, i) => (
                  <li key={q} className="flex items-start gap-2.5 text-sm text-ink-800">
                    <span className="text-incendo-600 font-semibold shrink-0">{i + 1}.</span>
                    <span className="leading-relaxed">{q}</span>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          {product.pdf_storage_path && (
            <Link to={`/training/pdf/${product.id}`} className="btn-secondary w-full sm:w-auto">
              <FileText className="h-4 w-4" /> Open training guide
            </Link>
          )}
        </>
      )}
    </div>
  );
}
