import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { Card, ErrorBanner, Spinner } from '@/components/ui';
import { Logo } from '@/components/Logo';
import { supabase } from '@/lib/supabase';

// Screen reached from the password-reset email link. Supabase delivers the
// recovery session in the URL fragment; detectSessionInUrl picks it up, so a
// signed-in updateUser() call here sets the new password.
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError('The reset link is invalid or has expired. Request a new one from the login screen.');
        setBusy(false);
        return;
      }
      setDone(true);
    } catch {
      setError('Network error. Please try again.');
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-incendo-radial">
      <header className="px-4 sm:px-6 lg:px-8 py-5">
        <Logo className="h-10 w-auto" />
      </header>
      <main className="flex-1 flex items-start justify-center px-4 pt-6 sm:pt-16 pb-16">
        <Card className="p-6 sm:p-8 w-full max-w-md animate-fade-in">
          <div className="flex items-center gap-2 text-incendo-600 mb-3">
            <Lock className="h-5 w-5" />
            <span className="text-xs uppercase tracking-wider font-semibold">Set a new password</span>
          </div>
          {done ? (
            <>
              <h2 className="text-2xl font-bold">Password updated</h2>
              <p className="mt-2 text-sm text-ink-800">
                Your password has been changed. You can now use it to log in.
              </p>
              <button onClick={() => navigate('/', { replace: true })} className="btn-primary w-full mt-6">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold">Choose a new password</h2>
              <p className="mt-2 text-sm text-ink-800">
                Enter a new password for your INCENDO account.
              </p>
              <form className="mt-6 space-y-4" onSubmit={submit}>
                <div>
                  <label className="label" htmlFor="rp-pass">New password</label>
                  <input
                    id="rp-pass"
                    type="password"
                    className="input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="label" htmlFor="rp-confirm">Confirm new password</label>
                  <input
                    id="rp-confirm"
                    type="password"
                    className="input"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat the new password"
                    autoComplete="new-password"
                  />
                </div>
                {error && <ErrorBanner message={error} />}
                <button type="submit" className="btn-primary w-full" disabled={busy}>
                  {busy ? <Spinner className="h-5" /> : <>Set new password <ArrowRight className="h-4 w-4" /></>}
                </button>
              </form>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
