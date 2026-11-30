import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { QuestionPack } from './payments';
import type { AskHenriEnquiry } from './learn';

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
    // Logged-out visitor: there is no row to read yet, but render the form area
    // (gated at submit time) instead of spinning forever waiting for a user id.
    if (!userId) { setError(''); setCredits({ freeAvailable: true, balance: 0 }); return; }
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

export function useMyQuestions(userId: string | undefined) {
  const [questions, setQuestions] = useState<AskHenriEnquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!userId) { setQuestions([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('ask_henri_enquiries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (!error && data) setQuestions(data as AskHenriEnquiry[]);
    setLoading(false);
  }, [userId]);

  useEffect(() => { reload(); }, [reload]);

  return { questions, loading, reload };
}

// Marks an answer as seen the first time the member opens it. Safe to call repeatedly —
// only ever sets answer_seen_at, which the enquiries_mark_answer_seen RLS policy (and its
// enforcing trigger) is the only thing a non-admin member may change on their own row.
export async function markAnswerSeen(enquiryId: string): Promise<void> {
  await supabase
    .from('ask_henri_enquiries')
    .update({ answer_seen_at: new Date().toISOString() })
    .eq('id', enquiryId)
    .is('answer_seen_at', null);
}

// Clears every unseen answer for this member in one go — used so the Ask Henri nav badge
// disappears as soon as the member opens the Ask Henri page, not only once they expand
// each individual answered question.
export async function markAllAnswersSeen(userId: string): Promise<void> {
  await supabase
    .from('ask_henri_enquiries')
    .update({ answer_seen_at: new Date().toISOString() })
    .eq('user_id', userId)
    .not('answer', 'is', null)
    .is('answer_seen_at', null);
}

// True when the member has at least one answered question they have not yet opened —
// drives the badge on the Ask Henri nav icon.
export function hasUnseenAnswer(questions: AskHenriEnquiry[]): boolean {
  return questions.some((q) => q.answer && !q.answer_seen_at);
}
