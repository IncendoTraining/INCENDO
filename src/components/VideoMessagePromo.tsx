import { Link } from 'react-router-dom';
import { ChevronRight, Video } from 'lucide-react';
import { VIDEO_PRICE_LABEL } from '@/lib/videoMessages';

export function VideoMessagePromo() {
  return (
    <Link
      to="/video-message"
      className="group relative block overflow-hidden rounded-2xl bg-ink-950 p-6 sm:p-8 transition-transform duration-300 hover:-translate-y-0.5"
    >
      <div className="absolute inset-0 bg-[radial-gradient(70%_120%_at_100%_0%,rgba(255,87,87,0.35),transparent_60%)]" aria-hidden />
      <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="h-14 w-14 rounded-2xl bg-incendo-500 flex items-center justify-center shrink-0 shadow-lg shadow-incendo-500/30">
          <Video className="h-7 w-7 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-incendo-300">New: personal video</p>
          <h3 className="mt-1 text-lg font-bold text-white">Get a video message from Henri</h3>
          <p className="mt-1 text-sm text-white/75 max-w-xl leading-relaxed">
            Race motivation, training advice, a birthday surprise or a message for a fan. Up to 2 minutes, emailed within 7 days.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink-950 shrink-0 transition-colors group-hover:bg-incendo-50">
          {VIDEO_PRICE_LABEL} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
