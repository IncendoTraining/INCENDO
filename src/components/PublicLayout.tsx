import { type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, Library, MessageCircleQuestion } from 'lucide-react';
import { Logo } from './Logo';
import { classNames } from '@/lib/format';

// Lightweight header for pages a logged-out visitor can see (Learn, Ask
// Henri, Plans). Deliberately simpler than AppLayout: no account menu, no
// logout — just the brand, links between the public pages, and a clear path
// to join or log in, carrying the current page along so signing up returns
// the visitor right back to what they were looking at.
const PUBLIC_NAV = [
  { to: '/learn', label: 'Learn', icon: GraduationCap },
  { to: '/plans', label: 'Training Plans', icon: Library },
  { to: '/ask-henri', label: 'Ask Henri', icon: MessageCircleQuestion },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="h-[70%] flex items-center shrink-0" aria-label="INCENDO home">
            <Logo className="h-full w-auto" />
          </Link>

          <nav className="hidden sm:flex items-center gap-1">
            {PUBLIC_NAV.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to || location.pathname.startsWith(`${to}/`);
              return (
                <Link
                  key={to}
                  to={to}
                  className={classNames(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    active ? 'text-incendo-600 bg-incendo-50' : 'text-ink-700 hover:text-ink-950 hover:bg-ink-50',
                  )}
                >
                  <Icon className="h-4 w-4" /> {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link to="/signup" state={{ from: location.pathname }} className="btn-ghost text-sm">Log In</Link>
            <Link to="/signup" state={{ from: location.pathname }} className="btn-primary text-sm">Join Free</Link>
          </div>
        </div>

        {/* Mobile nav row — the links above are hidden below sm, so they move here instead of disappearing. */}
        <div className="sm:hidden border-t border-ink-100 px-4 py-2 flex items-center gap-1 overflow-x-auto">
          {PUBLIC_NAV.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to || location.pathname.startsWith(`${to}/`);
            return (
              <Link
                key={to}
                to={to}
                className={classNames(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                  active ? 'text-incendo-600 bg-incendo-50' : 'text-ink-700 hover:text-ink-950 hover:bg-ink-50',
                )}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </Link>
            );
          })}
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
