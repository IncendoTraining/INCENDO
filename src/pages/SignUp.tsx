import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, CheckCircle2, LogIn, ChevronDown, ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Card, ErrorBanner, Spinner } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

type Mode = 'signup' | 'forgot';

// The dedicated join/log-in step, split out from Landing so that page can stay a short pitch.
// Reached from "Join Free" / "Log In" anywhere in the app, carrying `from` in router state so
// a visitor who clicked through from Learn, Plans or Ask Henri lands back where they were.
export function SignUpPage() {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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

  const from = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (!loading && session) {
      navigate(profile?.role === 'admin' && !from ? '/admin' : from ?? '/dashboard', { replace: true });
    }
  }, [loading, session, profile, navigate, from]);

  const handleSignUp = async () => {
    setError('');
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

  return (
    <div className="min-h-screen flex flex-col bg-incendo-radial">
      <header className="px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link to="/" aria-label="INCENDO home"><Logo className="h-9 w-auto" /></Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-950">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-md mx-auto">
          {mode === 'signup' && (
            <div className="mb-4 rounded-2xl border border-incendo-200 bg-incendo-50/60 px-4 py-3.5 animate-fade-in">
              <p className="text-sm font-semibold text-ink-950">A free account gets you:</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-800">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> Your own training area to track every week and session</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> The free starter plan, ready to activate instantly</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> One free question to Ask Henri</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> Add INCENDO to your home screen for quick access</li>
              </ul>
            </div>
          )}

          <Card className="p-6 sm:p-8 animate-fade-in">
            {mode === 'signup' && (
              <SignUpForm
                firstName={firstName} setFirstName={setFirstName}
                lastName={lastName} setLastName={setLastName}
                email={email} setEmail={setEmail}
                password={password} setPassword={setPassword}
                confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword}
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
      </main>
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
    <div className={`mt-4 rounded-2xl border bg-white shadow-card transition-colors duration-300 animate-fade-in ${open ? 'border-incendo-500/40' : 'border-ink-200 hover:border-ink-300'}`}>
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
