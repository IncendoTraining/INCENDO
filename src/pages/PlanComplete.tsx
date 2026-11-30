import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, LogOut, Trophy } from 'lucide-react';
import { useEntitlements, useProduct } from '@/lib/hooks';
import { usePlanProgress } from '@/lib/planProgress';
import { canAccessPlan } from '@/lib/plans';
import { useAuth } from '@/lib/auth';
import { Card, Spinner } from '@/components/ui';
import { PlanDisclaimer } from '@/components/PlanGuidance';
import { ExitPlanModal } from '@/components/ExitPlanModal';

export function PlanCompletePage() {
  const { productId } = useParams<{ productId: string }>();
  const { product, loading } = useProduct(productId ?? null);
  const { entitlements, loading: entLoading } = useEntitlements();
  const { user } = useAuth();
  const unlocked = !!product && canAccessPlan(product, entitlements, !!user);
  const progress = usePlanProgress(unlocked ? product : null);
  const navigate = useNavigate();
  const [confirmExit, setConfirmExit] = useState(false);
  const [leaving, setLeaving] = useState(false);

  if (loading || entLoading || (unlocked && progress.loading)) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }
  if (!product || !unlocked) return <Navigate to="/plans" replace />;
  const finished = !!progress.activation?.is_completed || progress.allDone;
  if (!finished) {
    return leaving
      ? <div className="surface-page"><Spinner className="h-32" /></div>
      : <Navigate to={`/plans/${product.id}`} replace />;
  }

  const c = product.guidance?.completion ?? {};

  return (
    <div className="surface-page space-y-6 max-w-3xl">
      <Link to={`/plans/${product.id}`} className="inline-flex items-center gap-1.5 text-sm text-ink-700 hover:text-ink-950 transition-colors">
        <ArrowLeft className="h-4 w-4" /> {product.name}
      </Link>

      <div className="relative overflow-hidden rounded-3xl bg-ink-950 text-white p-8 sm:p-12 animate-fade-in">
        <div className="absolute inset-0 bg-[radial-gradient(100%_80%_at_100%_0%,rgba(255,87,87,0.45),transparent_60%)]" />
        <div className="absolute -right-16 -bottom-20 h-64 w-64 rounded-full border-[20px] border-incendo-500/20" />
        <div className="relative">
          <div className="h-16 w-16 rounded-2xl bg-incendo-500 flex items-center justify-center shadow-lg shadow-incendo-500/30 animate-[pulse_2.5s_ease-in-out_infinite]">
            <Trophy className="h-8 w-8 text-white" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-incendo-300">Programme complete</p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold uppercase leading-[1.05] text-balance">
            {c.headline ?? 'Programme complete.'}
          </h1>
          <p className="mt-3 text-sm text-white/80">
            {progress.doneSessions} of {progress.totalSessions} sessions completed
          </p>
          {c.message && <p className="mt-5 text-base text-white/90 leading-relaxed max-w-2xl">{c.message}</p>}
        </div>
      </div>

      {c.next_step && (
        <Card className="p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink-950">Your next step</h2>
          <p className="mt-2 text-sm sm:text-base text-ink-800 leading-relaxed">{c.next_step}</p>
        </Card>
      )}

      {c.longer_includes && c.longer_includes.length > 0 && (
        <Card className="p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink-950">What a longer triathlon programme should include</h2>
          <ul className="mt-4 space-y-3">
            {c.longer_includes.map((t) => (
              <li key={t} className="flex gap-3 text-sm sm:text-base text-ink-800">
                <CheckCircle2 className="h-5 w-5 text-incendo-500 shrink-0 mt-0.5" /> {t}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/plans" className="btn-primary w-full sm:w-auto uppercase tracking-wider">
          {c.cta ?? 'Explore your next Incendo plan'} <ArrowRight className="h-4 w-4" />
        </Link>
        {progress.activation && (
          <button onClick={() => setConfirmExit(true)} className="btn-secondary w-full sm:w-auto">
            <LogOut className="h-4 w-4" /> Exit this plan
          </button>
        )}
      </div>

      <PlanDisclaimer text={product.guidance?.disclaimer} />

      {confirmExit && (
        <ExitPlanModal
          planName={product.name}
          completed
          onClose={() => setConfirmExit(false)}
          onConfirm={async () => {
            setLeaving(true);
            const ok = await progress.exit();
            if (ok) navigate('/plans', { replace: true });
            else setLeaving(false);
            return ok;
          }}
        />
      )}
    </div>
  );
}
