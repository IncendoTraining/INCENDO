import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from './supabase';
import { useAuth } from './auth';
import type { Product, Entitlement, TrainingSession, TrainingWeek, WorkoutCompletion, PlanActivation } from './types';
import { isExpired, isLivePlan } from './plans';

// Sets the tab title and meta description for the lifetime of the calling page, restoring
// the site-wide defaults from index.html on unmount. The app has no router-wide SEO/head
// library, so individual content pages (e.g. a Learn article) call this directly rather than
// leaving every page stuck with the same homepage title and description in search results.
export function useDocumentMeta(title: string, description?: string) {
  const defaults = useRef<{ title: string; description: string | null } | null>(null);

  useEffect(() => {
    const metaEl = document.querySelector('meta[name="description"]');
    if (!defaults.current) {
      defaults.current = { title: document.title, description: metaEl?.getAttribute('content') ?? null };
    }
    document.title = title;
    if (description && metaEl) metaEl.setAttribute('content', description);
    return () => {
      if (!defaults.current) return;
      document.title = defaults.current.title;
      if (defaults.current.description !== null) metaEl?.setAttribute('content', defaults.current.description);
    };
  }, [title, description]);
}

// Every page that shows session completion (the dashboard's "today" card, a plan's week
// list, etc.) calls useCompletions() independently, each with its own local state. Without
// this, marking a session done on one page leaves every other mounted page showing the old,
// stale status until a full reload. This tiny pub/sub lets each instance broadcast a change
// so every other instance can patch its own state immediately, with no refetch needed.
type CompletionsListener = (sessionId: string, row: WorkoutCompletion | null) => void;
const completionsListeners = new Set<CompletionsListener>();
function broadcastCompletionChange(sessionId: string, row: WorkoutCompletion | null) {
  for (const listener of completionsListeners) listener(sessionId, row);
}

