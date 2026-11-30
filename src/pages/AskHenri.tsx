import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Send, MessageCircleQuestion, CalendarCheck, CheckCircle2, ExternalLink, X, MessageSquareText, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, PageHeader, ErrorBanner, Spinner, Badge } from '@/components/ui';
import { SUPABASE_URL } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { ENQUIRY_CATEGORIES } from '@/lib/learn';
import type { AskHenriEnquiry } from '@/lib/learn';
import { MAX_QUESTION_CHARS, submitQuestion, useQuestionCredits, useMyQuestions, markAnswerSeen, markAllAnswersSeen, hasUnseenAnswer } from '@/lib/askHenri';
import { usePaymentReturn } from '@/lib/payments';
import { PaymentStatusBanner } from '@/components/PlanSales';
import { BuyQuestions, CreditStatus, hasQuestionAvailable } from '@/components/AskHenriCredits';
import { classNames } from '@/lib/format';
import { VideoMessagePromo } from '@/components/VideoMessagePromo';

const CONSULT_EMAIL = 'info@incendocoaching.com';
const CONSULT_SUBJECT = 'INCENDO Training - Consultation Request';
const CONSULT_PRICE = 'R700';
const CONSULT_LENGTH = '30 minutes';

function consultBody(fullName: string) {
  return [
    'Hi Henri,',
    '',
    `I would like to book a ${CONSULT_LENGTH} personal consultation with you (${CONSULT_PRICE}).`,
    '',
    'What I would like to discuss:',
    '[e.g. my race plan, training structure, pacing, nutrition, coming back from injury]',
    '',
    'My goal or upcoming race (name and date):',
    '[e.g. Durban 70.3, June 2027]',
    '',
    'My current training (hours or sessions per week):',
    '[e.g. 6 to 8 hours, 7 sessions]',
    '',
    'Days and times that suit me:',
    '[e.g. weekday evenings after 6pm, Saturday mornings]',
    '',
    'Preferred call option:',
    '[e.g. Zoom, WhatsApp video, phone call]',
    '',
    'Thanks,',
    fullName,
  ].join('\r\n');
}

