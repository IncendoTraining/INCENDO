import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

// Lightweight header for pages a logged-out visitor can see (free Learn
// content). Deliberately simpler than AppLayout: no member nav, no account
// menu, no logout — just the brand and a clear path to join or log in.
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="h-[70%] flex items-center shrink-0" aria-label="INCENDO home">
            <Logo className="h-full w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/" className="btn-ghost text-sm">Log In</Link>
            <Link to="/" className="btn-primary text-sm">Join Free</Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
