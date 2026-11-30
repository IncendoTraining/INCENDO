import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle, FileText } from 'lucide-react';
import { useEntitlements, useProduct } from '@/lib/hooks';
import { canAccessPlan } from '@/lib/plans';
import { useAuth } from '@/lib/auth';
import { EmptyState, Spinner } from '@/components/ui';
import { PdfGuideViewer } from '@/components/PdfGuideViewer';

export function PdfViewerPage() {
  const { productId } = useParams<{ productId: string }>();
  const { product, loading } = useProduct(productId ?? null);
  const { entitlements, loading: entLoading } = useEntitlements();
  const { user } = useAuth();

  if (loading || entLoading) return <div className="surface-page"><Spinner className="h-32" /></div>;

  if (!product || !canAccessPlan(product, entitlements, !!user)) {
    return (
      <div className="surface-page">
        <EmptyState
          title="Guide not available"
          description="You don't have access to this training guide."
          icon={<AlertCircle className="h-7 w-7" />}
          action={<Link to="/plans" className="btn-primary">Plan Library</Link>}
        />
      </div>
    );
  }

  return (
    <div className="surface-page space-y-4">
      <Link to={`/plans/${product.id}`} className="inline-flex items-center gap-1.5 text-sm text-ink-700 hover:text-ink-950 transition-colors">
        <ArrowLeft className="h-4 w-4" /> {product.name}
      </Link>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-incendo-600">Training Guide</p>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold text-ink-950">{product.name}</h1>
      </div>
      {product.pdf_storage_path ? (
        <PdfGuideViewer productId={product.id} pdfPath={product.pdf_storage_path} />
      ) : (
        <EmptyState title="Guide coming soon" description="The training guide for this programme hasn't been added yet." icon={<FileText className="h-7 w-7" />} />
      )}
    </div>
  );
}
