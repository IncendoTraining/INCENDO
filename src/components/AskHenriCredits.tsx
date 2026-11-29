import { useState } from 'react';
import { Gift, Lock, MessageCircleQuestion, Sparkles } from 'lucide-react';
import { QUESTION_PACKS, type QuestionCredits } from '@/lib/askHenri';
import { startQuestionCheckout, type QuestionPack } from '@/lib/payments';
import { classNames } from '@/lib/format';

export function hasQuestionAvailable(c: QuestionCredits | null) {
  return !!c && (c.freeAvailable || c.balance > 0);
}

export function CreditStatus({ credits, onBuy }: { credits: QuestionCredits; onBuy: () => void }) {
  const { freeAvailable, balance } = credits;
  const Icon = freeAvailable ? Gift : MessageCircleQuestion;
  const title = freeAvailable
    ? 'Your first question is free'
    : balance > 0
      ? `You have ${balance} question${balance === 1 ? '' : 's'} left`
      : 'You have no questions left';
  const text = freeAvailable
    ? `After this one, questions are R15 each or 10 for R100.${balance > 0 ? ` You also have ${balance} paid question${balance === 1 ? '' : 's'}.` : ''}`
    : balance > 0
      ? 'Each question you send uses one.'
      : 'Buy a single question or a bundle to keep asking.';
  return (
    <div className={classNames(
      'flex items-center gap-3 rounded-2xl border px-4 py-3',
      freeAvailable ? 'border-success-500/30 bg-success-500/10' : balance > 0 ? 'border-ink-200 bg-ink-50' : 'border-incendo-500/30 bg-incendo-50',
    )}>
      <div className={classNames('h-10 w-10 rounded-xl flex items-center justify-center shrink-0', freeAvailable ? 'bg-success-500/15 text-success-700' : 'bg-incendo-500/10 text-incendo-600')}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-ink-950">{title}</p>
        <p className="text-xs text-ink-700 leading-relaxed">{text}</p>
      </div>
      {(freeAvailable || balance > 0) && (
        <button type="button" onClick={onBuy} className="btn-ghost text-xs shrink-0">Buy more</button>
      )}
    </div>
  );
}

export function BuyQuestions() {
  const [busy, setBusy] = useState<QuestionPack | null>(null);
  const [error, setError] = useState('');

  const buy = async (pack: QuestionPack) => {
    setBusy(pack);
    setError('');
    const r = await startQuestionCheckout(pack);
    if (r.kind === 'redirect') { window.location.assign(r.url); return; }
    setBusy(null);
    if (r.kind === 'unavailable') setError('Online payments are not switched on yet. Please try again soon, or email info@incendocoaching.com.');
    else if (r.kind === 'error') setError(r.message);
  };

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="grid sm:grid-cols-2 gap-3">
        {QUESTION_PACKS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => buy(p.id)}
            disabled={busy !== null}
            className={classNames(
              'group relative text-left rounded-2xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:opacity-70 disabled:hover:translate-y-0',
              p.best ? 'border-incendo-500/40 bg-ink-950 text-white' : 'border-ink-200 bg-white text-ink-950 hover:border-ink-300',
            )}
          >
            {p.best && (
              <span className="absolute -top-2.5 right-4 inline-flex items-center gap-1 rounded-full bg-incendo-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                <Sparkles className="h-3 w-3" /> Best value
              </span>
            )}
            <p className={classNames('text-xs font-bold uppercase tracking-[0.16em]', p.best ? 'text-incendo-300' : 'text-incendo-600')}>
              {p.questions === 1 ? '1 question' : `${p.questions} questions`}
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">{p.price}</p>
            <p className={classNames('mt-1 text-sm', p.best ? 'text-white/75' : 'text-ink-700')}>{p.note}</p>
            <span className={classNames('mt-4 inline-flex text-sm font-semibold', p.best ? 'text-incendo-300' : 'text-incendo-600')}>
              {busy === p.id ? 'Opening secure checkout…' : 'Buy now'}
            </span>
          </button>
        ))}
      </div>
      <p className="flex items-center gap-1.5 text-xs text-ink-600">
        <Lock className="h-3 w-3" /> Secure card payment by Yoco. Unused questions stay in your account.
      </p>
      {error && <p className="rounded-lg bg-error-500/10 border border-error-500/30 px-4 py-2.5 text-sm text-ink-950">{error}</p>}
    </div>
  );
}
