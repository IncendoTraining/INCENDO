import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail, Lock, User, ArrowRight, Flame, GraduationCap, Timer,
  Dumbbell, MessageCircleQuestion, CheckCircle2, CalendarDays, LogIn, ChevronDown, Video,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Card, ErrorBanner, Spinner } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useProducts } from '@/lib/hooks';
import { isFreePlan, priceLabel } from '@/lib/plans';
import { supabase } from '@/lib/supabase';

type Mode = 'signup' | 'forgot';

// `tag` marks what's already open to browse today, with no account. Everything else here
// still needs the free account to use (tracking progress, sending a question, activating a
// plan) — the account card below makes that distinction explicit, not just this list.
const FEATURES = [
  { icon: GraduationCap, title: 'Free training advice', text: 'Short, practical videos and articles from Henri on swim, bike, run and racing.', tag: 'Browse free', to: '/learn' },
  { icon: Timer, title: 'Structured training plans', text: 'Week-by-week programmes from beginner starter blocks to 70.3. Browse the library free; sign up to start one.', tag: 'Browse free', to: '/plans' },
  { icon: MessageCircleQuestion, title: 'Ask Henri', text: 'Send Henri your training questions and get expert answers by email. Your first question is free.', tag: 'Browse free', to: '/ask-henri' },
  { icon: Dumbbell, title: 'Your personal training area', text: 'Track every week and session, and pick up right where you left off.' },
  { icon: Video, title: 'Personal video messages', text: 'Race-day motivation or a birthday surprise, recorded by Henri.' },
];