export function useEntitlements() {
  const { user } = useAuth();
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) { setEntitlements([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('entitlements')
      .select('*, product:products(*)')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('granted_at', { ascending: false });
    if (!error && data) {
      setEntitlements((data as unknown as Entitlement[]).filter((e) => isLivePlan(e.product)));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);
  return { entitlements, loading, reload: load };
}

export function useProductSessions(productId: string | null) {
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const load = useCallback(async () => {
    if (!productId) { setSessions([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('training_sessions')
      .select('*')
      .eq('product_id', productId)
      .order('week_number', { ascending: true })
      .order('day_of_week', { ascending: true })
      .order('sort_order', { ascending: true });
    if (!error && data) setSessions(data as TrainingSession[]);
    setLoading(false);
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  const completions = useCompletions(user?.id ?? null);

  return { sessions, loading, reload: load, completions };
}

// Ids of the given plans that have in-app sessions; the rest are delivered as a PDF only.
export function useSessionPlanIds(productIds: string[]): Set<string> | null {
  const key = productIds.join(',');
  const [ids, setIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (!key) { setIds(new Set()); return; }
    let cancelled = false;
    (async () => {
      const all = key.split(',');
      const { data, error } = await supabase.from('products').select('id, training_sessions(count)').in('id', all);
      if (cancelled) return;
      if (error || !data) { setIds(new Set(all)); return; }
      const rows = data as unknown as { id: string; training_sessions: { count: number }[] | null }[];
      setIds(new Set(rows.filter((r) => (r.training_sessions?.[0]?.count ?? 0) > 0).map((r) => r.id)));
    })();
    return () => { cancelled = true; };
  }, [key]);

  return ids;
}

export function useTrainingWeeks(productId: string | null) {
  const [weeks, setWeeks] = useState<TrainingWeek[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!productId) { setWeeks([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('training_weeks')
      .select('*')
      .eq('product_id', productId)
      .order('week_number', { ascending: true });
    if (!error && data) setWeeks(data as TrainingWeek[]);
    setLoading(false);
  }, [productId]);

  useEffect(() => { load(); }, [load]);
  return { weeks, loading, reload: load };
}

export function usePlanActivations() {
  const { user } = useAuth();
  const [activations, setActivations] = useState<PlanActivation[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) { setActivations([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('plan_activations')
      .select('*, product:products(*)')
      .eq('user_id', user.id)
      .is('exited_at', null)
      .order('activation_date', { ascending: false });
    const { data: ents } = await supabase
      .from('entitlements')
      .select('product_id, expires_at')
      .eq('user_id', user.id)
      .eq('is_active', true);
    const lapsed = new Set((ents ?? []).filter((e) => isExpired(e)).map((e) => e.product_id as string));
    if (!error && data) {
      setActivations((data as unknown as PlanActivation[]).filter((a) => isLivePlan(a.product) && !lapsed.has(a.product_id)));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const activate = useCallback(async (productId: string): Promise<{ ok: boolean; error?: string }> => {
    if (!user) return { ok: false, error: 'Please sign in first.' };
    const { data: existing } = await supabase
      .from('plan_activations')
      .select('id, exited_at')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .maybeSingle();
    if (existing) {
      if (!existing.exited_at) return { ok: true };
      const { error } = await supabase
        .from('plan_activations')
        .update({ exited_at: null, is_completed: false, current_week: 1, activation_date: new Date().toISOString() })
        .eq('id', existing.id);
      if (error) {
        console.error('Restart failed:', error);
        return { ok: false, error: 'Could not restart this plan. Please try again.' };
      }
      await load();
      return { ok: true };
    }
    const { error } = await supabase
      .from('plan_activations')
      .insert({ user_id: user.id, product_id: productId, current_week: 1 });
    if (error) {
      // Unique index race: another activation may have landed first; treat as success.
      if (error.code === '23505') return { ok: true };
      console.error('Activation failed:', error);
      return { ok: false, error: 'Could not activate this plan. Please try again.' };
    }
    await load();
    return { ok: true };
  }, [user, load]);

  const update = useCallback(async (activationId: string, patch: { current_week?: number; is_completed?: boolean }): Promise<boolean> => {
    const { error } = await supabase.from('plan_activations').update(patch).eq('id', activationId);
    if (error) {
      console.error('Activation update failed:', error);
      return false;
    }
    setActivations((list) => list.map((a) => (a.id === activationId ? { ...a, ...patch } : a)));
    return true;
  }, []);

  // Exiting clears the plan's ticked sessions so a later restart begins fresh at Week 1.
  const exitPlan = useCallback(async (activation: PlanActivation): Promise<boolean> => {
    if (!user) return false;
    const { data: sessions, error: sessErr } = await supabase
      .from('training_sessions')
      .select('id')
      .eq('product_id', activation.product_id);
    if (sessErr) {
      console.error('Exit failed:', sessErr);
      return false;
    }
    const ids = (sessions ?? []).map((s) => s.id as string);
    if (ids.length) {
      const { error: delErr } = await supabase
        .from('workout_completions')
        .delete()
        .eq('user_id', user.id)
        .in('session_id', ids);
      if (delErr) {
        console.error('Exit failed:', delErr);
        return false;
      }
    }
    const { error } = await supabase
      .from('plan_activations')
      .update({ exited_at: new Date().toISOString() })
      .eq('id', activation.id);
    if (error) {
      console.error('Exit failed:', error);
      return false;
    }
    setActivations((list) => list.filter((a) => a.id !== activation.id));
    return true;
  }, [user]);

  return { activations, loading, reload: load, activate, update, exitPlan };
}

export function useCompletions(userId: string | null) {
  const [completions, setCompletions] = useState<Record<string, WorkoutCompletion>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) { setCompletions({}); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('workout_completions')
      .select('*')
      .eq('user_id', userId);
    if (!error && data) {
      const map: Record<string, WorkoutCompletion> = {};
      for (const c of data as WorkoutCompletion[]) {
        map[c.session_id] = c;
      }
      setCompletions(map);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  // Listen for completion changes made by other mounted instances of this hook (e.g. the
  // dashboard's "today" card and a plan's week page both have their own copy of this state)
  // so this instance stays in sync without needing a refetch.
  useEffect(() => {
    const listener: CompletionsListener = (sessionId, row) => {
      setCompletions((m) => {
        if (row === null) {
          if (!(sessionId in m)) return m;
          const next = { ...m };
          delete next[sessionId];
          return next;
        }
        return { ...m, [sessionId]: row };
      });
    };
    completionsListeners.add(listener);
    return () => { completionsListeners.delete(listener); };
  }, []);

  // Optimistic toggle: update local state immediately, then persist.
  // On failure, roll back to the previous value and return false.
  const toggle = useCallback(async (sessionId: string): Promise<boolean> => {
    if (!userId) return false;
    const prev = completions[sessionId];
    const wasCompleted = !!prev?.is_completed;
    const nowIso = new Date().toISOString();
    let optimistic: WorkoutCompletion;
    if (prev) {
      optimistic = { ...prev, is_completed: !wasCompleted, completed_at: nowIso };
    } else {
      optimistic = {
        id: `optimistic-${sessionId}`,
        user_id: userId,
        session_id: sessionId,
        is_completed: true,
        completed_at: nowIso,
        personal_notes: null,
        created_at: nowIso,
      };
    }
    setCompletions((m) => ({ ...m, [sessionId]: optimistic }));
    broadcastCompletionChange(sessionId, optimistic);
    try {
      if (prev) {
        const { error } = await supabase
          .from('workout_completions')
          .update({ is_completed: !wasCompleted, completed_at: nowIso })
          .eq('id', prev.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('workout_completions')
          .insert({ user_id: userId, session_id: sessionId, is_completed: true })
          .select('id, user_id, session_id, is_completed, completed_at, personal_notes, created_at')
          .maybeSingle();
        if (error) throw error;
        if (data) {
          const real = data as unknown as WorkoutCompletion;
          setCompletions((m) => (m[sessionId]?.id === optimistic.id ? { ...m, [sessionId]: real } : m));
          broadcastCompletionChange(sessionId, real);
        }
      }
      return true;
    } catch (err) {
      console.error('Completion save failed:', err);
      setCompletions((m) => {
        const next = { ...m };
        if (prev) next[sessionId] = prev; else delete next[sessionId];
        return next;
      });
      broadcastCompletionChange(sessionId, prev ?? null);
      return false;
    }
  }, [userId, completions]);

  return { completions, loading, reload: load, toggle };
}

export function useContent<T = unknown>(key: string): { data: T | null; loading: boolean } {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from('content')
      .select('value')
      .eq('key', key)
      .maybeSingle()
      .then(({ data: row }) => {
        if (!active) return;
        setData((row?.value ?? null) as T | null);
        setLoading(false);
      });
    return () => { active = false; };
  }, [key]);

  return { data, loading };
}

export function useBranding(): { logoUrl: string | null; loading: boolean } {
  const { data, loading } = useContent<{ logo_url: string | null }>('branding');
  return { logoUrl: data?.logo_url ?? null, loading };
}

export function useRedeemPlan() {
  const { user } = useAuth();
  const { reload: reloadActivations } = usePlanActivations();

  const redeem = useCallback(async (code: string, productId: string): Promise<{ ok: boolean; error?: string; productName?: string }> => {
    if (!user) return { ok: false, error: 'Please sign in first.' };
    try {
      const { data: session } = await supabase.auth.getSession();
      const token = session.session?.access_token;
      if (!token) return { ok: false, error: 'Please sign in again.' };

      const { SUPABASE_URL } = await import('./supabase');
      const res = await fetch(`${SUPABASE_URL}/functions/v1/redeem-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'redeem', code: code.trim(), productId }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        return { ok: false, error: data.error ?? 'We could not redeem that code. Check it and try again.' };
      }

      // Create the independent activation record at Week 1. If it already exists,
      // keep the existing progress untouched.
      const { data: existing } = await supabase
        .from('plan_activations')
        .select('id, exited_at')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .maybeSingle();
      if (existing?.exited_at) {
        await supabase
          .from('plan_activations')
          .update({ exited_at: null, is_completed: false, current_week: 1, activation_date: new Date().toISOString() })
          .eq('id', existing.id);
      } else if (!existing) {
        const { error: actErr } = await supabase
          .from('plan_activations')
          .insert({ user_id: user.id, product_id: productId, current_week: 1 });
        if (actErr && actErr.code !== '23505') {
          console.error('Activation failed:', actErr);
          return { ok: false, error: 'Plan unlocked, but activation failed. Please try again from the Plan Library.' };
        }
      }
      await reloadActivations();
      return { ok: true, productName: data.productName };
    } catch (err) {
      console.error('Redeem failed:', err);
      return { ok: false, error: 'Network error. Please try again.' };
    }
  }, [user, reloadActivations]);

  return { redeem };
}

export function useProducts(): { products: Product[]; loading: boolean } {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .is('archived_at', null)
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) setProducts(data as Product[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return { products, loading };
}

export function useProduct(productId: string | null): { product: Product | null; loading: boolean } {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!productId) { setProduct(null); setLoading(false); return; }
    setLoading(true);
    supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setProduct(isLivePlan(data as Product | null) ? (data as Product) : null);
        setLoading(false);
      });
    return () => { active = false; };
  }, [productId]);

  return { product, loading };
}
