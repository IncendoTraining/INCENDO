import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2, Loader2, Lock, ScanLine } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { supabase } from '@/lib/supabase';
import { classNames } from '@/lib/format';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 3;

interface Props {
  productId: string;
  pdfPath: string;
  compact?: boolean;
}

export function PdfGuideViewer({ productId, pdfPath, compact }: Props) {
  const [doc, setDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState('');
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const taskRef = useRef<pdfjsLib.RenderTask | null>(null);

  useEffect(() => {
    let active = true;
    let loaded: pdfjsLib.PDFDocumentProxy | null = null;
    setLoading(true);
    setError('');
    (async () => {
      try {
        // Private bucket + 60s signed URL: the storage policy only signs for members with plan access.
        const { data, error: sErr } = await supabase.storage.from('training-pdfs').createSignedUrl(pdfPath, 60);
        if (sErr || !data?.signedUrl) throw sErr ?? new Error('No signed URL');
        loaded = await pdfjsLib.getDocument({ url: data.signedUrl }).promise;
        if (!active) { loaded.cleanup(); return; }
        setDoc(loaded);
        setPage(1);
      } catch (err) {
        console.error('Guide load failed:', err);
        if (active) setError('We could not open this training guide. Check your connection and try again.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      loaded?.cleanup();
    };
  }, [productId, pdfPath]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc, loading]);

  const render = useCallback(async () => {
    if (!doc || !canvasRef.current || width === 0) return;
    taskRef.current?.cancel();
    setRendering(true);
    try {
      const p = await doc.getPage(page);
      const base = p.getViewport({ scale: 1 });
      const fit = width / base.width;
      const dpr = window.devicePixelRatio || 1;
      const viewport = p.getViewport({ scale: fit * zoom * dpr });
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = `${viewport.width / dpr}px`;
      canvas.style.height = `${viewport.height / dpr}px`;
      const task = p.render({ canvas, canvasContext: ctx, viewport });
      taskRef.current = task;
      await task.promise;
    } catch (err) {
      if ((err as Error)?.name !== 'RenderingCancelledException') console.error('Render failed:', err);
    } finally {
      setRendering(false);
    }
  }, [doc, page, zoom, width]);

  useEffect(() => { render(); }, [render]);

  const pages = doc?.numPages ?? 0;
  const go = useCallback((delta: number) => {
    setPage((p) => Math.min(Math.max(1, p + delta), pages || 1));
    frameRef.current?.parentElement?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) e.preventDefault();
      if (!compact && e.target === document.body) {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, compact]);

  return (
    <div
      className="rounded-2xl border border-ink-200 bg-ink-950 overflow-hidden select-none print:hidden"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-ink-900 text-white">
        <div className="flex items-center gap-1">
          <ToolbarButton label="Previous page" onClick={() => go(-1)} disabled={page <= 1}><ChevronLeft className="h-4 w-4" /></ToolbarButton>
          <span className="text-xs tabular-nums min-w-[56px] text-center text-white/90">{pages ? `${page} / ${pages}` : '– / –'}</span>
          <ToolbarButton label="Next page" onClick={() => go(1)} disabled={page >= pages}><ChevronRight className="h-4 w-4" /></ToolbarButton>
        </div>
        <div className="flex items-center gap-1">
          <ToolbarButton label="Zoom out" onClick={() => setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.25).toFixed(2)))} disabled={zoom <= MIN_ZOOM}><ZoomOut className="h-4 w-4" /></ToolbarButton>
          <button onClick={() => setZoom(1)} className="text-xs tabular-nums w-14 h-8 rounded-lg text-white/90 hover:bg-white/10 transition-colors flex items-center justify-center gap-1" aria-label="Fit to width">
            {zoom === 1 ? <><ScanLine className="h-3.5 w-3.5" /> Fit</> : `${Math.round(zoom * 100)}%`}
          </button>
          <ToolbarButton label="Zoom in" onClick={() => setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.25).toFixed(2)))} disabled={zoom >= MAX_ZOOM}><ZoomIn className="h-4 w-4" /></ToolbarButton>
          {compact && (
            <Link to={`/training/pdf/${productId}`} className="ml-1 h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors" aria-label="Open full screen">
              <Maximize2 className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      <div className={classNames('overflow-auto overscroll-contain bg-ink-800/60 p-2 sm:p-4', compact ? 'h-[60vh] max-h-[640px]' : 'h-[calc(100vh-220px)] min-h-[420px]')}>
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-white/80">
            <Loader2 className="h-7 w-7 animate-spin text-incendo-400" />
            <p className="text-sm">Opening your training guide…</p>
          </div>
        ) : error ? (
          <div className="h-full flex items-center justify-center px-6 text-center text-sm text-white/90">{error}</div>
        ) : (
          <div ref={frameRef} className="relative mx-auto w-full">
            <canvas ref={canvasRef} className={classNames('mx-auto block rounded-md bg-white shadow-2xl transition-opacity duration-200', rendering && 'opacity-80')} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-1.5 px-3 py-2 bg-ink-900 text-[11px] text-white/70">
        <Lock className="h-3 w-3" /> View-only guide for INCENDO members
      </div>
    </div>
  );
}

function ToolbarButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} className="h-8 w-8 rounded-lg flex items-center justify-center text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors">
      {children}
    </button>
  );
}
