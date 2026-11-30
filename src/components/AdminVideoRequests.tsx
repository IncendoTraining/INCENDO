import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CalendarDays, CheckCircle2, Mail, PlayCircle, RefreshCw, Upload, Video, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Badge, Card, EmptyState, ErrorBanner, Spinner } from '@/components/ui';
import { formatDay, occasionLabel, type VideoRequest, type VideoRequestStatus } from '@/lib/videoMessages';
import { classNames } from '@/lib/format';

type Filter = 'open' | 'delivered' | 'cancelled';

const FILTERS: { key: Filter; label: string; statuses: VideoRequestStatus[] }[] = [
  { key: 'open', label: 'To record', statuses: ['paid', 'in_progress'] },
  { key: 'delivered', label: 'Delivered', statuses: ['delivered'] },
  { key: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
];

const STATUS_BADGE: Partial<Record<VideoRequestStatus, { label: string; variant: 'default' | 'flame' | 'success' | 'warning' }>> = {
  paid: { label: 'New', variant: 'warning' },
  in_progress: { label: 'Recording', variant: 'flame' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'default' },
};

export function VideoRequestsTab() {
  const [filter, setFilter] = useState<Filter>('open');
  const [items, setItems] = useState<VideoRequest[] | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const statuses = FILTERS.find((f) => f.key === filter)!.statuses;
    const { data, error: err } = await supabase
      .from('video_requests')
      .select('*')
      .in('status', statuses)
      .order('due_by', { ascending: true, nullsFirst: false });
    if (err) { setError('Could not load video requests.'); setItems([]); return; }
    setError('');
    setItems((data ?? []) as VideoRequest[]);
  }, [filter]);

  useEffect(() => { setItems(null); load(); }, [load]);

  const setStatus = async (r: VideoRequest, status: VideoRequestStatus) => {
    if (status === 'cancelled' && !confirm(`Cancel the video for ${r.recipient_name}? Any refund must be done in Yoco.`)) return;
    setBusyId(r.id);
    const { error: err } = await supabase
      .from('video_requests')
      .update({ status, delivered_at: status === 'delivered' ? new Date().toISOString() : null })
      .eq('id', r.id);
    setBusyId(null);
    if (err) { setError('Could not update this request. Please try again.'); return; }
    load();
  };

  const uploadVideo = async (r: VideoRequest, file: File) => {
    setUploadingId(r.id);
    setUploadError(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4';
    const path = `${r.id}/video-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('client-videos').upload(path, file, { upsert: true, contentType: file.type || 'video/mp4' });
    if (upErr) {
      console.error('Video upload failed:', upErr);
      setUploadError(`The video could not be uploaded: ${upErr.message}`);
      setUploadingId(null);
      return;
    }
    const { error: dbErr } = await supabase
      .from('video_requests')
      .update({ video_storage_path: path, status: 'delivered', delivered_at: new Date().toISOString() })
      .eq('id', r.id);
    setUploadingId(null);
    if (dbErr) { setUploadError('The video uploaded, but could not be linked to this request. Please try again.'); return; }
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={classNames('chip transition-colors', filter === f.key ? 'bg-ink-950 text-white border-ink-950' : 'hover:bg-ink-50')}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button onClick={load} className="btn-ghost text-sm"><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>

      {error && <ErrorBanner message={error} />}
      {uploadError && <ErrorBanner message={uploadError} />}

      {items === null ? (
        <Spinner className="h-32" />
      ) : items.length === 0 ? (
        <EmptyState icon={<Video className="h-6 w-6" />} title="No video requests here" description="Paid video message requests will appear here with everything Henri needs to record them." />
      ) : (
        items.map((r) => {
          const overdue = (r.status === 'paid' || r.status === 'in_progress') && r.due_by && new Date(r.due_by) < new Date();
          const badge = STATUS_BADGE[r.status];
          return (
            <Card key={r.id} className={classNames('p-5 sm:p-6 space-y-4', overdue && 'border-error-400')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-incendo-600">{occasionLabel(r.occasion)}</p>
                  <h3 className="mt-1 text-lg font-bold text-ink-950">For {r.recipient_name}</h3>
                  {r.from_name && <p className="text-sm text-ink-700">From {r.from_name}</p>}
                </div>
                {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
              </div>

              <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {r.name_pronunciation && <Detail label="Say the name as" value={r.name_pronunciation} />}
                {r.event_name && <Detail label="Event / occasion" value={r.event_name} />}
                {r.event_date && <Detail label="Event date" value={formatDay(r.event_date)} />}
                {r.paid_at && <Detail label="Paid" value={formatDay(r.paid_at)} />}
              </dl>

              <div className="rounded-xl bg-ink-50 p-4">
                <p className="text-xs font-semibold text-ink-700 mb-1">What to say</p>
                <p className="text-sm text-ink-950 whitespace-pre-wrap leading-relaxed">{r.details}</p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <a href={`mailto:${r.delivery_email}?subject=${encodeURIComponent(`Your personal video from Henri Schoeman`)}`} className="inline-flex items-center gap-1.5 font-medium text-incendo-600 hover:underline">
                  <Mail className="h-4 w-4" /> {r.delivery_email}
                </a>
                {r.status === 'delivered' && r.delivered_at ? (
                  <span className="inline-flex items-center gap-1.5 text-success-700"><CheckCircle2 className="h-4 w-4" /> Sent {formatDay(r.delivered_at)}</span>
                ) : r.due_by && r.status !== 'cancelled' ? (
                  <span className={classNames('inline-flex items-center gap-1.5', overdue ? 'text-error-600 font-semibold' : 'text-ink-700')}>
                    {overdue ? <AlertTriangle className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
                    {overdue ? 'Overdue since' : 'Due by'} {formatDay(r.due_by)}
                  </span>
                ) : null}
              </div>

              {r.video_storage_path && (
                <p className="flex items-center gap-1.5 text-xs text-success-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Video uploaded{r.video_uploaded_at ? ` ${formatDay(r.video_uploaded_at)}` : ''} — the client can download it from their account.
                </p>
              )}

              {(r.status === 'paid' || r.status === 'in_progress') && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {r.status === 'paid' && (
                    <button disabled={busyId === r.id} onClick={() => setStatus(r, 'in_progress')} className="btn-secondary text-sm">
                      <PlayCircle className="h-4 w-4" /> Mark Recording
                    </button>
                  )}
                  <UploadVideoButton busy={uploadingId === r.id} onFile={(f) => uploadVideo(r, f)} />
                  <button disabled={busyId === r.id} onClick={() => setStatus(r, 'delivered')} className="btn-ghost text-sm">
                    <CheckCircle2 className="h-4 w-4" /> Mark Delivered (no file)
                  </button>
                  <button disabled={busyId === r.id} onClick={() => setStatus(r, 'cancelled')} className="btn-ghost text-sm text-error-600">
                    <XCircle className="h-4 w-4" /> Cancel
                  </button>
                </div>
              )}

              {r.status === 'delivered' && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <UploadVideoButton busy={uploadingId === r.id} onFile={(f) => uploadVideo(r, f)} label={r.video_storage_path ? 'Replace video' : 'Upload video'} />
                </div>
              )}
            </Card>
          );
        })
      )}
    </div>
  );
}

function UploadVideoButton({ busy, onFile, label }: { busy: boolean; onFile: (file: File) => void; label?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <label className={classNames('btn-primary text-sm cursor-pointer', busy && 'opacity-60 pointer-events-none')}>
      {busy ? <Spinner className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
      {busy ? 'Uploading…' : (label ?? 'Upload video')}
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/*"
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          if (inputRef.current) inputRef.current.value = '';
        }}
      />
    </label>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-700">{label}</dt>
      <dd className="font-medium text-ink-950">{value}</dd>
    </div>
  );
}
