import { useEffect, useMemo, useRef } from 'react';
import { useProductSessions, useTrainingWeeks, usePlanActivations } from './hooks';
import type { Product, TrainingSession, TrainingWeek } from './types';

export interface WeekProgress {
  week: number;
  meta: TrainingWeek | undefined;
  sessions: TrainingSession[];
  done: number;
  total: number;
  minutes: number;
}

// Progress is driven by completed workouts, never by calendar dates.
export function usePlanProgress(product: Product | null) {
  const productId = product?.id ?? null;
  const { sessions, loading: sessLoading, completions } = useProductSessions(productId);
  const { weeks, loading: weeksLoading } = useTrainingWeeks(productId);
  const { activations, loading: actLoading, activate, update, reload, exitPlan } = usePlanActivations();

  const activation = activations.find((a) => a.product_id === productId) ?? null;
  const isDone = (id: string) => !!completions.completions[id]?.is_completed;

  const weekList: WeekProgress[] = useMemo(() => {
    const total = product?.duration_weeks ?? 0;
    const nums = new Set<number>(sessions.map((s) => s.week_number));
    for (let i = 1; i <= total; i++) nums.add(i);
    return [...nums].sort((a, b) => a - b).map((w) => {
      const ws = sessions.filter((s) => s.week_number === w);
      return {
        week: w,
        meta: weeks.find((m) => m.week_number === w),
        sessions: ws,
        done: ws.filter((s) => completions.completions[s.id]?.is_completed).length,
        total: ws.length,
        minutes: ws.reduce((sum, s) => sum + (s.duration_min ?? 0), 0),
      };
    });
  }, [product, sessions, weeks, completions.completions]);

  const totalSessions = sessions.length;
  const doneSessions = sessions.filter((s) => isDone(s.id)).length;
  const percent = totalSessions ? Math.round((doneSessions / totalSessions) * 100) : 0;
  const allDone = totalSessions > 0 && doneSessions === totalSessions;
  const lastWeek = weekList[weekList.length - 1]?.week ?? 1;
  const currentWeek = totalSessions ? (weekList.find((w) => w.total > 0 && w.done < w.total)?.week ?? lastWeek) : 1;
  const anyLoading = sessLoading || weeksLoading || actLoading || completions.loading;
  // Only the first load shows a spinner; background refreshes (e.g. after starting the plan) keep the page and scroll in place.
  const loadedOnce = useRef(false);
  if (!anyLoading) loadedOnce.current = true;
  const loading = anyLoading && !loadedOnce.current;

  useEffect(() => {
    if (anyLoading || !activation) return;
    const patch: { current_week?: number; is_completed?: boolean } = {};
    if (activation.current_week !== currentWeek) patch.current_week = currentWeek;
    if (allDone && !activation.is_completed) patch.is_completed = true;
    if (Object.keys(patch).length) void update(activation.id, patch);
  }, [anyLoading, activation, currentWeek, allDone, update]);

  const exit = async (): Promise<boolean> => {
    if (!activation) return false;
    const ok = await exitPlan(activation);
    if (ok) await completions.reload();
    return ok;
  };

  return {
    loading,
    sessions,
    weekList,
    completions,
    activation,
    activate,
    update,
    exit,
    reloadActivations: reload,
    totalSessions,
    doneSessions,
    percent,
    allDone,
    currentWeek,
    lastWeek,
    isDone,
  };
}
