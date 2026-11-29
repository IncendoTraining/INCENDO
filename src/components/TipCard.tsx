import { Badge } from '@/components/ui';
import type { EducationalContent } from '@/lib/learn';

// Compact, read-in-place advice card: a category pill, a bold headline and a short
// paragraph of body text. Unlike videos/articles, tips are never clickable — there is
// no separate detail page for them, the card itself is the whole piece of advice.
export function TipCard({ tip, className }: { tip: Pick<EducationalContent, 'category' | 'title' | 'description' | 'body'>; className?: string }) {
  const text = tip.description || tip.body || '';
  return (
    <div className={`rounded-2xl border border-ink-200 bg-white p-6 ${className ?? ''}`}>
      <Badge variant="flame" className="uppercase tracking-wide text-[11px] font-bold">{tip.category}</Badge>
      <h3 className="mt-3 text-xl font-extrabold text-ink-950">{tip.title}</h3>
      {text && <p className="mt-3 text-ink-800 leading-relaxed">{text}</p>}
    </div>
  );
}
