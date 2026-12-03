import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Save, LogOut, Shield, Video, Clock, CheckCircle2 } from 'lucide-react';
import { Card, SectionTitle, Badge, ErrorBanner, Spinner } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { usePlanActivations } from '@/lib/hooks';
import { useMyEnquiries } from '@/lib/learnHooks';
import { markAllAnswersSeen, hasUnseenAnswer } from '@/lib/askHenri';
import { MyQuestionsCard } from '@/components/MyQuestionsCard';
import { InstallAppCard } from '@/components/InstallApp';
import { ExitPlanModal } from '@/components/ExitPlanModal';
import { formatDay, occasionLabel, useMyVideoRequests, type VideoRequest } from '@/lib/videoMessages';
import type { PlanActivation } from '@/lib/types';

const VIDEO_STATUS: Record<Exclude<VideoRequest['status'], 'pending_payment'>, { label: string; variant: 'default' | 'flame' | 'success' | 'warning' | 'error' }> = {
  paid: { label: 'Received', variant: 'warning' },
  in_progress: { label: 'Recording', variant: 'flame' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'default' },
};

export function AccountPage() {
  const { profile, user, refreshProfile, signOut, isAdmin } = useAuth();
  const { activations, exitPlan } = usePlanActivations();
  const [exiting, setExiting] = useState<PlanActivation | null>(null);
  const { enquiries, loading: enquiriesLoading, reload: reloadEnquiries } = useMyEnquiries(user?.id ?? null);
  const { items: videoRequests, error: videoError } = useMyVideoRequests(user?.id);
  const navigate = useNavigate();

  // Clear the "new answer" nav badge as soon as the member opens their account,
  // same behaviour as the old Ask Henri page had for its own question list.
  useEffect(() => {
    if (!user?.id || enquiriesLoading) return;
    if (hasUnseenAnswer(enquiries)) {
      markAllAnswersSeen(user.id).then(reloadEnquiries);
    }
    // Only re-run when the loaded enquiry set actually changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, enquiriesLoading, enquiries]);

  const [firstName, setFirstName] = useState(profile?.first_name ?? '');
  const [lastName, setLastName] = useState(profile?.last_name ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');


  const saveProfile = async () => {
    setSavingProfile(true);
    setProfileMsg('');
    const { error } = await supabase.from('profiles').update({ first_name: firstName, last_name: lastName }).eq('id', user?.id);
    if (error) setProfileMsg('We could not save your profile. Please try again.');
    else { setProfileMsg('Profile updated.'); await refreshProfile(); }
    setSavingProfile(false);
  };

  const changePassword = async () => {
    setSavingPassword(true);
    setPasswordMsg('');
    setPasswordError('');
    if (newPassword.length < 8) { setPasswordError('New password must be at least 8 characters.'); setSavingPassword(false); return; }
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: user?.email ?? '', password: currentPassword });
    if (signInError) { setPasswordError('Current password is incorrect.'); setSavingPassword(false); return; }
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) { setPasswordError('We could not update your password. Please try again.'); setSavingPassword(false); return; }
    setPasswordMsg('Password updated.');
    setCurrentPassword('');
    setNewPassword('');
    setSavingPassword(false);
  };

  const handleSignOut = async () => {
    // Sign out first, then navigate with replace: true. If we navigate to '/'
    // before the session clears, RequireAuth on this page can still redirect
    // to /signup first (its own effect can run after ours). Navigating last,
    // with replace, always wins that race and lands on the landing page.
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <div className="surface-page space-y-6">
      <SectionTitle title="Account" subtitle="Your profile, security, training plans and questions." />

      {isAdmin && (
        <Card className="p-4 flex items-center gap-3 border-incendo-500/20">
          <Shield className="h-5 w-5 text-incendo-600" />
          <p className="text-sm text-ink-800">You have administrator access.</p>
          <Badge variant="flame">Admin</Badge>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-incendo-600" />
            <h3 className="text-sm font-semibold text-ink-900">Profile</h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="acc-fn">First name</label>
              <input id="acc-fn" name="firstName" autoComplete="given-name" className="input" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="acc-ln">Last name</label>
              <input id="acc-ln" name="lastName" autoComplete="family-name" className="input" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
              <input className="input pl-9 opacity-70" value={user?.email ?? ''} disabled />
            </div>
          </div>
          <button onClick={saveProfile} disabled={savingProfile} className="btn-primary">
            {savingProfile ? <Spinner className="h-5" /> : <><Save className="h-4 w-4" /> Save profile</>}
          </button>
          {profileMsg && <p className="text-xs text-success-600">{profileMsg}</p>}
        </Card>

        {/* Password */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-incendo-600" />
            <h3 className="text-sm font-semibold text-ink-900">Change password</h3>
          </div>
          <div>
            <label className="label" htmlFor="cur-pass">Current password</label>
            <input id="cur-pass" type="password" className="input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
          </div>
          <div>
            <label className="label" htmlFor="new-pass">New password</label>
            <input id="new-pass" type="password" className="input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" />
          </div>
          <button onClick={changePassword} disabled={savingPassword} className="btn-primary">
            {savingPassword ? <Spinner className="h-5" /> : <>Update password</>}
          </button>
          {passwordMsg && <p className="text-xs text-success-600">{passwordMsg}</p>}
          {passwordError && <ErrorBanner message={passwordError} />}
        </Card>
      </div>

      {/* My questions (was "My enquiries") */}
      <div>
        <SectionTitle title="My questions" subtitle="Questions you have sent Henri in the last 7 days, and his answers." />
        {enquiries.length === 0 ? (
          <Card className="p-5">
            <p className="text-sm text-ink-600">
              No recent questions.{' '}
              <Link to="/ask-henri" className="text-incendo-600 hover:underline">Ask Henri a question</Link>.
            </p>
          </Card>
        ) : (
          <MyQuestionsCard questions={enquiries} onOpenAnswer={reloadEnquiries} title="" />
        )}
      </div>

      {videoRequests.length > 0 && (
        <div>
          <SectionTitle title="Your video requests" subtitle="Personal videos you have ordered from Henri." />
          {videoError && <ErrorBanner message={videoError} />}
          <div className="space-y-2">
            {videoRequests.map((r) => {
              const s = r.status === 'pending_payment' ? null : VIDEO_STATUS[r.status];
              return (
                <Card key={r.id} className="p-4 flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-ink-100 text-ink-800 flex items-center justify-center shrink-0">
                    {r.status === 'delivered' ? <CheckCircle2 className="h-5 w-5 text-success-600" /> : <Video className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink-950 truncate">{occasionLabel(r.occasion)} for {r.recipient_name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-700">
                      <Clock className="h-3.5 w-3.5" />
                      {r.status === 'delivered' && r.delivered_at
                        ? `Emailed to ${r.delivery_email} on ${formatDay(r.delivered_at)}`
                        : r.due_by ? `Arriving by ${formatDay(r.due_by)} at ${r.delivery_email}` : `Will be emailed to ${r.delivery_email}`}
                    </p>
                  </div>
                  {s && <Badge variant={s.variant}>{s.label}</Badge>}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <Card className="p-5">
        <h3 className="text-sm font-semibold text-ink-900 mb-3">Your training plans</h3>
        {activations.length === 0 ? (
          <p className="text-sm text-ink-600">
            No plans started yet. <Link to="/plans" className="font-semibold text-incendo-600 hover:underline">Browse the plan library</Link>
          </p>
        ) : (
          <div className="space-y-2">
            {activations.map((a) => (
              <div key={a.id} className="flex items-center gap-2 rounded-xl border border-ink-200 bg-ink-50 pr-2 hover:border-ink-300 transition-colors">
                <Link to={`/plans/${a.product_id}`} className="flex flex-1 min-w-0 items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm text-ink-950 truncate">{a.product?.name ?? 'Training plan'}</p>
                    <p className="text-xs text-ink-600">Started {new Date(a.activation_date).toLocaleDateString()} · Week {a.current_week}</p>
                  </div>
                  {a.is_completed ? <Badge variant="success">Completed</Badge> : <Badge variant="flame">In progress</Badge>}
                </Link>
                <button
                  onClick={() => setExiting(a)}
                  className="btn-ghost shrink-0 px-3 text-xs text-ink-700 hover:text-error-600"
                  aria-label={`Exit ${a.product?.name ?? 'plan'}`}
                >
                  <LogOut className="h-3.5 w-3.5" /> Exit
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {exiting && (
        <ExitPlanModal
          planName={exiting.product?.name ?? 'this plan'}
          completed={exiting.is_completed}
          onClose={() => setExiting(null)}
          onConfirm={async () => {
            const ok = await exitPlan(exiting);
            if (ok) setExiting(null);
            return ok;
          }}
        />
      )}

      <InstallAppCard />

      <button onClick={handleSignOut} className="btn-secondary text-error-600 hover:text-error-500">
        <LogOut className="h-4 w-4" /> Log out
      </button>
    </div>
  );
}
