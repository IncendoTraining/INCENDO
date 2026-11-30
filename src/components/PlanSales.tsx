import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, CreditCard, Expand, ListChecks, Loader2, Lock, ShieldCheck, UserPlus, Users, X } from 'lucide-react';
import type { Product } from '@/lib/types';
import { priceLabel, purchaseUrl } from '@/lib/plans';
import { startCheckout, type PaymentReturnState } from '@/lib/payments';
import { Card } from '@/components/ui';

export function PurchasePanel({ product, onOwned, onSignUpRequired }: { product: Product; onOwned: () => void; onSignUpRequired?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const buy = async () => {
    if (onSignUpRequired) { onSignUpRequired(); return; }
    setBusy(true);
    setError('');
    const r = await startCheckout(product.id);
    if (r.kind === 'redirect') { window.location.assign(r.url); return; }
    setBusy(false);
    if (r.kind === 'owned') onOwned();
    else if (r.kind === 'unavailable') window.open(purchaseUrl(product), '_blank', 'noopener,noreferrer');
    else setError(r.message);
  };

  return (
    <Card className="relative overflow-hidden p-6 sm:p-8 bg-ink-950 border-ink-900">
      <div className="absolute inset-0 bg-[radial-gradient(90%_120%_at_100%_0%,rgba(255,87,87,0.35),transparent_60%)]" aria-hidden />
      <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-incendo-300">Full {product.duration_weeks}-week plan</p>
          <p className="mt-2 font-display text-4xl sm:text-5xl font-extrabold text-white tabular-nums">{priceLabel(product)}</p>
          <p className="mt-2 text-sm text-white/75 max-w-md">Once-off purchase. Pay securely by card and the full plan unlocks instantly in your account.</p>
        </div>
        <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
          <button onClick={buy} disabled={busy} className="btn-primary px-6 py-3 text-base disabled:opacity-80">
            {busy
              ? 'Opening secure checkout…'
              : onSignUpRequired
                ? <>CREATE FREE ACCOUNT TO PURCHASE <UserPlus className="h-4 w-4" /></>
                : <>PURCHASE THIS PLAN <CreditCard className="h-4 w-4" /></>}
          </button>
          <span className="flex items-center justify-center sm:justify-end gap-1.5 text-xs text-white/60">
            <Lock className="h-3 w-3" /> Secure payment by Yoco
          </span>
        </div>
      </div>
      {error && <p className="relative mt-4 rounded-lg bg-error-500/15 border border-error-500/30 px-4 py-2.5 text-sm text-white">{error}</p>}
    </Card>
  );
}

type PaymentMessages = Record<Exclude<PaymentReturnState, 'idle'>, { tone: 'info' | 'success' | 'warning' | 'error'; title: string; text: string }>;

const PAYMENT_MESSAGES: PaymentMessages = {
  confirming: { tone: 'info', title: 'Confirming your payment', text: 'Hang tight, this usually takes a few seconds.' },
  paid: { tone: 'success', title: 'Payment received. Your plan is unlocked.', text: 'Tap Start programme to begin at Week 01.' },
  pending: { tone: 'warning', title: 'Payment is still being confirmed', text: 'Your plan will unlock automatically as soon as Yoco confirms it. Refresh this page in a minute. If it does not unlock, email info@incendocoaching.com.' },
  cancelled: { tone: 'warning', title: 'Payment cancelled', text: 'No money was taken. You can try again whenever you are ready.' },
  failed: { tone: 'error', title: 'Payment did not go through', text: 'No money was taken. Please check your card details or try another payment method.' },
};

const TONE_STYLES = {
  info: 'border-ink-200 bg-white text-ink-900',
  success: 'border-success-500/30 bg-success-500/10 text-ink-950',
  warning: 'border-warning-500/30 bg-warning-500/10 text-ink-950',
  error: 'border-error-500/30 bg-error-500/10 text-ink-950',
};

export function PaymentStatusBanner({ state, onDismiss, messages }: { state: PaymentReturnState; onDismiss: () => void; messages?: Partial<PaymentMessages> }) {
  if (state === 'idle') return null;
  const m = messages?.[state] ?? PAYMENT_MESSAGES[state];
  const Icon = state === 'confirming' ? Loader2 : state === 'paid' ? CheckCircle2 : AlertCircle;
  return (
    <div role="status" className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 animate-fade-in ${TONE_STYLES[m.tone]}`}>
      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${state === 'confirming' ? 'animate-spin text-incendo-600' : state === 'paid' ? 'text-success-600' : m.tone === 'error' ? 'text-error-600' : 'text-warning-600'}`} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold">{m.title}</p>
        <p className="mt-0.5 text-sm text-ink-800 leading-relaxed">{m.text}</p>
      </div>
      {state !== 'confirming' && (
        <button onClick={onDismiss} className="h-8 w-8 rounded-full hover:bg-ink-950/5 flex items-center justify-center shrink-0 transition-colors" aria-label="Dismiss">
          <X className="h-4 w-4 text-ink-700" />
        </button>
      )}
    </div>
  );
}

