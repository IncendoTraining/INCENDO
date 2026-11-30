import { type ReactNode, type MouseEvent } from 'react';
import { classNames } from '@/lib/format';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: (e: MouseEvent) => void;
}

export function Card({ children, className, hover, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={classNames('card', hover && 'card-hover cursor-pointer', className)}
    >
      {children}
    </div>
  );
}

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <header className="animate-fade-in max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-incendo-600">{eyebrow}</p>
      <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-ink-950 text-balance">{title}</h1>
      <p className="mt-2 text-sm sm:text-base text-ink-800">{subtitle}</p>
    </header>
  );
}

export function SectionTitle({ title, subtitle, className }: SectionTitleProps) {
  return (
    <div className={classNames('mb-6', className)}>
      <h2 className="text-2xl sm:text-3xl font-bold text-ink-950 text-balance">{title}</h2>
      {subtitle && <p className="mt-2 text-ink-700 text-sm sm:text-base">{subtitle}</p>}
    </div>
  );
}

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'flame' | 'success' | 'warning' | 'error' | 'sport';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const styles: Record<string, string> = {
    default: 'bg-ink-100 text-ink-900 border border-ink-200',
    flame: 'bg-incendo-500/10 text-incendo-600 border border-incendo-500/30',
    success: 'bg-success-500/15 text-success-600 border border-success-500/30',
    warning: 'bg-warning-500/15 text-warning-600 border border-warning-500/30',
    error: 'bg-error-500/15 text-error-600 border border-error-500/30',
    sport: 'bg-ink-100 text-ink-900 border border-ink-200',
  };
  return <span className={classNames('chip', styles[variant], className)}>{children}</span>;
}

interface SpinnerProps {
  className?: string;
}

export function Spinner({ className }: SpinnerProps) {
  return (
    <div className={classNames('flex items-center justify-center', className)}>
      <div className="h-6 w-6 rounded-full border-2 border-white/15 border-t-incendo-500 animate-spin" />
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="card p-10 text-center animate-fade-in">
      {icon && <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-50 text-ink-700">{icon}</div>}
      <h3 className="text-lg font-semibold text-ink-950">{title}</h3>
      {description && <p className="mt-2 text-sm text-ink-700 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

interface CategoryFilterProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  className?: string;
}

export function CategoryFilter({ label, value, onChange, options, className }: CategoryFilterProps) {
  return (
    <select
      className={classNames('input w-auto max-w-full', className)}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
    >
      {options.map((o) => <option key={o} value={o}>{o === 'All' ? `${label}: All` : o}</option>)}
    </select>
  );
}

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="rounded-xl border border-error-500/30 bg-error-500/10 px-4 py-3 text-sm text-error-600 flex items-start gap-3 animate-fade-in">
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="text-error-600/70 hover:text-error-600 text-xs underline">
          Dismiss
        </button>
      )}
    </div>
  );
}