export function LandingPage() {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { products } = useProducts();

  const [mode, setMode] = useState<Mode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (!loading && session) {
      const from = (location.state as { from?: string } | null)?.from;
      navigate(profile?.role === 'admin' && !from ? '/admin' : from ?? '/dashboard', { replace: true });
    }
  }, [loading, session, profile, navigate, location.state]);

  const handleSignUp = async () => {
    setError('');
    const from = (location.state as { from?: string } | null)?.from;
    if (!email.trim() || !password) {
      setError('Enter your email and a password.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { first_name: firstName.trim(), last_name: lastName.trim() } },
      });
      if (signUpError) {
        setError('We could not create your account with those details. Check your email and password and try again, or log in if you already have an account.');
        setBusy(false);
        return;
      }
      navigate(from ?? '/dashboard', { replace: true });
    } catch {
      setError('Network error. Please try again.');
    }
    setBusy(false);
  };

  const handleForgot = async () => {
    setError('');
    if (!email.trim()) {
      setError('Enter the email address on your account.');
      return;
    }
    setBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) {
        setError('We could not start the reset. Please try again.');
        setBusy(false);
        return;
      }
      setResetSent(true);
    } catch {
      setError('Network error. Please try again.');
    }
    setBusy(false);
  };

  const handleLogin = async () => {
    setLoginError('');
    const from = (location.state as { from?: string } | null)?.from;
    if (!email.trim() || !loginPassword) {
      setLoginError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password: loginPassword });
      if (signInError) {
        setLoginError('Incorrect email or password. New to INCENDO? Create a free account first.');
        setBusy(false);
        return;
      }
      navigate(from ?? '/dashboard', { replace: true });
    } catch {
      setLoginError('Network error. Please try again.');
    }
    setBusy(false);
  };

  const openLogin = () => {
    setMode('signup');
    setError('');
    setLoginOpen(true);
    // Scroll to the login card itself (not the top of the sign-up card above it), after
    // giving the panel's expand transition a moment to start so the final position is accurate.
    setTimeout(() => {
      document.getElementById('login-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const openSignup = () => {
    setMode('signup');
    setError('');
    setLoginOpen(false);
    document.getElementById('auth-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-incendo-radial">
        <header className="px-4 sm:px-6 lg:px-8 py-5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <Logo className="h-10 w-auto shrink-0" />
            <nav className="hidden sm:flex items-center gap-1">
              <Link to="/learn" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:text-ink-950 hover:bg-white/60 transition-colors">Learn</Link>
              <Link to="/plans" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:text-ink-950 hover:bg-white/60 transition-colors">Training Plans</Link>
              <Link to="/ask-henri" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:text-ink-950 hover:bg-white/60 transition-colors">Ask Henri</Link>
            </nav>
            <button onClick={openLogin} className="btn-ghost text-sm shrink-0">
              Log in
            </button>
          </div>
        </header>

        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-1 sm:pt-2">
          <div className="animate-fade-in">
            <div className="relative w-full overflow-hidden rounded-2xl shadow-card">
              <img
                src="/assets/images/hero-1671.webp"
                srcSet="/assets/images/hero-900.webp 900w, /assets/images/hero-1671.webp 1671w"
                sizes="(min-width: 1152px) 1104px, 100vw"
                width={1671}
                height={941}
                fetchPriority="high"
                decoding="async"
                alt="Athlete running at sunset"
                className="w-full h-64 sm:h-80 lg:h-96 object-cover object-[68%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/45 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent sm:hidden" />
              <div className="absolute inset-0 flex items-end sm:items-center">
                <div className="px-6 sm:px-10 lg:px-12 pb-7 sm:pb-0 max-w-2xl">
                  <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-incendo-300 [text-shadow:0_1px_8px_rgba(0,0,0,0.4)]">
                    <span className="h-px w-6 bg-incendo-400" aria-hidden /> Swim. Bike. Run.
                  </p>
                  <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.05] [text-shadow:0_2px_12px_rgba(0,0,0,0.4)]">
                    Train smarter.<br />
                    <span className="text-incendo-400">Race stronger.</span>
                  </h1>
                  <p className="mt-3 hidden sm:block text-base text-white/85 max-w-md leading-relaxed [text-shadow:0_1px_8px_rgba(0,0,0,0.4)]">
                    From your first sprint to your first 70.3, with coaching from an Olympic medallist.
                  </p>
                  <div className="mt-5 hidden sm:flex gap-3">
                    <button type="button" onClick={openSignup} className="btn-primary">
                      Join Free <ArrowRight className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={openLogin} className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20">
                      Log In
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="inline-flex items-center gap-1.5 chip bg-incendo-500/10 text-incendo-700 border border-incendo-500/30">
                <Flame className="h-3.5 w-3.5" /> Created by Henri Schoeman | Olympic Medallist
              </div>
              <p className="mt-4 text-base sm:text-lg text-ink-800 leading-relaxed max-w-xl">
                Expert advice, structured plans and direct access to Henri. Everything you need to
                learn, train and race with confidence, whatever level you are starting from.
              </p>
            </div>
          </div>
        </section>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-16">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-start pt-8 lg:pt-12">
            {/* What you get */}
            <div className="animate-fade-in">
              <p className="text-xs uppercase tracking-[0.2em] font-bold text-incendo-600 mb-4">What's inside</p>
              <div className="space-y-3 max-w-lg">
                {FEATURES.map((f) => {
                  const content = (
                    <>
                      <span className="h-10 w-10 rounded-xl bg-incendo-500/10 text-incendo-600 flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:bg-incendo-500 group-hover:text-white">
                        <f.icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-sm font-semibold text-ink-950">
                          {f.title}
                          {f.tag && <span className="rounded-full bg-success-500/10 px-2 py-0.5 text-[11px] font-semibold text-success-700">{f.tag}</span>}
                        </span>
                        <span className="block text-sm text-ink-700 leading-relaxed">{f.text}</span>
                        {f.to && <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-incendo-600">Browse for free <ArrowRight className="h-3 w-3" /></span>}
                      </span>
                    </>
                  );
                  const className = 'group flex items-start gap-4 rounded-2xl border border-ink-200 bg-white px-4 py-3.5 transition-all duration-300 hover:border-incendo-300 hover:shadow-card hover:-translate-y-0.5';
                  return f.to ? (
                    <Link key={f.title} to={f.to} className={className}>{content}</Link>
                  ) : (
                    <div key={f.title} className={className}>{content}</div>
                  );
                })}
              </div>
            </div>

            {/* Auth card */}
            <div id="auth-card" className="animate-fade-in scroll-mt-6">
              {mode === 'signup' && (
                <div className="mb-4 rounded-2xl border border-incendo-200 bg-incendo-50/60 px-4 py-3.5">
                  <p className="text-sm font-semibold text-ink-950">A free account gets you:</p>
                  <ul className="mt-2 space-y-1.5 text-sm text-ink-800">
                    <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> Your own training area to track every week and session</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> The free starter plan, ready to activate instantly</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> One free question to Ask Henri</li>
                  </ul>
                </div>
              )}
              <Card className="p-6 sm:p-8">
                {mode === 'signup' && (
                  <SignUpForm
                    firstName={firstName}
                    setFirstName={setFirstName}
                    lastName={lastName}
                    setLastName={setLastName}
                    email={email}
                    setEmail={setEmail}
                    password={password}
                    setPassword={setPassword}
                    confirmPassword={confirmPassword}
                    setConfirmPassword={setConfirmPassword}
                    onSubmit={handleSignUp}
                    busy={busy}
                    error={error}
                  />
                )}
                {mode === 'forgot' && (
                  <ForgotForm
                    email={email}
                    setEmail={setEmail}
                    onSubmit={handleForgot}
                    busy={busy}
                    error={error}
                    sent={resetSent}
                    onBack={() => { setMode('signup'); setError(''); setResetSent(false); setLoginOpen(true); }}
                  />
                )}
              </Card>
              {mode === 'signup' && (
                <LoginPanel
                  open={loginOpen}
                  onToggle={() => { setLoginOpen((o) => !o); setLoginError(''); }}
                  email={email}
                  setEmail={setEmail}
                  password={loginPassword}
                  setPassword={setLoginPassword}
                  onSubmit={handleLogin}
                  busy={busy}
                  error={loginError}
                  onForgot={() => { setMode('forgot'); setError(''); }}
                />
              )}
            </div>
          </div>

          {/* Available plans */}
          {products.length > 0 && (
            <div className="max-w-6xl mx-auto mt-20">
              <div className="text-center mb-8">
                <p className="text-xs uppercase tracking-[0.2em] font-bold text-incendo-600">Training plans</p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-ink-950">Find the plan for you</h2>
                <p className="mt-2 text-sm text-ink-800 max-w-md mx-auto">
                  Browse every plan free, no account needed. Sign up to start the free plan or unlock a paid one.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((p) => {
                  const free = isFreePlan(p) || p.price_cents <= 0;
                  return (
                    <Link key={p.id} to={`/plans/${p.id}`}>
                      <Card className="group p-6 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-incendo-300">
                        <div className="flex items-start justify-between mb-4">
                          <div className="h-11 w-11 rounded-xl bg-incendo-500/10 flex items-center justify-center transition-colors duration-300 group-hover:bg-incendo-500">
                            <Flame className="h-5 w-5 text-incendo-600 transition-colors duration-300 group-hover:text-white" />
                          </div>
                          <span className={free
                            ? 'rounded-full bg-incendo-500 px-2.5 py-1 text-xs font-bold text-white'
                            : 'rounded-full bg-ink-950 px-2.5 py-1 text-xs font-bold text-white tabular-nums'}>
                            {free ? 'FREE' : priceLabel(p)}
                          </span>
                        </div>
                        <h3 className="font-semibold text-ink-950 text-lg">{p.name}</h3>
                        {p.description && <p className="mt-1 text-sm text-ink-800 flex-1 line-clamp-4">{p.description}</p>}
                        <div className="mt-3 flex items-center gap-3 text-xs text-ink-600">
                          <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {p.duration_weeks} weeks</span>
                          {p.pdf_storage_path && <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success-600" /> Training guide</span>}
                        </div>
                        <span className="btn-secondary mt-5 w-full text-sm justify-center">
                          View plan <ArrowRight className="h-4 w-4" />
                        </span>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function SignUpForm({ firstName, setFirstName, lastName, setLastName, email, setEmail, password, setPassword, confirmPassword, setConfirmPassword, onSubmit, busy, error }: {
  firstName: string; setFirstName: (v: string) => void;
  lastName: string; setLastName: (v: string) => void;
  email: string; setEmail: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  confirmPassword: string; setConfirmPassword: (v: string) => void;
  onSubmit: () => void; busy: boolean; error: string;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-ink-950">Create your free account</h2>
      <p className="mt-2 text-sm text-ink-800">
        Takes less than a minute. Already purchased a plan? You can redeem your code after signing up.
      </p>
      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-success-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Includes a free 4-week Beginner Triathlon plan
      </p>
      <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="fn">First name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
              <input id="fn" name="firstName" autoComplete="given-name" className="input pl-9" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Alex" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="ln">Last name</label>
            <input id="ln" name="lastName" autoComplete="family-name" className="input" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Mokoena" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="su-email">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
            <input id="su-email" type="email" className="input pl-9" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="su-pass">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
            <input id="su-pass" type="password" className="input pl-9" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete="new-password" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="su-pass2">Confirm password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
            <input id="su-pass2" type="password" className="input pl-9" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat your password" autoComplete="new-password" />
          </div>
        </div>
        {error && <ErrorBanner message={error} />}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? <Spinner className="h-5" /> : <>Create free account <ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>
    </div>
  );
}

function LoginPanel({ open, onToggle, email, setEmail, password, setPassword, onSubmit, busy, error, onForgot }: {
  open: boolean; onToggle: () => void;
  email: string; setEmail: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  onSubmit: () => void; busy: boolean; error: string; onForgot: () => void;
}) {
  const emailRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.toggleAttribute('inert', !open);
    if (open) setTimeout(() => emailRef.current?.focus({ preventScroll: true }), 250);
  }, [open]);

  return (
    <div id="login-card" className={`mt-4 scroll-mt-6 rounded-2xl border bg-white shadow-card transition-colors duration-300 ${open ? 'border-incendo-500/40' : 'border-ink-200 hover:border-ink-300'}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="login-panel"
        className="w-full flex items-center gap-4 px-5 sm:px-6 py-4 text-left"
      >
        <span className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 ${open ? 'bg-incendo-500 text-white' : 'bg-incendo-500/10 text-incendo-600'}`}>
          <LogIn className="h-5 w-5" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-base font-bold text-ink-950">Already a member? Log in</span>
          <span className="block text-sm text-ink-700">Access your training plans and tools.</span>
        </span>
        <ChevronDown className={`h-5 w-5 text-ink-700 shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      <div
        id="login-panel"
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        ref={panelRef}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <form className="px-5 sm:px-6 pb-5 pt-1 space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
            <div>
              <label className="label" htmlFor="li-email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
                <input ref={emailRef} id="li-email" type="email" className="input pl-9" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="li-pass">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
                <input id="li-pass" type="password" className="input pl-9" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" />
              </div>
            </div>
            {error && <ErrorBanner message={error} />}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? <Spinner className="h-5" /> : <>Log in <ArrowRight className="h-4 w-4" /></>}
            </button>
            <div className="flex justify-end">
              <button type="button" onClick={onForgot} className="text-xs text-incendo-600 hover:text-incendo-700">
                Forgot password?
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function ForgotForm({ email, setEmail, onSubmit, busy, error, sent, onBack }: {
  email: string; setEmail: (v: string) => void;
  onSubmit: () => void; busy: boolean; error: string; sent: boolean; onBack: () => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-ink-800 mb-3">
        <Lock className="h-5 w-5" />
        <span className="text-xs uppercase tracking-wider font-semibold">Password reset</span>
      </div>
      <h2 className="text-2xl font-bold">Reset your password</h2>
      {sent ? (
        <>
          <p className="mt-2 text-sm text-ink-800">
            If an account exists for <span className="font-medium">{email.trim()}</span>, we've sent a
            password reset link. Check your inbox (and spam folder) and follow the link to set a new
            password.
          </p>
          <p className="mt-3 text-sm text-ink-800">
            No email after a few minutes? You may not have an account yet. Go back and create a free
            account with this email instead.
          </p>
          <button onClick={onBack} className="btn-primary w-full mt-6">
            Back to log in
          </button>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-ink-800">
            Enter the email address on your INCENDO account and we'll send you a link to set a new
            password.
          </p>
          <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
            <div>
              <label className="label" htmlFor="fp-email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
                <input
                  id="fp-email"
                  type="email"
                  className="input pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>
            {error && <ErrorBanner message={error} />}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? <Spinner className="h-5" /> : <>Send reset link <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
          <button onClick={onBack} className="mt-4 text-xs text-ink-600 hover:text-ink-800">
            Back to log in
          </button>
        </>
      )}
    </div>
  );
}
