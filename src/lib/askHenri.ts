import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { QuestionPack } from './payments';

export const MAX_QUESTION_CHARS = 500;

export const QUESTION_PACKS: { id: QuestionPack; questions: number; price: string; note: string; best?: boolean }[] = [
  { id: 'single', questions: 1, price: 'R15', note: 'Pay as you go' },
  { id: 'bundle10', questions: 10, price: 'R100', note: 'R10 per question. Save R50', best: true },
];

export interface QuestionCredits {
  freeAvailable: boolean;
  balance: number;
}

export function useQuestionCredits(userId: string | undefined) {
  const [credits, setCredits] = useState<QuestionCredits | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!userId) return;
    const { data, error: err } = await supabase
      .from('ask_henri_credits')
      .select('free_used, balance')
      .eq('user_id', userId)
      .maybeSingle();
    if (err) { setError('We could not load your question balance. Please refresh the page.'); return; }
    setError('');
    setCredits({ freeAvailable: !data?.free_used, balance: data?.balance ?? 0 });
  }, [userId]);

  useEffect(() => { reload(); }, [reload]);

  return { credits, error, reload };
}

export type SubmitResult = { ok: true; id: string } | { ok: false; noCredits: boolean; message: string };

export async function submitQuestion(input: { name: string; email: string; subject: string; category: string; message: string }): Promise<SubmitResult> {
  const { data, error } = await supabase.rpc('submit_ask_henri_question', {
    p_name: input.name,
    p_email: input.email,
    p_subject: input.subject,
    p_category: input.category,
    p_message: input.message,
  });
  if (error) {
    if (error.message.includes('NO_CREDITS')) {
      return { ok: false, noCredits: true, message: 'You have no questions left. Buy a question or a bundle to send this one.' };
    }
    if (error.message.includes('MESSAGE_LENGTH')) {
      return { ok: false, noCredits: false, message: `Please keep your question to ${MAX_QUESTION_CHARS} characters.` };
    }
    return { ok: false, noCredits: false, message: 'We could not send your question. Please try again.' };
  }
  if (typeof data !== 'string') return { ok: false, noCredits: false, message: 'We could not send your question. Please try again.' };
  return { ok: true, id: data };
}
