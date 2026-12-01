import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  GraduationCap,
  Library,
  Dumbbell,
  MessageCircleQuestion,
  User as UserIcon,
  LogOut,
  Shield,
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '@/lib/auth';
import { classNames } from '@/lib/format';
import { useMyQuestions, hasUnseenAnswer } from '@/lib/askHenri';

// Small flame-mark badge used to flag a new Henri answer on the profile icon.
// Swaps automatically to a plain dot if the transparent flame asset isn't in
// public/assets/images yet, so nothing breaks before that file is added.
function NotificationBadge({ className }: { className?: string }) {
  const [imgOk, setImgOk] = useState(true);
  return imgOk ? (
    <img
      src="/assets/images/incendo-flame-badge.png"
      alt=""
      aria-label="New answer from Henri"
      className={classNames('absolute h-3.5 w-3.5 drop-shadow-sm', className)}
      onError={() => setImgOk(false)}
    />
  ) : (
    <span className={classNames('absolute h-2 w-2 rounded-full bg-incendo-500', className)} aria-label="New answer from Henri" />
  );
}

const NAV = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/plans', label: 'Training Plans', icon: Library },
  { to: '/learn', label: 'Learn', icon: GraduationCap },
  { to: '/my-training', label: 'My Training', icon: Dumbbell },
  { to: '/ask-henri', label: 'Ask Henri', icon: MessageCircleQuestion },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, profile, signOut, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { questions: myQuestions } = useMyQuestions(user?.id);
  const hasNewAnswer = hasUnseenAnswer(myQuestions);

  const isActive = (to: string) =>
    location.pathname === to || location.pathname.startsWith(to + '/');

  const handleSignOut = async () => {
    // Navigate away from any RequireAuth-gated route first — clearing the session
    // while still on one would make it redirect to /signup before we get to '/'.
    navigate('/');
    await signOut();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/dashboard" className="h-[70%] flex items-center shrink-0" aria-label="INCENDO home">
            <Logo className="h-full w-auto" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={classNames(
                  'relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive(item.to)
                    ? 'text-incendo-600 bg-incendo-50'
                    : 'text-ink-800 hover:text-ink-950 hover:bg-ink-100'
                )}
              >
                <span className="relative">
                  <item.icon className="h-4 w-4" />
                </span>
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            <Link
              to="/account"
              className={classNames(
                'hidden sm:flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                isActive('/account') ? 'bg-ink-100 text-ink-950' : 'text-ink-800 hover:text-ink-950 hover:bg-ink-100'
              )}
            >
              <span className="relative">
                <UserIcon className="h-4 w-4" />
                {hasNewAnswer && <NotificationBadge className="-top-1 -right-1" />}
              </span>
              <span className="max-w-[120px] truncate">
                {profile?.first_name || profile?.email || 'Account'}
              </span>
            </Link>
            <button
              onClick={handleSignOut}
              className="hidden sm:flex btn-ghost px-3 py-2"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
            <button
              className="sm:hidden btn-ghost p-2 relative"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle account menu"
            >
              <UserIcon className="h-5 w-5" />
              {hasNewAnswer && <NotificationBadge className="top-0 right-0" />}
            </button>
          </div>
        </div>

        {/* Small-screen account menu (nav lives in the bottom bar) */}
        {menuOpen && (
          <div className="sm:hidden border-t border-ink-200 bg-white animate-fade-in">
            <div className="px-4 py-3 space-y-1">
              <Link
                to="/account"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-800 hover:bg-ink-100"
              >
                <span className="relative">
                  <UserIcon className="h-4 w-4" />
                  {hasNewAnswer && <NotificationBadge className="-top-1 -right-2.5" />}
                </span>
                {profile?.first_name || 'Account'} — profile & settings
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-800 hover:bg-ink-100"
                >
                  <Shield className="h-4 w-4" /> Admin dashboard
                </Link>
              )}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-800 hover:bg-ink-100"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0">{children}</main>

      {/* Footer (hidden on mobile — bottom nav takes that space) */}
      <footer className="hidden lg:block border-t border-ink-200 bg-white mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <Logo className="h-8 w-auto" />
          <p className="text-xs text-ink-600 text-center">
            INCENDO Training · Structured training. Smarter racing. Better performance.
          </p>
          <div className="flex items-center gap-4 text-xs">
            {isAdmin && (
              <Link to="/admin" className="text-ink-800 hover:text-incendo-600">Admin</Link>
            )}
            <Link to="/account" className="text-ink-800 hover:text-incendo-600">Account</Link>
          </div>
        </div>
      </footer>

      {/* Mobile bottom navigation — the five main sections */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-ink-200 bg-white/95 backdrop-blur-md no-tap-highlight pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
        aria-label="Main navigation"
      >
        <div className="grid grid-cols-5 px-2 pt-1">
          {NAV.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={classNames(
                  'flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-medium leading-tight transition-colors',
                  active ? 'text-incendo-600' : 'text-ink-700 hover:text-ink-950'
                )}
              >
                <span className="relative">
                  <item.icon className={classNames('h-5 w-5', active && 'stroke-[2.4]')} />
                </span>
                <span className="text-center">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
