import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Sparkles, MessageCircleQuestion, Clock, Target, Flame, StickyNote } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useProductSessions } from '@/lib/hooks';
import { Card, Spinner, EmptyState, Badge, SectionTitle } from '@/components/ui';
import { SPORT_META } from '@/components/sports';
import { formatDuration, classNames } from '@/lib/format';

export function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { sessions, loading, completions } = useProductSessions(null);
  const { toggle } = completions;
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const session = sessions.find((s) => s.id === id);
  const completion = id ? completions.completions[id] : undefined;

  useEffect(() => {
    setNotes(completion?.personal_notes ?? '');
  }, [completion?.personal_notes]);

  // Need entitlement product to load sessions; useProductSessions(null) won't load.
  // Instead, load the session directly by id.
  const [directSession, setDirectSession] = useState<typeof session>(undefined);
  const [directLoading, setDirectLoading] = useState(true);
  useEffect(() => {
    if (!id) return;
    let active = true;
    setDirectLoading(true);
    supabase
      .from('training_sessions')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setDirectSession(data as never);
        setDirectLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  // Use direct session if the hook didn't load it (different product)
  const s = session ?? directSession;

  if (loading || directLoading) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }

  if (!s) {
    return (
      <div className="surface-page">
        <EmptyState title="Session not found" description="This session may have been removed or you don't have access." />
      </div>
    );
  }

  const meta = SPORT_META[s.sport];
  const done = !!completion?.is_completed;

  const toggleComplete = async () => {
    if (!user || !id) return;
    setSaving(true);
    const ok = await toggle(id);
    if (!ok) {
      setSaveError('We could not save that. Check your connection and try again.');
    } else {
      setSaveError('');
    }
    setSaving(false);
  };

  const saveNotes = async () => {
    if (!user || !completion || completion.id.startsWith('optimistic-')) return;
    setSaving(true);
    const { error } = await supabase.from('workout_completions').update({ personal_notes: notes }).eq('id', completion.id);
    if (error) {
      setSaveError('We could not save your notes. Please try again.');
    } else {
      setSaveError('');
    }
    setSaving(false);
  };

  return (
    <div className="surface-page space-y-6">
      <Link to={`/training/week/${s.week_number}?product=${s.product_id}`} className="inline-flex items-center gap-1.5 text-sm text-ink-700 hover:text-ink-950">
        <ArrowLeft className="h-4 w-4" /> Week {s.week_number}
      </Link>

      {/* Session header */}
      <Card className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className={`h-14 w-14 rounded-2xl ${meta.bg} flex items-center justify-center shrink-0`}>
            <meta.icon className={`h-7 w-7 ${meta.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <Badge variant="sport">{meta.label}</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink-950 mt-2">{s.title}</h1>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink-700">
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {formatDuration(s.duration_min)}</span>
              {s.intensity && <span className="flex items-center gap-1.5"><Flame className="h-4 w-4" /> {s.intensity}</span>}
            </div>
          </div>
        </div>

        <button
          onClick={toggleComplete}
          disabled={saving}
          aria-pressed={done}
          className={classNames(
            'mt-6 w-full sm:w-auto transition-colors',
            done ? 'btn-secondary border-success-500/40 text-success-600' : 'btn-primary'
          )}
        >
          {done ? <><CheckCircle2 className="h-4 w-4 text-success-600" /> Completed</> : <><Circle className="h-4 w-4" /> Mark as complete</>}
        </button>
        {saveError && <p className="mt-3 text-sm text-error-600">{saveError}</p>}
      </Card>

      {/* Details */}
      {(s.objective || s.warmup || s.main_set || s.cooldown || s.target_pace || s.target_power || s.target_hr || s.coach_notes) ? (
        <div className="grid lg:grid-cols-2 gap-4">
          {s.objective && <DetailBlock icon={Target} title="Session objective" body={s.objective} />}
          {s.warmup && <DetailBlock title="Warm-up" body={s.warmup} />}
          {s.main_set && <DetailBlock title="Main set" body={s.main_set} highlight />}
          {s.cooldown && <DetailBlock title="Cool-down" body={s.cooldown} />}
          {(s.target_pace || s.target_power || s.target_hr) && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-ink-900 mb-3">Targets</h3>
              <div className="space-y-2 text-sm">
                {s.target_pace && <Row label="Pace" value={s.target_pace} />}
                {s.target_power && <Row label="Power" value={s.target_power} />}
                {s.target_hr && <Row label="Heart rate" value={s.target_hr} />}
              </div>
            </Card>
          )}
          {s.coach_notes && <DetailBlock title="Coach's notes" body={s.coach_notes} />}
        </div>
      ) : (
        <EmptyState
          title="Detailed structure not added yet"
          description="This session is part of your plan but the detailed structure hasn't been added. Refer to your full training PDF for the complete workout."
          icon={<Sparkles className="h-7 w-7" />}
          action={<Link to={`/training/pdf/${s.product_id}`} className="btn-primary">Open full PDF</Link>}
        />
      )}

      {/* Personal notes */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <StickyNote className="h-4 w-4 text-incendo-600" />
          <h3 className="text-sm font-semibold text-ink-900">Personal notes</h3>
        </div>
        <textarea
          className="input min-h-[100px] resize-y"
          placeholder="How did this session feel? Note anything for next time."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button onClick={saveNotes} disabled={saving || !completion} className="btn-secondary mt-3">
          {saving ? 'Saving…' : 'Save notes'}
        </button>
        {!completion && <p className="mt-2 text-xs text-ink-600">Mark the session complete first to save notes.</p>}
      </Card>

      {/* Ask Henri */}
      <Card className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-incendo-500/10 flex items-center justify-center">
            <MessageCircleQuestion className="h-5 w-5 text-incendo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink-950">Have a question about this session?</p>
            <p className="text-xs text-ink-700">Ask Henri for guidance.</p>
          </div>
        </div>
        <Link to="/ask-henri" className="btn-secondary">Ask Henri</Link>
      </Card>
    </div>
  );
}

function DetailBlock({ title, body, icon: Icon, highlight }: { title: string; body: string; icon?: typeof Target; highlight?: boolean }) {
  return (
    <Card className={classNames('p-5', highlight && 'border-incendo-500/20')}>
      <h3 className="text-sm font-semibold text-ink-900 mb-2 flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-incendo-600" />}
        {title}
      </h3>
      <p className="text-sm text-ink-800 whitespace-pre-line leading-relaxed">{body}</p>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-600">{label}</span>
      <span className="text-ink-950 font-medium">{value}</span>
    </div>
  );
}
