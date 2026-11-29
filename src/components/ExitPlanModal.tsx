import { useEffect, useState } from 'react';
import { LogOut, X } from 'lucide-react';
import { ErrorBanner } from '@/components/ui';

interface Props {
  planName: string;
  completed: boolean;
  onConfirm: () => Promise<boolean>;
  onClose: () => void;
}

export function ExitPlanModal({ planName, completed, onConfirm, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    const ok = await onConfirm();
    if (!ok) {
      setError('We could not exit this plan. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-ink-950/50 backdrop-blur-sm animate-fade-in"
      onClick={() => !busy && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-plan-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="h-11 w-11 rounded-2xl bg-incendo-50 text-incendo-600 flex items-center justify-center">
            <LogOut className="h-5 w-5" />
          </div>
          <button onClick={onClose} disabled={busy} className="btn-ghost p-2 -mr-2 -mt-2" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 id="exit-plan-title" className="mt-4 text-lg font-bold text-ink-950">Exit {planName}?</h2>
        <p className="mt-2 text-sm text-ink-800 leading-relaxed">
          {completed
            ? 'Congratulations on finishing. Exiting removes this plan from your training so you can make room for your next one.'
            : 'This removes the plan from your training and clears the sessions you have ticked off.'}
        </p>
        <p className="mt-2 text-sm text-ink-700 leading-relaxed">
          You can start it again any time from the Plan Library. It will begin fresh from Week 1.
        </p>
        {error && <div className="mt-4"><ErrorBanner message={error} /></div>}
        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button onClick={onClose} disabled={busy} className="btn-secondary">Keep plan</button>
          <button onClick={confirm} disabled={busy} className="btn-primary">
            {busy ? 'Exiting...' : 'Exit plan'}
          </button>
        </div>
      </div>
    </div>
  );
}
