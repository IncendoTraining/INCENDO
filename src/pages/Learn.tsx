import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap, Search, PlayCircle, FileText, Lightbulb, ChevronRight,
} from 'lucide-react';
import { Card, Spinner, EmptyState, PageHeader, Badge } from '@/components/ui';
import { TipCarousel } from '@/components/TipCarousel';
import { useEducationalContent } from '@/lib/learnHooks';
import { youtubeId, type EducationalContentType, type EducationalContent } from '@/lib/learn';
import { classNames } from '@/lib/format';

const TYPE_META: Record<EducationalContentType, { label: string; icon: typeof PlayCircle; badge: 'flame' | 'default' | 'success' }> = {
  video: { label: 'Video', icon: PlayCircle, badge: 'flame' },
  article: { label: 'Article', icon: FileText, badge: 'default' },
  tip: { label: 'Tip', icon: Lightbulb, badge: 'success' },
};

export function LearnPage() {
  const { items: allItems, loading } = useEducationalContent();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const tips = useMemo(() => allItems.filter((i) => i.content_type === 'tip'), [allItems]);
  const items = useMemo(() => allItems.filter((i) => i.content_type !== 'tip'), [allItems]);
  const videos = useMemo(() => items.filter((i) => i.content_type === 'video'), [items]);
  const articles = useMemo(() => items.filter((i) => i.content_type === 'article'), [items]);

  const [tipCategory, setTipCategory] = useState('All');

  const tipCategories = useMemo(() => {
    const used = Array.from(new Set(tips.map((i) => i.category).filter(Boolean)));
    return ['All', ...used.sort((a, b) => a.localeCompare(b))];
  }, [tips]);

  const filteredTips = useMemo(
    () => (tipCategory === 'All' ? tips : tips.filter((t) => t.category === tipCategory)),
    [tips, tipCategory],
  );

  const categories = useMemo(() => {
    const used = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
    return ['All', ...used.sort((a, b) => a.localeCompare(b))];
  }, [items]);

  const matches = (i: (typeof items)[number]) => {
    const q = query.trim().toLowerCase();
    if (category !== 'All' && i.category !== category) return false;
    if (q && !(`${i.title} ${i.description ?? ''}`.toLowerCase().includes(q))) return false;
    return true;
  };
  const filteredVideos = useMemo(() => videos.filter(matches), [videos, query, category]);
  const filteredArticles = useMemo(() => articles.filter(matches), [articles, query, category]);
  const filtered = useMemo(() => items.filter(matches), [items, query, category]);

  const featured = items.find((i) => i.featured);

  if (loading) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }

  return (
    <div className="surface-page space-y-8">
      <PageHeader
        eyebrow="Free advice"
        title="Learn"
        subtitle="Videos, articles and quick tips from Henri to help you train smarter."
      />

      {/* Featured */}
      {featured && (
        <Link to={`/learn/${featured.id}`} className="block animate-fade-in">
          <Card hover className="overflow-hidden">
            <div className="grid sm:grid-cols-3">
              <Thumb item={featured} className="sm:h-44 h-36 w-full" />
              <div className="p-5 sm:col-span-2 flex flex-col">
                <Badge variant="flame" className="self-start">Featured</Badge>
                <h3 className="text-xl font-bold mt-2">{featured.title}</h3>
                {featured.description && (
                  <p className="mt-1 text-sm text-ink-800 line-clamp-3 flex-1">{featured.description}</p>
                )}
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-incendo-600">
                  {featured.content_type === 'video' ? 'Watch now' : 'Read more'} <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Card>
        </Link>
      )}

      {/* Quick tips */}
      {tips.length > 0 && (
        <section className="animate-fade-in">
          <h2 className="text-xl font-bold mb-4">Quick tips</h2>
          {tipCategories.length > 2 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-thin -mx-1 px-1 mb-4">
              {tipCategories.map((c) => (
                <button
                  key={c}
                  onClick={() => setTipCategory(c)}
                  className={classNames(
                    'chip border whitespace-nowrap transition-colors',
                    tipCategory === c
                      ? 'bg-incendo-500 text-white border-incendo-500'
                      : 'border-ink-200 text-ink-800 hover:bg-ink-50 hover:border-ink-300'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          {filteredTips.length > 0 ? (
            <TipCarousel tips={filteredTips} />
          ) : (
            <p className="text-sm text-ink-700">No tips in this category yet.</p>
          )}
        </section>
      )}

      {/* Search + filters */}
      <Card className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-600" />
          <input
            className="input pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search advice, e.g. open water, fuelling, taper…"
            aria-label="Search educational content"
          />
        </div>
        {categories.length > 2 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-thin -mx-1 px-1">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={classNames(
                'chip border whitespace-nowrap transition-colors',
                category === c
                  ? 'bg-incendo-500 text-white border-incendo-500'
                  : 'border-ink-200 text-ink-800 hover:bg-ink-50 hover:border-ink-300'
              )}
            >
              {c}
            </button>
          ))}
        </div>
        )}
      </Card>

      {/* Videos + Articles */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching content"
          description={items.length === 0
            ? 'The library is being stocked with training advice — check back soon.'
            : 'Try a different search term or category.'}
          icon={<GraduationCap className="h-7 w-7" />}
        />
      ) : (
        <>
          {filteredVideos.length > 0 && (
            <section className="animate-fade-in">
              <h2 className="text-xl font-bold mb-4">Videos</h2>
              <ContentGrid items={filteredVideos} />
            </section>
          )}
          {filteredArticles.length > 0 && (
            <section className="animate-fade-in">
              <h2 className="text-xl font-bold mb-4">Articles</h2>
              <ContentGrid items={filteredArticles} />
            </section>
          )}
        </>
      )}
    </div>
  );
}

function ContentGrid({ items }: { items: EducationalContent[] }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => {
        const meta = TYPE_META[item.content_type];
        return (
          <Link key={item.id} to={`/learn/${item.id}`} className="block">
            <Card hover className="overflow-hidden h-full flex flex-col">
              <Thumb item={item} className="h-36 w-full" />
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center gap-2">
                  <Badge variant={meta.badge}><meta.icon className="h-3 w-3" /> {meta.label}</Badge>
                  <span className="text-[11px] text-ink-600 truncate">{item.category}</span>
                </div>
                <h3 className="font-semibold mt-2">{item.title}</h3>
                {item.description && (
                  <p className="mt-1 text-sm text-ink-800 line-clamp-2 flex-1">{item.description}</p>
                )}
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

export function Thumb({ item, className }: { item: { thumbnail_url: string | null; youtube_url: string | null; content_type: string; title: string }; className?: string }) {
  const videoId = item.content_type === 'video' ? youtubeId(item.youtube_url) : null;
  const src = item.thumbnail_url ?? (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null);
  if (src) {
    return <img src={src} alt={item.title} className={classNames('object-cover bg-ink-100', className)} loading="lazy" />;
  }
  return (
    <div className={classNames('flex items-center justify-center bg-ink-100 text-ink-600', className)}>
      {item.content_type === 'video' ? <PlayCircle className="h-10 w-10" />
        : item.content_type === 'tip' ? <Lightbulb className="h-10 w-10" />
        : <FileText className="h-10 w-10" />}
    </div>
  );
}
