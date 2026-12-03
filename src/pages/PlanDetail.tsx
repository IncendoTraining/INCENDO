import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckCircle2, ChevronRight, Clock, FileText,
  Flag, Gauge, KeyRound, LogOut, PlayCircle, Sparkles, Trophy,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useProduct, useEntitlements, useRedeemPlan } from '@/lib/hooks';
import { usePlanProgress } from '@/lib/planProgress';
import { canAccessPlan, isExpired, isFreePlan, priceLabel } from '@/lib/plans';
import { usePaymentReturn } from '@/lib/payments';
import { Card, Spinner, EmptyState, ErrorBanner } from '@/components/ui';
import { PlanCover } from '@/components/PlanCover';
import { PdfGuideViewer } from '@/components/PdfGuideViewer';
import { PlanGuidanceSections, PlanDisclaimer } from '@/components/PlanGuidance';
import { ExitPlanModal } from '@/components/ExitPlanModal';
import { PurchasePanel, PlanHighlights, PlanPreviewGallery, PaymentStatusBanner } from '@/components/PlanSales';
import { formatDuration, classNames } from '@/lib/format';

type Tab = 'weeks' | 'guide' | 'guidance';

export function PlanDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { product, loading } = useProduct(productId ?? null);
  const { entitlements, loading: entLoading, reload: reloadEntitlements } = useEntitlements();
  const unlocked = !!product && canAccessPlan(product, entitlements, !!user);
  const progress = usePlanProgress(unlocked ? product : null);
  const { redeem } = useRedeemPlan();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab');
  const handlePaid = async () => {
    await reloadEntitlements();
    // Buying a plan should land it straight in My Training, same as clicking "Start
    // programme" would — no extra step for the athlete. activate() is a no-op if the
    // plan is already activated, so this is safe to call every time payment confirms.
    if (product) await progress.activate(product.id);
  };
  const { state: paymentState, dismiss: dismissPayment } = usePaymentReturn(params.get('payment'), params.get('order'), handlePaid);
  // Yoco's redirect lands back on this same URL, and the browser can restore whatever
  // scroll position the user was at before checkout — easy to miss the payment banner
  // and newly-unlocked content below it. Jump to the top as soon as we're confirming
  // the payment, so the banner and the rest of the page are visible immediately.
  useEffect(() => {
    if (paymentState === 'confirming' || paymentState === 'paid') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [paymentState]);
  // Plans delivered only as a PDF have no in-app sessions, so the full plan replaces the weeks list.
  const guideOnly = unlocked && progress.totalSessions === 0 && !!product?.pdf_storage_path;
  const defaultTab: Tab = guideOnly ? 'guide' : 'weeks';
  const tab: Tab =
    (tabParam === 'guide' && unlocked) || tabParam === 'guidance' || (tabParam === 'weeks' && !guideOnly)
      ? tabParam
      : defaultTab;
  const setTab = (t: Tab) => setParams(t === defaultTab ? {} : { tab: t }, { replace: true });
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [confirmExit, setConfirmExit] = useState(false);

  if (loading || (entLoading && paymentState !== 'paid') || (unlocked && progress.loading)) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }

  if (!product) {
    return (
      <div className="surface-page">
        <EmptyState
          title="Programme not available"
          description="This programme is no longer in the plan library."
          action={<Link to="/plans" className="btn-primary">Back to Plan Library</Link>}
        />
      </div>
    );
  }

  const { activation, weekList, percent, doneSessions, totalSessions, currentWeek, lastWeek, allDone } = progress;
  const completed = !!activation?.is_completed || allDone;
  const weekPath = (w: number) => `/training/week/${w}?product=${product.id}`;
  const entitlement = entitlements.find((e) => e.product_id === product.id);
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
  const expiredOn = !unlocked && entitlement?.expires_at && isExpired(entitlement) ? fmtDate(entitlement.expires_at) : null;
  const accessUntil = unlocked && !isFreePlan(product) && entitlement?.expires_at ? fmtDate(entitlement.expires_at) : null;
  const guidance = product.guidance ?? {};
  const hasGuidance = !!(guidance.effort_guide?.length || guidance.safety?.length || guidance.nutrition?.length);
  const tabs = ([
    ['weeks', 'Weeks'],
    ['guidance', 'Guidance'],
    ['guide', guideOnly ? 'Full Plan' : 'Training Guide'],
  ] as [Tab, string][]).filter(
    ([id]) => (id !== 'weeks' || !guideOnly) && (id !== 'guidance' || hasGuidance) && (id !== 'guide' || unlocked)
  );

  const goSignUp = () => navigate('/signup', { state: { from: location.pathname } });

  const start = async () => {
    if (!user) { goSignUp(); return; }
    setBusy(true);
    setError('');
    const r = await progress.activate(product.id);
    setBusy(false);
    if (!r.ok) { setError(r.error ?? 'We could not start this programme. Please try again.'); return; }
    navigate(weekPath(1));
  };

  const finish = async () => {
    if (!activation) return;
    setBusy(true);
    const ok = await progress.update(activation.id, { is_completed: true });
    setBusy(false);
    if (ok) navigate(`/plans/${product.id}/complete`);
    else setError('We could not save that. Please try again.');
  };

  const handleRedeem = async () => {
    setError('');
    if (!user) { goSignUp(); return; }
    if (!code.trim()) { setError('Enter your access code.'); return; }
    setBusy(true);
    const r = await redeem(code, product.id);
    setBusy(false);
    if (!r.ok) {
      setError(r.error ?? 'Redemption failed. Please try again.');
      return;
    }
    // The access-code box sits near the bottom of the locked view, so a full reload here
    // would otherwise come back exactly where the browser left off — stuck mid-page instead
    // of showing the newly-unlocked plan from the top.
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    window.location.reload();
  };

  return (
    <div className="surface-page space-y-6">
      <Link to="/plans" className="inline-flex items-center gap-1.5 text-sm text-ink-700 hover:text-ink-950 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Plan Library
      </Link>

      <PaymentStatusBanner
        state={paymentState}
        onDismiss={() => { dismissPayment(); setParams({}, { replace: true }); }}
      />

      {/* Hero */}
      <Card className="overflow-hidden animate-fade-in">
        <div className="grid lg:grid-cols-5">
          <PlanCover product={product} size="lg" className="lg:col-span-2 min-h-[220px] lg:min-h-full" />
          <div className="lg:col-span-3 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className={classNames('rounded-full px-3 py-1 text-xs font-bold tracking-wider', isFreePlan(product) ? 'bg-incendo-500 text-white' : 'bg-ink-950 text-white')}>
                {priceLabel(product).toUpperCase()}
              </span>
              {completed && <span className="chip bg-success-500/15 text-success-600 border border-success-500/30"><CheckCircle2 className="h-3.5 w-3.5" /> Completed</span>}
              {activation && !completed && (
                <span className="chip bg-incendo-500/10 text-incendo-600 border border-incendo-500/30">{guideOnly ? 'Activated' : `Active · Week ${currentWeek}`}</span>
              )}
              {accessUntil && (
                <span className="chip bg-ink-50 text-ink-800 border border-ink-200"><Clock className="h-3.5 w-3.5" /> Access until {accessUntil}</span>
              )}
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-ink-950 leading-tight text-balance">{product.name}</h1>
            {product.subtitle && <p className="mt-2 text-base sm:text-lg font-semibold text-incendo-600">{product.subtitle}</p>}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-700">
              {product.level && <span className="flex items-center gap-1.5"><Gauge className="h-4 w-4" /> {product.level}</span>}
              <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {product.duration_weeks} weeks</span>
              {product.disciplines.length > 0 && <span className="font-medium text-ink-900">{product.disciplines.join(' • ')}</span>}
            </div>
            {product.description && <p className="mt-4 text-sm sm:text-base text-ink-800 leading-relaxed">{product.description}</p>}
            {product.intro && <p className="mt-2 text-sm text-ink-700 leading-relaxed">{product.intro}</p>}

            {unlocked && activation && !guideOnly && (
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-ink-700">
                  <span>{doneSessions} of {totalSessions} sessions complete</span>
                  <span className="font-semibold text-ink-950">{percent}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-ink-100 overflow-hidden">
                  <div className="h-full rounded-full bg-incendo-500 transition-all duration-700" style={{ width: `${percent}%` }} />
                </div>
              </div>
            )}

            {!unlocked && !user && isFreePlan(product) && (
              <div className="mt-6">
                <button onClick={goSignUp} className="btn-primary">
                  Create Free Account to Start <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {unlocked && (
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                {guideOnly ? (
                  <Link to={`/training/pdf/${product.id}`} className="btn-primary"><BookOpen className="h-4 w-4" /> Open full training plan</Link>
                ) : !activation ? (
                  <button onClick={start} disabled={busy} className="btn-primary">
                    {busy ? 'Starting…' : <>Start programme <ArrowRight className="h-4 w-4" /></>}
                  </button>
                ) : completed ? (
                  <Link to={`/plans/${product.id}/complete`} className="btn-primary"><Trophy className="h-4 w-4" /> View your achievement</Link>
                ) : (
                  <Link to={weekPath(currentWeek)} className="btn-primary">Continue Week {currentWeek} <PlayCircle className="h-4 w-4" /></Link>
                )}
                {activation && (
                  <button onClick={() => setConfirmExit(true)} className="btn-ghost text-ink-700 hover:text-error-600">
                    <LogOut className="h-4 w-4" /> Exit plan
                  </button>
                )}
              </div>
            )}
            {error && <div className="mt-4"><ErrorBanner message={error} /></div>}
          </div>
        </div>
      </Card>

      {!unlocked ? (
        <>
        {expiredOn && (
          <Card className="p-5 sm:p-6 flex items-start gap-4 border-warning-400/60 bg-warning-400/5">
            <span className="h-10 w-10 rounded-xl bg-warning-400/15 text-warning-600 flex items-center justify-center shrink-0">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold text-ink-950">Your access to this plan ended on {expiredOn}</p>
              <p className="mt-1 text-sm text-ink-800">
                Each plan is available for its full length plus 3 extra weeks. To train with it again, buy the plan for a new training period.
              </p>
            </div>
          </Card>
        )}
        {!isFreePlan(product) && <PurchasePanel product={product} onOwned={reloadEntitlements} onSignUpRequired={user ? undefined : goSignUp} />}
        <PlanHighlights product={product} />
        <PlanPreviewGallery images={product.preview_images} />
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2 text-incendo-600 mb-3">
            <KeyRound className="h-5 w-5" />
            <span className="text-xs uppercase tracking-wider font-semibold">Unlock this programme</span>
          </div>
          <h2 className="text-xl font-bold text-ink-950">Have an access code?</h2>
          <p className="mt-1 text-sm text-ink-700">If you received an access code for {product.name}, for example as a gift, enter it here.</p>
          <form className="mt-4 flex flex-col sm:flex-row gap-3" onSubmit={(e) => { e.preventDefault(); handleRedeem(); }}>
            <input className="input font-mono tracking-wider uppercase flex-1" value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX" autoCapitalize="characters" autoComplete="off" maxLength={64} />
            <button type="submit" className="btn-primary shrink-0" disabled={busy}>{busy ? 'Unlocking…' : 'Unlock programme'}</button>
          </form>
        </Card>
        </>
      ) : (
        <>
          {tabs.length > 1 && (
          <div className="flex gap-1 rounded-xl bg-ink-100 p-1 w-full sm:w-fit overflow-x-auto" role="tablist">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={classNames(
                  'flex-1 sm:flex-none whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-all',
                  tab === id ? 'bg-white text-ink-950 shadow-sm' : 'text-ink-700 hover:text-ink-950',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          )}

          {tab === 'weeks' && (
            <div className="space-y-3 animate-fade-in">
              {unlocked && product.pdf_storage_path && !!guidance.pdf_extras?.length && (
                <Card className="p-5 border-incendo-500/30 bg-gradient-to-br from-incendo-50 to-white">
                  <div className="flex items-start gap-4">
                    <div className="h-11 w-11 rounded-2xl bg-incendo-500 text-white flex items-center justify-center shrink-0">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink-950">There's more in your Training Guide</p>
                      <p className="mt-1 text-sm text-ink-800 leading-relaxed">The full PDF guide goes beyond the daily sessions. Make sure you read it for:</p>
                      <ul className="mt-3 space-y-2">
                        {guidance.pdf_extras.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-sm text-ink-900">
                            <CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <button onClick={() => setTab('guide')} className="btn-secondary mt-4">
                        <FileText className="h-4 w-4" /> Read the Training Guide <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              )}
              {weekList.map((w) => {
                const weekDone = w.total > 0 && w.done === w.total;
                const isCurrent = !!activation && !completed && w.week === currentWeek;
                return (
                  <Link key={w.week} to={weekPath(w.week)} className="group block">
                    <Card className={classNames('p-5 flex items-center gap-4 transition-all group-hover:border-ink-300 group-hover:shadow-md', isCurrent && 'border-incendo-500/40 ring-1 ring-incendo-500/20', weekDone && 'bg-success-500/5 border-success-500/25')}>
                      <div className={classNames('h-12 w-12 rounded-2xl flex flex-col items-center justify-center shrink-0', weekDone ? 'bg-success-500/15 text-success-600' : isCurrent ? 'bg-incendo-500 text-white' : 'bg-ink-100 text-ink-900')}>
                        {weekDone ? <CheckCircle2 className="h-6 w-6" /> : <><span className="text-[9px] font-semibold uppercase leading-none">Week</span><span className="text-lg font-extrabold leading-none">{w.week}</span></>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-ink-950 truncate">{w.meta?.title ?? `Week ${w.week}`}</p>
                          {isCurrent && <span className="text-[10px] font-bold uppercase tracking-wider text-incendo-600">Current</span>}
                        </div>
                        {w.meta?.objectives && <p className="mt-0.5 text-sm text-ink-700 line-clamp-1">{w.meta.objectives}</p>}
                        <div className="mt-2 flex items-center gap-3">
                          <div className="h-1.5 flex-1 max-w-[180px] rounded-full bg-ink-100 overflow-hidden">
                            <div className={classNames('h-full rounded-full transition-all duration-700', weekDone ? 'bg-success-500' : 'bg-incendo-500')} style={{ width: `${w.total ? (w.done / w.total) * 100 : 0}%` }} />
                          </div>
                          <span className="text-xs text-ink-700 tabular-nums">{w.done}/{w.total}</span>
                          <span className="hidden sm:flex items-center gap-1 text-xs text-ink-700"><Clock className="h-3.5 w-3.5" /> {formatDuration(w.minutes)}</span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-ink-500 transition-transform group-hover:translate-x-0.5 shrink-0" />
                    </Card>
                  </Link>
                );
              })}
              {activation && !completed && currentWeek === lastWeek && (
                <Card className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 border-incendo-500/30 bg-incendo-50/60">
                  <Flag className="h-6 w-6 text-incendo-600 shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-ink-950">Final week</p>
                    <p className="text-sm text-ink-800">Tick off your remaining sessions, or finish the programme now if you're done.</p>
                  </div>
                  <button onClick={finish} disabled={busy} className="btn-primary shrink-0">Finish programme</button>
                </Card>
              )}
            </div>
          )}

          {tab === 'guide' && (
            <section className="space-y-3 animate-fade-in" aria-labelledby="training-guide">
              <div>
                <h2 id="training-guide" className="text-xs font-bold uppercase tracking-[0.2em] text-incendo-600">{guideOnly ? 'Your Full Plan' : 'Training Guide'}</h2>
                <p className="mt-1 text-sm text-ink-800">
                  {guideOnly
                    ? 'Every week and every session with full instructions. Start at Week 01 and read it here any time.'
                    : 'The complete programme guide. Read it here any time.'}
                </p>
              </div>
              {!unlocked ? (
                <EmptyState
                  title="Create a free account to read this"
                  description="The full training guide is for members only. Sign up free to unlock it."
                  icon={<FileText className="h-7 w-7" />}
                  action={<button onClick={goSignUp} className="btn-primary">Create Free Account</button>}
                />
              ) : product.pdf_storage_path ? (
                <PdfGuideViewer productId={product.id} pdfPath={product.pdf_storage_path} compact />
              ) : (
                <EmptyState title="Guide coming soon" description="The training guide for this programme hasn't been added yet." icon={<FileText className="h-7 w-7" />} />
              )}
            </section>
          )}

          {tab === 'guidance' && (
            <div className="space-y-4 animate-fade-in">
              <PlanGuidanceSections guidance={guidance} />
            </div>
          )}

          <PlanDisclaimer text={guidance.disclaimer} />
        </>
      )}

      {confirmExit && (
        <ExitPlanModal
          planName={product.name}
          completed={completed}
          onClose={() => setConfirmExit(false)}
          onConfirm={async () => {
            const ok = await progress.exit();
            if (ok) setConfirmExit(false);
            return ok;
          }}
        />
      )}
    </div>
  );
}
