import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Send, MessageCircleQuestion, CalendarCheck, CheckCircle2, ExternalLink, X, Gift, UserPlus, Lock } from 'lucide-react';
import { Card, PageHeader, ErrorBanner, Spinner, Badge } from '@/components/ui';
import { SUPABASE_URL } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { ENQUIRY_CATEGORIES } from '@/lib/learn';
import { MAX_QUESTION_CHARS, submitQuestion, useQuestionCredits, useMyQuestions, markAllAnswersSeen, hasUnseenAnswer } from '@/lib/askHenri';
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

// A logged-out visitor can't actually send a question (the form is locked until they create a
// free account), but they may still have typed a subject/message to see what it looks like, or
// started filling it in before realising they need an account. Rather than let that vanish on
// the signup round trip, stash it here and restore it once they land back on this page signed in.
const DRAFT_KEY = 'incendo:ask-henri-draft';

interface AskHenriDraft {
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
}

function saveDraft(draft: AskHenriDraft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Best-effort only — losing the draft is no worse than today's behaviour.
  }
}

function loadDraft(): AskHenriDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as AskHenriDraft) : null;
  } catch {
    return null;
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore.
  }
}

export function AskHenriPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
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

  // Restore a draft left before a signup round trip (see handleCreateAccount below). Runs once
  // a signed-in user is available, so it fires right after landing back here post-signup.
  useEffect(() => {
    if (!user) return;
    const draft = loadDraft();
    if (!draft) return;
    setSubject(draft.subject);
    setCategory(draft.category);
    setMessage(draft.message);
    if (draft.name) setName(draft.name);
    clearDraft();
    // Only ever want to apply a pending draft once, right after user becomes available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const canAsk = hasQuestionAvailable(credits);
  const remaining = MAX_QUESTION_CHARS - message.length;

  // Logged-out visitors can't type into the form (see the lock overlay below), so this only
  // fires from the "Create Free Account" button. Save whatever they'd started — in practice
  // usually nothing yet, but this covers the field values already present, e.g. a prefilled
  // name — then send them to signup, landing back here afterwards via the `from` state.
  const handleCreateAccount = () => {
    saveDraft({ name, email, category, subject, message });
    navigate('/signup', { state: { from: '/ask-henri' } });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      handleCreateAccount();
      return;
    }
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
        <Card className="p-4 flex items-center justify-between gap-3 bg-ink-50 border-dashed">
          <p className="text-sm text-ink-700">See your past questions and Henri's answers from <Link to="/account" className="font-semibold text-incendo-600 hover:underline">your account</Link>.</p>
          <Badge variant="default">In your account</Badge>
        </Card>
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
              {user ? (
                <>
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
                </>
              ) : (
                <div className="flex items-center gap-3 rounded-2xl border border-success-500/30 bg-success-500/10 px-4 py-3">
                  <Gift className="h-5 w-5 text-success-700 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink-950">Your first question is free</p>
                    <p className="text-xs text-ink-700 leading-relaxed">Create a free account to send it. After that, questions are R15 each or 10 for R100. Receive 5 free questions when purchasing a plan.</p>
                  </div>
                </div>
              )}
            <form className="space-y-4" onSubmit={submit} aria-disabled={!user}>
              {/*
                Logged-out visitors can see the form so they know what to expect, but the fields
                are locked (disabled, not just styled) so nothing can be typed and then lost on
                the signup round trip. A transparent overlay button sits on top so a click or tap
                anywhere on the form starts account creation instead of landing in a dead field.
              */}
              <div className="relative">
                {!user && (
                  <button
                    type="button"
                    onClick={handleCreateAccount}
                    aria-label="Create a free account to write your question"
                    className="absolute inset-0 z-10 cursor-pointer rounded-xl"
                  />
                )}
                <fieldset disabled={!user} className="space-y-4 disabled:opacity-60">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label" htmlFor="ah-name">Name</label>
                      <input
                        id="ah-name"
                        name="name"
                        autoComplete="name"
                        maxLength={MAX_NAME}
                        className="input disabled:cursor-not-allowed"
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
                        className="input disabled:cursor-not-allowed"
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
                      className="input disabled:cursor-not-allowed"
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
                      className="input disabled:cursor-not-allowed"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Structuring my race week"
                    />
                  </div>
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label className="label flex items-center gap-1.5" htmlFor="ah-message">
                        Your question
                        {!user && <Lock className="h-3.5 w-3.5 text-ink-500" aria-hidden="true" />}
                      </label>
                      <span className={classNames('text-xs tabular-nums', remaining <= 50 ? 'text-warning-600 font-semibold' : 'text-ink-600')} aria-live="polite">
                        {remaining} characters left
                      </span>
                    </div>
                    <textarea
                      id="ah-message"
                      maxLength={MAX_QUESTION_CHARS}
                      className="input min-h-[140px] disabled:cursor-not-allowed"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={user ? 'Ask one clear question. Add any key context, like your race, distance or current training.' : 'Create a free account to write your question here.'}
                    />
                    <p className="mt-1.5 text-xs text-ink-600">One question per message, up to {MAX_QUESTION_CHARS} characters, so Henri can give you a focused answer.</p>
                  </div>
                </fieldset>
              </div>
              {error && <ErrorBanner message={error} />}
              <button
                type={user ? 'submit' : 'button'}
                onClick={user ? undefined : handleCreateAccount}
                className="btn-primary w-full sm:w-auto"
                disabled={busy || (!!user && !canAsk)}
              >
                {busy
                  ? <Spinner className="h-5" />
                  : !user
                    ? <>Create Free Account to Send <UserPlus className="h-4 w-4" /></>
                    : <>{credits.freeAvailable ? 'Send My Free Question' : 'Send My Question'} <Send className="h-4 w-4" /></>}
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
