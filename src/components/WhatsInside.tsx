import { Link } from 'react-router-dom';
import { GraduationCap, Timer, Dumbbell, MessageCircleQuestion, Video } from 'lucide-react';
import { classNames } from '@/lib/format';

// `tag` marks what's already open to browse today, with no account. Everything else here
// still needs the free account to use (tracking progress, sending a question, activating a
// plan). Personal video messages can be bought as a guest too, so it carries the same tag.
const FEATURES = [
  { icon: GraduationCap, title: 'Free training advice', tag: 'Browse free', to: '/learn' },
  { icon: Timer, title: 'Structured training plans', tag: 'Browse free', to: '/plans' },
  { icon: MessageCircleQuestion, title: 'Ask Henri', tag: 'Browse free', to: '/ask-henri' },
  { icon: Video, title: 'Personal video messages', tag: 'Browse free', to: '/video-message' },
  { icon: Dumbbell, title: 'Your personal training area' },
];

// Shared "What's inside" feature grid, used on both the landing page and the sign-up page.
export function WhatsInside({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="text-xs uppercase tracking-[0.2em] font-bold text-incendo-600 mb-4">What's inside</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {FEATURES.map((f) => {
          const content = (
            <>
              {f.tag && (
                <span className="absolute top-3 right-3 rounded-full bg-success-500/10 px-2 py-0.5 text-[11px] font-semibold text-success-700">
                  {f.tag}
                </span>
              )}
              <span className="h-12 w-12 rounded-xl bg-incendo-500/10 text-incendo-600 flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:bg-incendo-500 group-hover:text-white">
                <f.icon className="h-6 w-6" />
              </span>
              <span className="min-w-0 text-lg sm:text-xl font-bold text-ink-950">{f.title}</span>
            </>
          );
          const itemClassName = classNames(
            'group relative flex items-center gap-4 rounded-2xl border border-ink-200 bg-white px-4 py-4 transition-all duration-300 hover:border-incendo-300 hover:shadow-card hover:-translate-y-0.5',
          );
          return f.to ? (
            <Link key={f.title} to={f.to} className={itemClassName}>{content}</Link>
          ) : (
            <div key={f.title} className={itemClassName}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
