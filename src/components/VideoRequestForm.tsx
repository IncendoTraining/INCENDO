import { useState } from 'react';
import { Cake, Dumbbell, Flag, Lightbulb, Lock, Sparkles, Star, Video, type LucideIcon } from 'lucide-react';
import { ErrorBanner } from '@/components/ui';
import { startVideoCheckout } from '@/lib/payments';
import { MAX_VIDEO_DETAILS, MIN_VIDEO_DETAILS, VIDEO_OCCASIONS, VIDEO_PRICE_LABEL, type VideoOccasion } from '@/lib/videoMessages';
import { classNames } from '@/lib/format';

const ICONS: Record<VideoOccasion, LucideIcon> = {
  race_motivation: Flag,
  training: Dumbbell,
  advice: Lightbulb,
  birthday: Cake,
  fan: Star,
  other: Sparkles,
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;

export function VideoRequestForm({ defaultEmail }: { defaultEmail: string }) {
  const [occasion, setOccasion] = useState<VideoOccasion>('race_motivation');
  const [recipientName, setRecipientName] = useState('');
  const [namePronunciation, setNamePronunciation] = useState('');
  const [fromName, setFromName] = useState('');
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [details, setDetails] = useState('');
  const [deliveryEmail, setDeliveryEmail] = useState(defaultEmail);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const current = VIDEO_OCCASIONS.find((o) => o.id === occasion) ?? VIDEO_OCCASIONS[0];
  const remaining = MAX_VIDEO_DETAILS - details.length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!recipientName.trim()) { setError('Please tell Henri who the video is for.'); return; }
    if (details.trim().length < MIN_VIDEO_DETAILS) { setError('Please give Henri a little more detail about what to say.'); return; }
    if (!EMAIL_RE.test(deliveryEmail.trim())) { setError('Please enter a valid email address for delivery.'); return; }
    setBusy(true);
    const r = await startVideoCheckout({
      occasion,
      recipientName: recipientName.trim(),
      namePronunciation: namePronunciation.trim(),
      fromName: fromName.trim(),
      eventName: eventName.trim(),
      eventDate,
      details: details.trim(),
      deliveryEmail: deliveryEmail.trim(),
    });
    if (r.kind === 'redirect') { window.location.assign(r.url); return; }
    setBusy(false);
    if (r.kind === 'unavailable') setError('Online payments are not switched on yet. Please try again soon, or email info@incendocoaching.com.');
    else if (r.kind === 'error') setError(r.message);
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset>
        <legend className="label">What is the video for?</legend>
        <div className="mt-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {VIDEO_OCCASIONS.map((o) => {
            const Icon = ICONS[o.id];
            const active = o.id === occasion;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => setOccasion(o.id)}
                aria-pressed={active}
                className={classNames(
                  'flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm font-semibold transition-all',
                  active ? 'border-incendo-500 bg-incendo-50 text-ink-950 ring-1 ring-incendo-500/30' : 'border-ink-200 bg-white text-ink-800 hover:border-ink-300 hover:bg-ink-50',
                )}
              >
                <span className={classNames('h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-colors', active ? 'bg-incendo-500 text-white' : 'bg-ink-100 text-ink-700')}>
                  <Icon className="h-4 w-4" />
                </span>
                {o.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="vm-recipient">Who is the video for?</label>
          <input id="vm-recipient" className="input" maxLength={80} value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Their first name" />
        </div>
        <div>
          <label className="label" htmlFor="vm-pron">How to pronounce their name <span className="text-ink-500 font-normal">(optional)</span></label>
          <input id="vm-pron" className="input" maxLength={120} value={namePronunciation} onChange={(e) => setNamePronunciation(e.target.value)} placeholder="e.g. Shiv-awn" />
        </div>
        <div>
          <label className="label" htmlFor="vm-event">{current.eventLabel} <span className="text-ink-500 font-normal">(optional)</span></label>
          <input id="vm-event" className="input" maxLength={120} value={eventName} onChange={(e) => setEventName(e.target.value)} placeholder={occasion === 'race_motivation' ? 'e.g. IRONMAN 70.3 Durban' : 'e.g. 40th birthday'} />
        </div>
        <div>
          <label className="label" htmlFor="vm-date">Date <span className="text-ink-500 font-normal">(optional)</span></label>
          <input id="vm-date" type="date" className="input" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <label className="label" htmlFor="vm-details">What would you like Henri to say?</label>
          <span className={classNames('text-xs tabular-nums', remaining <= 100 ? 'text-warning-600 font-semibold' : 'text-ink-600')} aria-live="polite">{remaining} characters left</span>
        </div>
        <textarea id="vm-details" className="input min-h-[150px]" maxLength={MAX_VIDEO_DETAILS} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={current.prompt} />
        <p className="mt-1.5 text-xs text-ink-600">Be specific: names, goals, inside jokes or anything personal Henri should mention. Videos are up to 2 minutes.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="vm-from">Who is it from? <span className="text-ink-500 font-normal">(optional, for gifts)</span></label>
          <input id="vm-from" className="input" maxLength={80} value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="e.g. Your training squad" />
        </div>
        <div>
          <label className="label" htmlFor="vm-email">Email the video to</label>
          <input id="vm-email" type="email" className="input" maxLength={254} value={deliveryEmail} onChange={(e) => setDeliveryEmail(e.target.value)} placeholder="you@example.com" />
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-ink-950 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-incendo-300">Personal video message</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-white tabular-nums">{VIDEO_PRICE_LABEL}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/60"><Lock className="h-3 w-3" /> Secure card payment by Yoco</p>
        </div>
        <button type="submit" disabled={busy} className="btn-primary px-6 py-3 text-base disabled:opacity-80">
          {busy ? 'Opening secure checkout…' : <>Request My Video <Video className="h-4 w-4" /></>}
        </button>
      </div>
    </form>
  );
}
