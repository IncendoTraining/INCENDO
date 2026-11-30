import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, PlayCircle, Lightbulb, FileText, CalendarDays } from 'lucide-react';
import { Card, Spinner, EmptyState, Badge, ErrorBanner } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { useDocumentMeta } from '@/lib/hooks';
import { Thumb } from './Learn';
import { youtubeId, type EducationalContent } from '@/lib/learn';

export function LearnDetailPage() {
  const { contentId } = useParams<{ contentId: string }>();
  const [item, setItem] = useState<EducationalContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    supabase
      .from('educational_content')
      .select('*')
      .eq('id', contentId ?? '')
      .eq('published', true)
      .maybeSingle()
      .then(({ data, error: loadErr }) => {
        if (!active) return;
        if (loadErr) setError('We could not load this content. Please try again.');
        setItem((data as EducationalContent) ?? null);
        setLoading(false);
      });
    return () => { active = false; };
  }, [contentId]);

  useDocumentMeta(
    item ? `${item.title} | INCENDO Training` : 'INCENDO Training',
    item?.description ?? undefined,
  );

  if (loading) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }

  if (!item) {
    return (
      <div className="surface-page">
        <EmptyState
          title={error ? 'Content unavailable' : 'Content not found'}
          description={error || 'This piece of advice may have been removed or is not published yet.'}
          action={<Link to="/learn" className="btn-primary">Back to Learn</Link>}
        />
      </div>
    );
  }

  const videoId = item.content_type === 'video' ? youtubeId(item.youtube_url) : null;
  const TypeIcon = item.content_type === 'video' ? PlayCircle : item.content_type === 'tip' ? Lightbulb : FileText;
  const typeLabel = item.content_type === 'video' ? 'Video' : item.content_type === 'tip' ? 'Tip' : 'Article';

  const paragraphs = (item.body ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Optional YouTube embeds inside article bodies, on their own line: [youtube: <url>]
  const renderBlock = (p: string, idx: number) => {
    const match = p.match(/^\[youtube:\s*(.+)\]$/i);
    if (match) {
      const id = youtubeId(match[1]);
      if (id) {
        return (
          <div key={idx} className="aspect-video w-full rounded-xl overflow-hidden bg-ink-950">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}`}
              title="Embedded video"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        );
      }
    }
    return <p key={idx} className="text-ink-900 leading-relaxed">{p}</p>;
  };

  return (
    <div className="surface-page max-w-3xl space-y-6">
      <Link to="/learn" className="inline-flex items-center gap-1.5 text-sm text-ink-800 hover:text-incendo-600">
        <ArrowLeft className="h-4 w-4" /> Learn
      </Link>

      <article className="space-y-5 animate-fade-in">
        {videoId ? (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-ink-950 shadow-card">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title={item.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <Thumb item={item} className="w-full h-52 sm:h-64 rounded-2xl" />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="flame"><TypeIcon className="h-3 w-3" /> {typeLabel}</Badge>
          <Badge variant="default">{item.category}</Badge>
          <span className="flex items-center gap-1.5 text-xs text-ink-600">
            <CalendarDays className="h-3.5 w-3.5" />
            {new Date(item.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold">{item.title}</h1>

        {item.description && <p className="text-lg text-ink-800 leading-relaxed">{item.description}</p>}

        {paragraphs.length > 0 && (
          <div className="space-y-4">{paragraphs.map(renderBlock)}</div>
        )}
      </article>

      <Card className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1">
          <p className="text-sm font-semibold">Want advice tailored to you?</p>
          <p className="text-xs text-ink-800 mt-0.5">Send Henri your training question, or explore the INCENDO plan library.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/ask-henri" className="btn-secondary text-sm">Ask Henri</Link>
          <Link to="/plans" className="btn-primary text-sm">View plans</Link>
        </div>
      </Card>
    </div>
  );
}
