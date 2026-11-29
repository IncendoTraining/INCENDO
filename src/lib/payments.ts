import { useEffect, useState } from 'react';
import { supabase, SUPABASE_URL } from './supabase';

export type CheckoutResult =
  | { kind: 'redirect'; url: string }
  | { kind: 'owned' }
  | { kind: 'unavailable' }
  | { kind: 'error'; message: string };

async function callCheckout(payload: Record<string, unknown>): Promise<{ res: Response; body: Record<string, unknown> | null }> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('signed-out');
  const res = await fetch(`${SUPABASE_URL}/functions/v1/yoco-checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return { res, body: await res.json().catch(() => null) };
}

export async function startCheckout(productId: string): Promise<CheckoutResult> {
  return create({ action: 'create', productId }, 'Please sign in again to purchase this plan.');
}

export type QuestionPack = 'single' | 'bundle10';

export interface VideoRequestInput {
  occasion: string;
  recipientName: string;
  namePronunciation: string;
  fromName: string;
  eventName: string;
  eventDate: string;
  details: string;
  deliveryEmail: string;
}

export async function startVideoCheckout(video: VideoRequestInput): Promise<CheckoutResult> {
  return create({ action: 'create_video', video }, 'Please sign in again to request a video.');
}

export async function startQuestionCheckout(pack: QuestionPack): Promise<CheckoutResult> {
  return create({ action: 'create_questions', pack }, 'Please sign in again to buy questions.');
}

async function create(payload: Record<string, unknown>, signedOutMessage: string): Promise<CheckoutResult> {
  try {
    const { res, body } = await callCheckout(payload);
    if (res.status === 503) return { kind: 'unavailable' };
    if (body?.alreadyOwned) return { kind: 'owned' };
    if (res.ok && typeof body?.redirectUrl === 'string' && /^https:\/\//.test(body.redirectUrl)) {
      return { kind: 'redirect', url: body.redirectUrl };
    }
    return { kind: 'error', message: typeof body?.error === 'string' ? body.error : 'We could not start the payment. Please try again.' };
  } catch (e) {
    if ((e as Error).message === 'signed-out') return { kind: 'error', message: signedOutMessage };
    return { kind: 'error', message: 'Connection problem. Check your internet and try again.' };
  }
}

export type PaymentReturnState = 'idle' | 'confirming' | 'paid' | 'pending' | 'cancelled' | 'failed';

const POLL_MS = 2500;
const MAX_POLLS = 12;

// After Yoco redirects back, ask the server to confirm the order with Yoco until it settles.
// Returns the current state plus a `dismiss` function: clearing the ?payment=/&order= URL
// params alone does not hide the banner, because this state is only derived from those
// params once (on mount) and then updated independently by the polling effect below, so a
// dismiss button must also reset this state directly, which is what `dismiss` does.
export function usePaymentReturn(payment: string | null, orderId: string | null, onPaid: () => void): { state: PaymentReturnState; dismiss: () => void } {
  const [state, setState] = useState<PaymentReturnState>(() => {
    if (payment === 'cancelled') return 'cancelled';
    if (payment === 'success' && orderId) return 'confirming';
    return 'idle';
  });

  useEffect(() => {
    if (payment !== 'success' || !orderId) return;
    let active = true;
    let polls = 0;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      let status: unknown = null;
      try {
        const { res, body } = await callCheckout({ action: 'verify', orderId });
        if (res.ok) status = body?.status;
      } catch {
        status = null;
      }
      if (!active) return;
      if (status === 'paid') { setState('paid'); onPaid(); return; }
      if (status === 'failed' || status === 'cancelled') { setState(status); return; }
      polls += 1;
      if (polls >= MAX_POLLS) { setState('pending'); return; }
      timer = setTimeout(check, POLL_MS);
    };
    check();
    return () => { active = false; clearTimeout(timer); };
    // onPaid is intentionally excluded so a re-render doesn't restart verification.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payment, orderId]);

  return { state, dismiss: () => setState('idle') };
}
