import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Mail, Timer, Video } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { usePaymentReturn } from '@/lib/payments';
import { PaymentStatusBanner } from '@/components/PlanSales';
import { VideoRequestForm } from '@/components/VideoRequestForm';
import { useMyVideoRequests, VIDEO_PRICE_LABEL } from '@/lib/videoMessages';

// Members additionally get to track the request from their account; a guest's only path to
// the finished video is the email they gave, so the wording here stays account-agnostic.
const PURCHASE_MESSAGES = {
  paid: { tone: 'success' as const, title: 'Payment received. Henri has your request.', text: 'Your personal video will be emailed to you within 7 days.' },
  pending: { tone: 'warning' as const, title: 'Payment is still being confirmed', text: 'This will update as soon as Yoco confirms the payment. Refresh this page in a minute. If it does not update, email info@incendocoaching.com.' },
};

const PERKS = [
  { icon: Video, title: 'Up to 2 minutes', text: 'Personally recorded by Henri, just for you.' },
  { icon: Timer, title: 'Within 7 days', text: 'Delivered to your inbox within a week of ordering.' },
  { icon: Mail, title: 'Sent by email', text: 'Easy to save, share or play on race morning.' },
];

export function VideoMessagePage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const { items, reload } = useMyVideoRequests(user?.id);
  const { state: paymentState, dismiss: dismissPayment } = usePaymentReturn(params.get('payment'), params.get('order'), reload);

  // Yoco's redirect lands back on this same URL, and the browser can restore whatever
  // scroll position was last on it (likely down near the request form, since that's what
  // the visitor was filling in before checkout) — easy to miss the payment banner, which
  // sits well above the form. Jump to the top as soon as we're confirming the payment.
  useEffect(() => {
    if (paymentState === 'confirming' || paymentState === 'paid') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [paymentState]);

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
        <Card className="p-4 flex items-center justify-between gap-3 bg-ink-50 border-dashed">
          <p className="text-sm text-ink-700">Track a video you have already ordered from <Link to="/account" className="font-semibold text-incendo-600 hover:underline">your account</Link>.</p>
          <Badge variant="default">In your account</Badge>
        </Card>
      )}

      <Card className="p-6 sm:p-8">
        <h2 className="text-lg font-bold text-ink-950">Request your video</h2>
        <p className="mt-1 mb-6 text-sm text-ink-700">Fill in the details below, then pay securely. Henri will email your video within 7 days.</p>
        <VideoRequestForm defaultEmail={user?.email ?? ''} />
      </Card>
    </div>
  );
}
