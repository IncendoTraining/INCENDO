import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Circle, Clock, FileText, Moon, Trophy } from 'lucide-react';
import { useProductSessions } from '@/lib/hooks';
import { classNames, formatDuration } from '@/lib/format';
import { SPORT_META } from '@/components/sports';
import { Card, Spinner } from '@/components/ui';
import type { PlanActivation, TrainingSession } from '@/lib/types';

const DAY_MS = 86_400_000;

function mondayOf(d: Date) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

// Week 1 is the Monday-to-Sunday week the plan was started in; weekdays use 0 = Monday.
function planDay(activationDate: string, today: Date) {
  const weeks = Math.round((mondayOf(today).getTime() - mondayOf(new Date(activationDate)).getTime()) / (7 * DAY_MS));
  return { week: weeks + 1, day: (today.getDay() + 6) % 7 };
}

function useToday() {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setToday((prev) => (prev.toDateString() === now.toDateString() ? prev : now));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return today;
}

export function TodaySessionCard({ activation }: { activation: PlanActivation }) {
  const product = activation.product!;
  const today = useToday();
  const { sessions, loading, completions } = useProductSessions(product.id);
  const [saveError, setSaveError] = useState(false);

  const { week, day } = planDay(activation.activation_date, today);
  const finished = week > product.duration_weeks;
  const todays = sessions.filter((s) => s.week_number === week && s.day_of_week === day);

  const toggle = async (id: string) => {
    setSaveError(false);
    if (!(await completions.toggle(id))) setSaveError(true);
  };

  return (
    <Card className="overflow-hidden animate-fade-in">
      <div className="px-5 pt-4 pb-3 border-b border-ink-100">
        <p className="text-sm font-semibold text-ink-950 truncate">{product.name}</p>
      </div>

      <div className="p-5">
        {loading || completions.loading ? (
          <Spinner className="h-24" />
        ) : sessions.length === 0 ? (
          <Message icon={<FileText className="h-5 w-5" />} title="Your plan is in the training guide" text="Open the plan to see this week's training." />
        ) : finished ? (
          <Message icon={<Trophy className="h-5 w-5" />} title="Your plan dates are complete" text="Great work getting through every week. Finish any sessions you missed or pick your next plan." />
        ) : todays.length === 0 ? (
          <Message icon={<Moon className="h-5 w-5" />} title="Rest day" text="Nothing scheduled today. Recover well, eat well and sleep well, ready for tomorrow." />
        ) : (
          <ul className="space-y-3">
            {todays.map((s) => (
              <SessionRow key={s.id} session={s} done={!!completions.completions[s.id]?.is_completed} onToggle={() => toggle(s.id)} />
            ))}
          </ul>
        )}
        {saveError && <p className="mt-3 text-xs text-error-600">That could not be saved. Please try again.</p>}
      </div>
    </Card>
  );
}

function SessionRow({ session: s, done, onToggle }: { session: TrainingSession; done: boolean; onToggle: () => void }) {
  const meta = SPORT_META[s.sport];
  const Icon = meta.icon;
  return (
    <li className={classNames('rounded-xl border p-4 flex items-start gap-4 transition-colors', done ? 'border-success-400/50 bg-success-400/5' : 'border-ink-100 bg-white')}>
      <span className={classNames('h-11 w-11 rounded-xl flex items-center justify-center shrink-0', meta.bg)}>
        <Icon className={classNames('h-5 w-5', meta.color)} />
      </span>
      <Link to={`/training/session/${s.id}`} className="group flex-1 min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-700">{meta.label}</p>
        <p className={classNames('mt-0.5 font-semibold flex items-center gap-1', done ? 'text-ink-700 line-through decoration-success-500/60' : 'text-ink-950')}>
          {s.title}
          <ChevronRight className="h-4 w-4 text-ink-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-700">
          {s.duration_min ? <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatDuration(s.duration_min)}</span> : null}
          {s.intensity && <span>{s.intensity}</span>}
        </div>
        {s.objective && <p className="mt-2 text-sm text-ink-800 line-clamp-2">{s.objective}</p>}
      </Link>
      <button
        type="button"
        onClick={onToggle}
        aria-label={done ? 'Mark as not done' : 'Mark as done'}
        className={classNames('shrink-0 rounded-full p-1 transition-all active:scale-90', done ? 'text-success-600' : 'text-ink-400 hover:text-incendo-500')}
      >
        {done ? <CheckCircle2 className="h-7 w-7" /> : <Circle className="h-7 w-7" />}
      </button>
    </li>
  );
}

function Message({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="h-10 w-10 rounded-xl bg-incendo-500/10 text-incendo-600 flex items-center justify-center shrink-0">{icon}</span>
      <div>
        <p className="font-semibold text-ink-950">{title}</p>
        <p className="mt-0.5 text-sm text-ink-800">{text}</p>
      </div>
    </div>
  );
}