export function PlanHighlights({ product }: { product: Product }) {
  const { audience, included } = product;
  if (!audience.length && !included.length) return null;
  return (
    <div className="grid lg:grid-cols-5 gap-4">
      {audience.length > 0 && (
        <Card className="p-6 lg:col-span-2">
          <Heading icon={Users} title="Who is this plan for" />
          <ul className="mt-4 space-y-3">
            {audience.map((t) => (
              <li key={t} className="flex gap-3 text-sm text-ink-800 leading-relaxed">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-incendo-500 shrink-0" />{t}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {included.length > 0 && (
        <Card className="p-6 lg:col-span-3">
          <Heading icon={ListChecks} title="What's included" />
          <ul className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-3">
            {included.map((t) => (
              <li key={t} className="flex gap-2.5 text-sm text-ink-800 leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-incendo-500 shrink-0 mt-0.5" />{t}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-incendo-50 border border-incendo-500/20 px-4 py-3">
            <ShieldCheck className="h-4 w-4 text-incendo-600 shrink-0 mt-0.5" />
            <p className="text-sm text-ink-900 leading-relaxed">
              <span className="font-semibold">Every session is fully explained.</span> You get the exact sets, durations, rest and effort for each day, plus a coach's cue, not just a workout title.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}

const PAGE_LABELS = ['Cover', 'Week 01 – Foundation'];

export function PlanPreviewGallery({ images }: { images: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length) return null;
  return (
    <section aria-labelledby="plan-preview">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-incendo-600">Sample pages</p>
      <h2 id="plan-preview" className="mt-1 text-xl sm:text-2xl font-extrabold">PREVIEW YOUR TRAINING PLAN</h2>
      <p className="mt-1 text-sm text-ink-700">Real pages from the plan. Tap a page to enlarge it.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 max-w-3xl">
        {images.map((src, i) => (
          <button
            key={src}
            onClick={() => setOpen(i)}
            className="group relative overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-incendo-500"
            aria-label={`Enlarge preview: ${PAGE_LABELS[i] ?? `Page ${i + 1}`}`}
          >
            <PreviewImage src={src} className="w-full aspect-[1/1.414] object-cover object-top" />
            <span className="absolute top-2 left-2 rounded-full bg-ink-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Sample</span>
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-ink-950/85 to-transparent px-3 pb-3 pt-8 text-left">
              <span className="text-xs sm:text-sm font-semibold text-white">{PAGE_LABELS[i] ?? `Page ${i + 1}`}</span>
              <Expand className="h-4 w-4 text-white/90 transition-transform group-hover:scale-110" />
            </span>
          </button>
        ))}
      </div>
      {open !== null && <Lightbox images={images} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Lightbox({ images, index, onChange, onClose }: { images: string[]; index: number; onChange: (i: number) => void; onClose: () => void }) {
  const go = (d: number) => onChange((index + d + images.length) % images.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [index, images.length, onChange, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-ink-950/95 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-label="Plan preview">
      <div className="flex items-center justify-between px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
        <span className="text-sm font-semibold">PLAN PREVIEW · {PAGE_LABELS[index] ?? `Page ${index + 1}`}</span>
        <button onClick={onClose} className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors" aria-label="Close preview">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 overflow-auto px-3 pb-6" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <PreviewImage src={images[index]} className="mx-auto w-full max-w-3xl rounded-lg shadow-2xl" />
      </div>
      {images.length > 1 && (
        <div className="flex items-center justify-center gap-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button onClick={() => go(-1)} className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors" aria-label="Previous page">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-xs text-white/70 tabular-nums">{index + 1} / {images.length}</span>
          <button onClick={() => go(1)} className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors" aria-label="Next page">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}

function PreviewImage({ src, className }: { src: string; className?: string }) {
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      draggable={false}
      onContextMenu={(e) => e.preventDefault()}
      className={`select-none ${className ?? ''}`}
    />
  );
}

function Heading({ icon: Icon, title }: { icon: typeof Users; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-9 w-9 rounded-xl bg-incendo-500/10 flex items-center justify-center shrink-0">
        <Icon className="h-4.5 w-4.5 text-incendo-600" />
      </div>
      <h3 className="font-semibold text-ink-950">{title}</h3>
    </div>
  );
}
