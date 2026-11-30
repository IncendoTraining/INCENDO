import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Card, ErrorBanner, Spinner } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

// The dedicated join step, split out from Landing so that page can stay a short pitch, and split
// from the log-in page so this one stays focused purely on creating a new account — no log-in
// form competing for attention here. Reached from "Join Free" anywhere in the app, carrying `from`
// in router state so a visitor who clicked through from Learn, Plans or Ask Henri lands back where
// they were.
export function SignUpPage() {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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
          <div className="mb-4 rounded-2xl border border-incendo-200 bg-incendo-50/60 px-4 py-3.5 animate-fade-in">
            <p className="text-sm font-semibold text-ink-950">A free account gets you:</p>
            <ul className="mt-2 space-y-1.5 text-sm text-ink-800">
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> Your own training area to track every week and session</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> The free starter plan, ready to activate instantly</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> One free question to Ask Henri</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-incendo-600 shrink-0" /> Add INCENDO to your home screen for quick access</li>
            </ul>
          </div>

          <Card className="p-6 sm:p-8 animate-fade-in">
            <h2 className="text-2xl font-bold text-ink-950">Create your free account</h2>
            <p className="mt-2 text-sm text-ink-800">
              Takes less than a minute.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-success-700">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Includes a free 4-week Beginner Triathlon plan
            </p>
            <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); handleSignUp(); }}>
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
          </Card>

          <div className="mt-4 text-center animate-fade-in">
            <p className="text-sm text-ink-800">
              Already a member?{' '}
              <Link to="/login" state={{ from }} className="font-semibold text-incendo-600 hover:text-incendo-700">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