// Mirrors the CHECK constraints on ask_henri_enquiries so a legitimate
// submission gets inline feedback instead of a rejected insert. The database
// remains the enforcing layer; these are only for the user's benefit.
const MAX_NAME = 120;
const MAX_EMAIL = 254;
const MAX_SUBJECT = 100;
const EMAIL_RE = /^[^@\s,;:<>()[\]\\"?&]{1,64}@[A-Za-z0-9]([A-Za-z0-9.-]{0,188}[A-Za-z0-9])?\.[A-Za-z]{2,}$/;

const PURCHASE_MESSAGES = {
  paid: { tone: 'success' as const, title: 'Payment received. Your questions are ready.', text: 'Your new questions have been added to your account. Ask away below.' },
  pending: { tone: 'warning' as const, title: 'Payment is still being confirmed', text: 'Your questions will be added as soon as Yoco confirms the payment. Refresh this page in a minute. If they do not appear, email info@incendocoaching.com.' },
};

export function AskHenriPage() {
  const { user, profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const { credits, error: creditsError, reload: reloadCredits } = useQuestionCredits(user?.id);
  const { questions: myQuestions, loading: myQuestionsLoading, reload: reloadMyQuestions } = useMyQuestions(user?.id);
  const { state: paymentState, dismiss: dismissPayment } = usePaymentReturn(params.get('payment'), params.get('order'), reloadCredits);

  // Clear the "new answer" nav badge as soon as the member lands on this page, rather than
  // only once they expand each individual answered question.
  useEffect(() => {
    if (!user?.id || myQuestionsLoading) return;
    if (hasUnseenAnswer(myQuestions)) {
      markAllAnswersSeen(user.id).then(reloadMyQuestions);
    }
    // Only re-run when the loaded question set actually changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, myQuestionsLoading, myQuestions]);
  const [showBuy, setShowBuy] = useState(false);
  const [name, setName] = useState(profile?.first_name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string>(ENQUIRY_CATEGORIES[0]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const canAsk = hasQuestionAvailable(credits);
  const remaining = MAX_QUESTION_CHARS - message.length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please fill in your name, email, subject and question.');
      return;
    }
    if (!EMAIL_RE.test(email.trim()) || email.trim().length > MAX_EMAIL) {
      setError('Please enter a valid email address so Henri can reply to you.');
      return;
    }
    if (name.trim().length > MAX_NAME || subject.trim().length > MAX_SUBJECT) {
      setError('Please shorten your name or subject line and try again.');
      return;
    }
    if (message.trim().length > MAX_QUESTION_CHARS) {
      setError(`Please keep your question to ${MAX_QUESTION_CHARS} characters.`);
      return;
    }
    setBusy(true);
    try {
      const r = await submitQuestion({ name: name.trim(), email: email.trim(), subject: subject.trim(), category, message: message.trim() });
      if (!r.ok) {
        setError(r.message);
        if (r.noCredits) { setShowBuy(true); reloadCredits(); }
        setBusy(false);
        return;
      }
      // Fire the email notification; the enquiry is already stored, so a mail
      // hiccup must not lose the submission or block the confirmation.
      fetch(`${SUPABASE_URL}/functions/v1/ask-henri-enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enquiryId: r.id }),
      }).catch(() => undefined);
      reloadCredits();
      reloadMyQuestions();
      setShowBuy(false);
      setSent(true);
    } catch {
      setError('Network error. Please try again.');
    }
    setBusy(false);
  };

  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || '[your name]';
  const consultMailto = `mailto:${CONSULT_EMAIL}?subject=${encodeURIComponent(CONSULT_SUBJECT)}&body=${encodeURIComponent(consultBody(fullName))}`;

  return (
    <div className="surface-page max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Expert advice"
        title="Ask Henri"
        subtitle="Send Henri one focused question about your training or racing and get his answer by email."
      />

      <PaymentStatusBanner state={paymentState} onDismiss={() => { dismissPayment(); setParams({}, { replace: true }); }} messages={PURCHASE_MESSAGES} />
      {creditsError && <ErrorBanner message={creditsError} />}

      {!myQuestionsLoading && myQuestions.length > 0 && (
        <MyQuestionsCard questions={myQuestions} onOpenAnswer={reloadMyQuestions} />
      )}

      {sent ? (
        <Card className="p-8 text-center animate-fade-in">
          <CheckCircle2 className="h-12 w-12 text-success-600 mx-auto" />
          <h2 className="text-xl font-bold mt-4">Your question has been sent</h2>
          <p className="mt-2 text-sm text-ink-800 max-w-md mx-auto">
            Thank you. Henri will get back to you at the email address you provided.
            Your message is saved in your account under enquiries.
          </p>
          {credits && (
            <p className="mt-3 text-sm font-semibold text-ink-950">
              {credits.balance > 0 ? `You have ${credits.balance} question${credits.balance === 1 ? '' : 's'} left.` : 'Further questions are R15 each, or 10 for R100.'}
            </p>
          )}
          <div className="mt-6 flex justify-center gap-2">
            <button
              onClick={() => { setSent(false); setSubject(''); setMessage(''); }}
              className="btn-secondary text-sm"
            >
              Send another question
            </button>
            <Link to="/dashboard" className="btn-primary text-sm">Back to Home</Link>
          </div>
        </Card>
      ) : (
        <>
          {/* Enquiry form */}
          <Card className="p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-4">
              <MessageCircleQuestion className="h-5 w-5 text-incendo-600" />
              <h2 className="text-lg font-bold">Send your question</h2>
            </div>
            {!credits ? (
              !creditsError && <Spinner className="h-16" />
            ) : (
            <div className="space-y-5">
              <CreditStatus credits={credits} onBuy={() => setShowBuy((v) => !v)} />
              {(!canAsk || showBuy) && (
                <div className="relative rounded-2xl border border-ink-200 bg-ink-50/60 p-4 sm:p-5">
                  {canAsk && (
                    <button type="button" onClick={() => setShowBuy(false)} className="absolute top-3 right-3 h-8 w-8 rounded-full hover:bg-ink-950/5 flex items-center justify-center" aria-label="Close">
                      <X className="h-4 w-4 text-ink-700" />
                    </button>
                  )}
                  <p className="font-semibold text-ink-950 mb-4">Buy questions</p>
                  <BuyQuestions />
                </div>
              )}
            <form className="space-y-4" onSubmit={submit}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="ah-name">Name</label>
                  <input
                    id="ah-name"
                    name="name"
                    autoComplete="name"
                    maxLength={MAX_NAME}
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="ah-email">Email address</label>
                  <input
                    id="ah-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={MAX_EMAIL}
                    className="input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="ah-category">Topic</label>
                <select
                  id="ah-category"
                  className="input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {ENQUIRY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="ah-subject">Subject</label>
                <input
                  id="ah-subject"
                  maxLength={MAX_SUBJECT}
                  className="input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Structuring my race week"
                />
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label className="label" htmlFor="ah-message">Your question</label>
                  <span className={classNames('text-xs tabular-nums', remaining <= 50 ? 'text-warning-600 font-semibold' : 'text-ink-600')} aria-live="polite">
                    {remaining} characters left
                  </span>
                </div>
                <textarea
                  id="ah-message"
                  maxLength={MAX_QUESTION_CHARS}
                  className="input min-h-[140px]"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask one clear question. Add any key context, like your race, distance or current training."
                />
                <p className="mt-1.5 text-xs text-ink-600">One question per message, up to {MAX_QUESTION_CHARS} characters, so Henri can give you a focused answer.</p>
              </div>
              {error && <ErrorBanner message={error} />}
              <button type="submit" className="btn-primary w-full sm:w-auto" disabled={busy || !canAsk}>
                {busy ? <Spinner className="h-5" /> : <>{credits.freeAvailable ? 'Send My Free Question' : 'Send My Question'} <Send className="h-4 w-4" /></>}
              </button>
            </form>
            </div>
            )}
          </Card>

          <VideoMessagePromo />

          {/* Consultation */}
          <Card className="p-6 border-incendo-200 bg-incendo-50/60">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-incendo-500/10 flex items-center justify-center shrink-0">
                <CalendarCheck className="h-6 w-6 text-incendo-600" />
              </div>
              <div className="flex-1 min-w-0">
                <Badge variant="flame" className="mb-2">Personal consultation</Badge>
                <h2 className="text-lg font-bold">Want to chat directly?</h2>
                <p className="mt-1 text-sm text-ink-900">
                  Book a personal consultation with Henri to discuss your training, goals and race preparation.
                </p>
                <p className="mt-3 inline-flex items-baseline gap-1.5 rounded-xl bg-white border border-incendo-200 px-3 py-1.5">
                  <span className="font-display text-lg font-extrabold text-ink-950 tabular-nums">{CONSULT_PRICE}</span>
                  <span className="text-xs font-medium text-ink-700">for {CONSULT_LENGTH}</span>
                </p>
                <br />
                <a href={consultMailto} className="btn-primary mt-4">
                  Enquire About a Consultation <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function MyQuestionsCard({ questions, onOpenAnswer }: { questions: AskHenriEnquiry[]; onOpenAnswer: () => void }) {
  const [open, setOpen] = useState<string | null>(null);

  const toggle = (q: AskHenriEnquiry) => {
    const next = open === q.id ? null : q.id;
    setOpen(next);
    if (next && q.answer && !q.answer_seen_at) {
      markAnswerSeen(q.id).then(onOpenAnswer);
    }
  };

  return (
    <Card className="p-6 sm:p-8 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquareText className="h-5 w-5 text-incendo-600" />
        <h2 className="text-lg font-bold">My questions</h2>
      </div>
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
