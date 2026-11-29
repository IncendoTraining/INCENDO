import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, Timer, Video } from 'lucide-react';
import { Badge, Card, ErrorBanner } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { usePaymentReturn } from '@/lib/payments';
import { PaymentStatusBanner } from '@/components/PlanSales';
import { VideoRequestForm } from '@/components/VideoRequestForm';
import { formatDay, occasionLabel, useMyVideoRequests, VIDEO_PRICE_LABEL, type VideoRequest } from '@/lib/videoMessages';

const PURCHASE_MESSAGES = {
  paid: { tone: 'success' as const, title: 'Payment received. Henri has your request.', text: 'Your personal video will be emailed to you within 7 days. You can track it below.' },
  pending: { tone: 'warning' as const, title: 'Payment is still being confirmed', text: 'Your request will appear below as soon as Yoco confirms the payment. Refresh this page in a minute. If it does not appear, email info@incendocoaching.com.' },
};

const PERKS = [
  { icon: Video, title: 'Up to 2 minutes', text: 'Personally recorded by Henri, just for you.' },
  { icon: Timer, title: 'Within 7 days', text: 'Delivered to your inbox within a week of ordering.' },
  { icon: Mail, title: 'Sent by email', text: 'Easy to save, share or play on race morning.' },
];

const STATUS: Record<Exclude<VideoRequest['status'], 'pending_payment'>, { label: string; variant: 'default' | 'flame' | 'success' | 'warning' | 'error' }> = {
  paid: { label: 'Received', variant: 'warning' },
  in_progress: { label: 'Recording', variant: 'flame' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'default' },
};

export function VideoMessagePage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const { items, error, reload } = useMyVideoRequests(user?.id);
  const { state: paymentState, dismiss: dismissPayment } = usePaymentReturn(params.get('payment'), params.get('order'), reload);

  return (
    <div className="surface-page max-w-3xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-ink-950 px-6 py-8 sm:px-10 sm:py-10">
        <div className="absolute inset-0 bg-[radial-gradient(80%_120%_at_100%_0%,rgba(255,87,87,0.4),transparent_60%)]" aria-hidden />
        <div className="relative">
          <Badge variant="flame">Personal video</Badge>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight">A personal video message from Henri</h1>
          <p className="mt-3 text-white/80 max-w-xl leading-relaxed">
            Motivation for your next race, training advice, a birthday surprise or a shout-out for a fan. Tell Henri exactly what to say and he will record it personally.
          </p>
          <p className="mt-5 font-display text-2xl font-extrabold text-white tabular-nums">{VIDEO_PRICE_LABEL}</p>
        </div>
      </section>

      <div className="grid sm:grid-cols-3 gap-3">
        {PERKS.map((p) => (
          <Card key={p.title} className="p-4 flex sm:flex-col items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-incendo-500/10 text-incendo-600 flex items-center justify-center shrink-0"><p.icon className="h-5 w-5" /></div>
            <div>
              <p className="text-sm font-semibold text-ink-950">{p.title}</p>
              <p className="text-xs text-ink-700 leading-relaxed">{p.text}</p>
            </div>
          </Card>
        ))}
      </div>

      <PaymentStatusBanner state={paymentState} onDismiss={() => { dismissPayment(); setParams({}, { replace: true }); }} messages={PURCHASE_MESSAGES} />

      {items.length > 0 && (
        <section className="space-y-3" aria-labelledby="my-videos">
          <h2 id="my-videos" className="text-xs font-bold uppercase tracking-[0.2em] text-incendo-600">Your video requests</h2>
          {items.map((r) => {
            const s = r.status === 'pending_payment' ? null : STATUS[r.status];
            return (
              <Card key={r.id} className="p-4 flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-ink-100 text-ink-800 flex items-center justify-center shrink-0">
                  {r.status === 'delivered' ? <CheckCircle2 className="h-5 w-5 text-success-600" /> : <Video className="h-5 w-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-950 truncate">{occasionLabel(r.occasion)} for {r.recipient_name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-700">
                    <Clock className="h-3.5 w-3.5" />
                    {r.status === 'delivered' && r.delivered_at
                      ? `Emailed to ${r.delivery_email} on ${formatDay(r.delivered_at)}`
                      : r.due_by ? `Arriving by ${formatDay(r.due_by)} at ${r.delivery_email}` : `Will be emailed to ${r.delivery_email}`}
                  </p>
                </div>
                {s && <Badge variant={s.variant}>{s.label}</Badge>}
              </Card>
            );
          })}
        </section>
      )}
      {error && <ErrorBanner message={error} />}

      <Card className="p-6 sm:p-8">
        <h2 className="text-lg font-bold text-ink-950">Request your video</h2>
        <p className="mt-1 mb-6 text-sm text-ink-700">Fill in the details below, then pay securely. Henri will email your video within 7 days.</p>
        <VideoRequestForm defaultEmail={user?.email ?? ''} />
      </Card>
    </div>
  );
}
