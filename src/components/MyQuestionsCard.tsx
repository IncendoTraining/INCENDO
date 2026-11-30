import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquareText } from 'lucide-react';
import { Card, Badge } from '@/components/ui';
import type { AskHenriEnquiry } from '@/lib/learn';
import { markAnswerSeen } from '@/lib/askHenri';

// Shared by the Account page (last 7 days, replaces the old "My enquiries" list)
// and anywhere else a member's own Ask Henri questions need to be shown.
export function MyQuestionsCard({ questions, onOpenAnswer, title, emptyText }: { questions: AskHenriEnquiry[]; onOpenAnswer: () => void; title?: string; emptyText?: string }) {
  const [open, setOpen] = useState<string | null>(null);

  const toggle = (q: AskHenriEnquiry) => {
    const next = open === q.id ? null : q.id;
    setOpen(next);
    if (next && q.answer && !q.answer_seen_at) {
      markAnswerSeen(q.id).then(onOpenAnswer);
    }
  };

  if (questions.length === 0) {
    return emptyText ? <Card className="p-5"><p className="text-sm text-ink-600">{emptyText}</p></Card> : null;
  }

  const heading = title === '' ? null : (title ?? 'My questions');

  return (
    <Card className="p-6 sm:p-8 animate-fade-in">
      {heading && (
        <div className="flex items-center gap-2 mb-4">
          <MessageSquareText className="h-5 w-5 text-incendo-600" />
          <h2 className="text-lg font-bold">{heading}</h2>
        </div>
      )}
      <ul className="space-y-2">
        {questions.map((q) => {
          const unseen = !!q.answer && !q.answer_seen_at;
          const isOpen = open === q.id;
          return (
            <li key={q.id} className="rounded-xl border border-ink-100">
              <button type="button" onClick={() => toggle(q)} className="w-full text-left p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink-950 truncate">{q.subject}</p>
                      {q.answer ? (
                        <Badge variant={unseen ? 'flame' : 'success'}>{unseen ? 'New answer' : 'Answered'}</Badge>
                      ) : (
                        <Badge variant="default">Awaiting reply</Badge>
                      )}
                    </div>
                    <p className="text-xs text-ink-600 mt-1">{new Date(q.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  {isOpen ? <ChevronUp className="h-4 w-4 text-ink-600 shrink-0" /> : <ChevronDown className="h-4 w-4 text-ink-600 shrink-0" />}
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-ink-100 px-4 pb-4 pt-3 space-y-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-700">Your question</p>
                    <p className="mt-1 text-sm text-ink-900 whitespace-pre-wrap">{q.message}</p>
                  </div>
                  {q.answer ? (
                    <div className="rounded-xl bg-incendo-500/5 border border-incendo-200 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-incendo-700">Henri's answer</p>
                      <p className="mt-1 text-sm text-ink-900 whitespace-pre-wrap">{q.answer}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-ink-700">Henri hasn't replied yet — you'll see his answer here as soon as he does.</p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
