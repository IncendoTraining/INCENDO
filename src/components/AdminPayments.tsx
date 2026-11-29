import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Check, CheckCircle2, CircleDashed, Copy, CreditCard, RefreshCw } from 'lucide-react';
import { supabase, SUPABASE_URL } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { Badge, Card, EmptyState, ErrorBanner, Spinner } from '@/components/ui';
import { classNames } from '@/lib/format';
import type { Profile } from '@/lib/types';

interface PaymentStatus { keyConfigured: boolean; testMode: boolean; webhookUrl: string }

interface OrderRow {
  id: string;
  user_id: string;
  amount_cents: number;
  status: 'pending' | 'paid' | 'failed' | 'cancelled';
  created_at: string;
  questions: number | null;
  video_request_id: string | null;
  product: { name: string } | null;
}

const STATUS_BADGE = { paid: 'success', pending: 'warning', failed: 'error', cancelled: 'default' } as const;

export function PaymentsTab() {
  const { session } = useAuth();
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [buyers, setBuyers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const fetchStatus = useCallback(async () => {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/yoco-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ action: 'status' }),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || typeof body?.keyConfigured !== 'boolean') throw new Error(body?.error ?? 'Could not reach the payment service.');
    return body as PaymentStatus;
  }, [session?.access_token]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStatus(await fetchStatus());
    } catch (e) {
      setError((e as Error).message);
    }
    const { data, error: ordersErr } = await supabase
      .from('orders')
      .select('id, user_id, amount_cents, status, created_at, questions, video_request_id, product:products(name)')
      .order('created_at', { ascending: false })
      .limit(100);
    if (ordersErr) setError('Could not load orders.');
    const rows = (data ?? []) as unknown as OrderRow[];
    setOrders(rows);
    const ids = [...new Set(rows.map((o) => o.user_id))];
    if (ids.length) {
      const { data: profs } = await supabase.from('profiles').select('id, email, first_name, last_name').in('id', ids);
      const map: Record<string, string> = {};
      for (const p of (profs ?? []) as Pick<Profile, 'id' | 'email' | 'first_name' | 'last_name'>[]) {
        map[p.id] = [p.first_name, p.last_name].filter(Boolean).join(' ') || p.email;
      }
      setBuyers(map);
    }
    setLoading(false);
  }, [fetchStatus]);

  useEffect(() => { load(); }, [load]);

  const copyWebhook = () => {
    if (!status) return;
    navigator.clipboard.writeText(status.webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <Spinner className="h-32" />;

  const ready = !!status?.keyConfigured;
  const paidTotal = orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.amount_cents, 0);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-ink-950">Payments (Yoco, ZAR)</h2>
        <button onClick={load} className="btn-secondary text-sm"><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>

      {error && <ErrorBanner message={error} />}

      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className={classNames('h-10 w-10 rounded-xl flex items-center justify-center', ready ? 'bg-success-500/15 text-success-600' : 'bg-incendo-500/10 text-incendo-600')}>
            <CreditCard className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-ink-950">{ready ? 'Online payments are live' : 'Finish setting up online payments'}</p>
            <p className="text-sm text-ink-700">{ready ? 'Members can pay by card. Plans unlock and Ask Henri questions are added automatically.' : 'Until setup is complete, the purchase button opens your website instead.'}</p>
          </div>
          {status?.testMode && <Badge variant="warning">Test mode</Badge>}
        </div>
        <ol className="mt-5 space-y-3">
          <Step done={!!status?.keyConfigured} title="Yoco secret key added" text="Add your Yoco secret key as a secret named YOCO_SECRET_KEY on the Secrets page in your database settings." />
          <Step done={false} title="Webhook URL added in Yoco (recommended)" text="In your Yoco dashboard, go to Online Payments, Developers, Webhooks, and paste this into Webhook URL. It unlocks plans even if a member closes the page before returning to the app.">
            {status && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-ink-200 bg-ink-50 pl-3 pr-1 py-1">
                <code className="flex-1 min-w-0 truncate text-xs text-ink-900">{status.webhookUrl}</code>
                <button onClick={copyWebhook} className="btn-ghost p-2 text-xs shrink-0" aria-label="Copy webhook URL">
                  {copied ? <Check className="h-4 w-4 text-success-600" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            )}
          </Step>
        </ol>
      </Card>

      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold text-ink-950">Recent orders</h3>
        <p className="text-sm text-ink-700">Paid total: <span className="font-semibold text-ink-950 tabular-nums">{rand(paidTotal)}</span></p>
      </div>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Purchases made in the app will appear here." icon={<CreditCard className="h-7 w-7" />} />
      ) : (
        <div className="space-y-2">
          {orders.map((o) => (
            <Card key={o.id} className="p-4 flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-950 truncate">{o.video_request_id ? 'Personal video message' : o.questions ? `Ask Henri: ${o.questions} question${o.questions === 1 ? '' : 's'}` : o.product?.name ?? 'Plan'}</p>
                <p className="text-xs text-ink-600 mt-0.5 truncate">
                  {buyers[o.user_id] ?? 'Member'} · {new Date(o.created_at).toLocaleString()}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-ink-950">{rand(o.amount_cents)}</span>
              <Badge variant={STATUS_BADGE[o.status]}>{o.status}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Step({ done, title, text, children }: { done: boolean; title: string; text: string; children?: ReactNode }) {
  return (
    <li className="flex gap-3">
      {done ? <CheckCircle2 className="h-5 w-5 text-success-600 shrink-0 mt-0.5" /> : <CircleDashed className="h-5 w-5 text-ink-500 shrink-0 mt-0.5" />}
      <div className="min-w-0 flex-1">
        <p className={classNames('text-sm font-semibold', done ? 'text-ink-950' : 'text-ink-900')}>{title}</p>
        <p className="text-sm text-ink-700 leading-relaxed">{text}</p>
        {children}
      </div>
    </li>
  );
}

function rand(cents: number) {
  return `R${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
