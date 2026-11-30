import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Card, ErrorBanner, Spinner } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

type Mode = 'login' | 'forgot';

// The dedicated log-in page, split out from SignUp so a returning member gets a clean, focused
// form with no "create an account" clutter. Reached from "Log In" anywhere in the app, carrying
// `from` in router state so logging in returns the visitor right back to what they were looking at.
export function LoginPage() {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  // Always open this page at the top, however far down the previous page someone scrolled
  // before clicking "Log In".
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    if (!loading && session) {
      navigate(profile?.role === 'admin' && !from ? '/admin' : from ?? '/dashboard', { replace: true });
    }
  }, [loading, session, profile, navigate, from]);

  const handleLogin = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) {
        setError('Incorrect email or password. New to INCENDO? Create a free account instead.');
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

      <main className="flex-1 flex items-center px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-md mx-auto w-full">
          <Card className="p-6 sm:p-10 animate-fade-in">
            {mode === 'login' ? (
              <div>
                <h2 className="text-3xl font-bold text-ink-950">Welcome back</h2>
                <p className="mt-2 text-sm text-ink-800">Log in to access your training plans and tools.</p>
                <form className="mt-8 space-y-5" onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
                  <div>
                    <label className="label" htmlFor="li-email">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
                      <input
                        id="li-email"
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
                  <div>
                    <label className="label" htmlFor="li-pass">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
                      <input id="li-pass" type="password" className="input pl-9" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" />
                    </div>
                  </div>
                  {error && <ErrorBanner message={error} />}
                  <button type="submit" className="btn-primary w-full text-base py-3" disabled={busy}>
                    {busy ? <Spinner className="h-5" /> : <>Log in <ArrowRight className="h-4 w-4" /></>}
                  </button>
                  <div className="flex justify-center">
                    <button type="button" onClick={() => { setMode('forgot'); setError(''); }} className="text-sm text-incendo-600 hover:text-incendo-700">
                      Forgot password?
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <ForgotForm
                email={email}
                setEmail={setEmail}
                onSubmit={handleForgot}
                busy={busy}
                error={error}
                sent={resetSent}
                onBack={() => { setMode('login'); setError(''); setResetSent(false); }}
              />
            )}
          </Card>

          {mode === 'login' && (
            <div className="mt-5 rounded-2xl border border-ink-200 bg-white px-5 py-4 text-center animate-fade-in">
              <p className="text-sm text-ink-800">New to INCENDO?</p>
              <Link to="/signup" state={{ from }} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-incendo-600 hover:text-incendo-700">
                Create your free account <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-ink-600">
                <CheckCircle2 className="h-3.5 w-3.5 text-incendo-600 shrink-0" /> Includes a free 4-week training plan
              </p>
            </div>
          )}
        </div>
      </main>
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
