import { useState, useEffect, useCallback } from 'react';
import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useBranding } from '@/lib/hooks';
import { useEducationalContentAdmin, useEnquiriesAdmin } from '@/lib/learnHooks';
import { LEARN_CATEGORIES, ENQUIRY_CATEGORIES, youtubeId } from '@/lib/learn';
import type { EducationalContent, EducationalContentType, AskHenriEnquiry, EnquiryStatus } from '@/lib/learn';
import { Card, Badge, ErrorBanner, Spinner, EmptyState } from '@/components/ui';
import { ProductForm } from '@/components/AdminProductForm';
import { priceLabel } from '@/lib/plans';
import { formatDuration, classNames } from '@/lib/format';
import type { Product, AccessCode, Profile, Entitlement } from '@/lib/types';
import {
  Package, KeyRound, Users, Plus, Trash2, Archive, Copy, Check, RefreshCw, Upload,
  Ban, Power, FileText, X, ChevronDown, ChevronUp, GraduationCap, Inbox, Pencil, CreditCard, Video,
} from 'lucide-react';
import { PaymentsTab } from '@/components/AdminPayments';
import { VideoRequestsTab } from '@/components/AdminVideoRequests';

type Tab = 'products' | 'codes' | 'payments' | 'customers' | 'library' | 'enquiries' | 'videos' | 'content';

export function AdminPage() {
  const [tab, setTab] = useState<Tab>('enquiries');

  return (
    <div className="surface-page space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink-950">Admin Dashboard</h1>
        <p className="text-sm text-ink-700 mt-1">Manage training plans, access codes, customers and content.</p>
      </div>

      <div className="flex gap-1 overflow-x-auto scrollbar-thin">
        {([
          { key: 'enquiries', label: 'Enquiries', icon: Inbox },
          { key: 'videos', label: 'Video Requests', icon: Video },
          { key: 'payments', label: 'Payments', icon: CreditCard },
          { key: 'customers', label: 'Customers', icon: Users },
          { key: 'codes', label: 'Access Codes', icon: KeyRound },
          { key: 'products', label: 'Training Plans', icon: Package },
          { key: 'library', label: 'Learn Library', icon: GraduationCap },
          { key: 'content', label: 'Branding', icon: FileText },
        ] as { key: Tab; label: string; icon: typeof Package }[]).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={classNames(
              'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap',
              tab === t.key ? 'bg-incendo-500/10 text-incendo-600 border border-incendo-500/30' : 'text-ink-700 hover:text-ink-950 hover:bg-ink-50 border border-transparent'
            )}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'products' && <ProductsTab />}
      {tab === 'codes' && <CodesTab />}
      {tab === 'payments' && <PaymentsTab />}
      {tab === 'customers' && <CustomersTab />}
      {tab === 'library' && <LibraryTab />}
      {tab === 'enquiries' && <EnquiriesTab />}
      {tab === 'videos' && <VideoRequestsTab />}
      {tab === 'content' && <ContentTab />}
    </div>
  );
}

// ---------- Products ----------
function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    setProducts((data ?? []) as Product[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const archiveProduct = async (id: string) => {
    if (!confirm('Archive this plan? It will be hidden from members, but their history is kept.')) return;
    const { error } = await supabase.from('products').update({ is_active: false, archived_at: new Date().toISOString() }).eq('id', id);
    if (error) alert('Could not archive this plan. Please try again.');
    load();
  };

  if (loading) return <Spinner className="h-32" />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-ink-950">Training products</h2>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-primary text-sm">
          <Plus className="h-4 w-4" /> New product
        </button>
      </div>

      {products.length === 0 ? (
        <EmptyState title="No products yet" description="Create your first training product to get started." icon={<Package className="h-7 w-7" />} />
      ) : (
        <div className="space-y-2">
          {products.map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-ink-950 truncate">{p.name}</p>
                    {p.archived_at ? <Badge variant="default">Archived</Badge> : p.is_active ? <Badge variant="success">Active</Badge> : <Badge variant="error">Disabled</Badge>}
                    <Badge variant={p.access_type === 'free' ? 'flame' : 'default'}>{priceLabel(p)}</Badge>
                    {p.pdf_storage_path && <Badge variant="flame">PDF</Badge>}
                  </div>
                  <p className="text-xs text-ink-600 mt-1">{p.duration_weeks} weeks · {p.description ?? 'No description'}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => { setEditing(p); setShowForm(true); }} className="btn-ghost p-2 text-xs">Edit</button>
                  {!p.archived_at && (
                    <button onClick={() => archiveProduct(p.id)} className="btn-ghost p-2 text-xs text-error-600" aria-label="Archive"><Archive className="h-4 w-4" /></button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <ProductForm
          product={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSaved={() => { setShowForm(false); setEditing(null); load(); }}
        />
      )}
    </div>
  );
}

// ---------- Codes ----------
function CodesTab() {
  const { session } = useAuth();
  const [codes, setCodes] = useState<(AccessCode & { product_name?: string; redeemed_email?: string })[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGen, setShowGen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data: codesData } = await supabase
      .from('access_codes')
      .select('*, product:products(name)')
      .order('created_at', { ascending: false })
      .limit(200);
    const { data: prods } = await supabase.from('products').select('*').order('name');
    setProducts((prods ?? []) as Product[]);
    setCodes((codesData ?? []) as never);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const revoke = async (id: string) => {
    await fetch(`${SUPABASE_URL}/functions/v1/admin-generate-codes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ action: 'revoke', codeId: id }),
    });
    load();
  };
  const reactivate = async (id: string) => {
    await fetch(`${SUPABASE_URL}/functions/v1/admin-generate-codes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ action: 'reactivate', codeId: id }),
    });
    load();
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  const exportCsv = () => {
    const rows = [['Code', 'Product', 'Status', 'Redeemed by', 'Redeemed at', 'Expires', 'Created']];
    for (const c of codes) {
      rows.push([
        c.plaintext ?? '(hidden)',
        c.product_name ?? '',
        c.is_revoked ? 'Revoked' : c.redeemed_by ? 'Redeemed' : 'Unused',
        c.redeemed_email ?? '',
        c.redeemed_at ?? '',
        c.expires_at ?? '',
        c.created_at,
      ]);
    }
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'incendo-access-codes.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <Spinner className="h-32" />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-ink-950">Access codes</h2>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="btn-secondary text-sm">Export CSV</button>
          <button onClick={() => setShowGen(true)} className="btn-primary text-sm"><Plus className="h-4 w-4" /> Generate codes</button>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {codes.length === 0 ? (
        <EmptyState title="No codes yet" description="Generate access codes for your training products." icon={<KeyRound className="h-7 w-7" />} />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="bg-ink-50">
                <tr className="text-left text-ink-700 text-xs uppercase tracking-wider">
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Redeemed</th>
                  <th className="px-4 py-3 font-medium">Expires</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => {
                  const status = c.is_revoked ? 'revoked' : c.redeemed_by ? 'redeemed' : 'unused';
                  return (
                    <tr key={c.id} className="border-t border-ink-200">
                      <td className="px-4 py-3 font-mono text-xs text-ink-900">
                        {c.plaintext ? (
                          <div className="flex items-center gap-2">
                            <span className="text-incendo-600">{c.plaintext}</span>
                            <button onClick={() => copyCode(c.plaintext!)} className="text-ink-600 hover:text-ink-950">
                              {copied === c.plaintext ? <Check className="h-3.5 w-3.5 text-success-600" /> : <Copy className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        ) : (
                          <span className="text-ink-600">••••••••••</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink-800 text-xs">{(c as unknown as { product?: { name?: string } }).product?.name ?? '—'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={status === 'unused' ? 'success' : status === 'redeemed' ? 'flame' : 'error'}>
                          {status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-600">{c.redeemed_at ? new Date(c.redeemed_at).toLocaleDateString() : '—'}</td>
                      <td className="px-4 py-3 text-xs text-ink-600">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : '—'}</td>
                      <td className="px-4 py-3">
                        {c.is_revoked ? (
                          <button onClick={() => reactivate(c.id)} className="btn-ghost p-1.5 text-xs text-success-600"><Power className="h-3.5 w-3.5" /></button>
                        ) : (
                          <button onClick={() => revoke(c.id)} className="btn-ghost p-1.5 text-xs text-error-600"><Ban className="h-3.5 w-3.5" /></button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {showGen && (
        <GenerateCodesModal
          products={products}
          accessToken={session?.access_token}
          onClose={() => setShowGen(false)}
          onGenerated={() => { setShowGen(false); load(); }}
        />
      )}
    </div>
  );
}

function GenerateCodesModal({ products, accessToken, onClose, onGenerated }: {
  products: Product[]; accessToken?: string; onClose: () => void; onGenerated: () => void;
}) {
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [count, setCount] = useState(1);
  const [label, setLabel] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isReusable, setIsReusable] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<{ id: string; plaintext: string }[]>([]);
  const [error, setError] = useState('');
  const [copiedAll, setCopiedAll] = useState(false);

  const generate = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-generate-codes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ action: 'generate', productId, count, label, expiresAt: expiresAt || null, isReusable }),
      });
      const data = await res.json();
      if (!res.ok || data.error) { setError(data.error || 'Generation failed.'); setGenerating(false); return; }
      setGenerated(data.codes);
    } catch { setError('Network error.'); }
    setGenerating(false);
  };

  const copyAll = () => {
    navigator.clipboard.writeText(generated.map((c) => c.plaintext).join('\n'));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-sm" onClick={onClose}>
      <Card className="p-6 w-full max-w-md max-h-[90vh] overflow-y-auto scrollbar-thin" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-ink-950">Generate access codes</h3>
          <button onClick={onClose} className="btn-ghost p-1"><X className="h-5 w-5" /></button>
        </div>

        {generated.length === 0 ? (
          <div className="space-y-3">
            <div><label className="label">Product</label>
              <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Count</label><input type="number" min={1} max={100} className="input" value={count} onChange={(e) => setCount(parseInt(e.target.value) || 1)} /></div>
              <div><label className="label">Expires</label><input type="date" className="input" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} /></div>
            </div>
            <div><label className="label">Label (optional)</label><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Jan batch" /></div>
            <label className="flex items-center gap-2 text-sm text-ink-800 cursor-pointer">
              <input type="checkbox" checked={isReusable} onChange={(e) => setIsReusable(e.target.checked)} className="h-4 w-4 rounded border-ink-300 bg-ink-50 accent-incendo-500" />
              Reusable (multiple redemptions)
            </label>
            {error && <ErrorBanner message={error} />}
            <button onClick={generate} disabled={generating || !productId} className="btn-primary w-full">
              {generating ? <Spinner className="h-5" /> : <>Generate {count} code{count > 1 ? 's' : ''}</>}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-success-600">Generated {generated.length} code{generated.length > 1 ? 's' : ''}. Copy now — plaintext is only shown once.</p>
            <div className="space-y-1 max-h-[300px] overflow-y-auto scrollbar-thin">
              {generated.map((c) => (
                <div key={c.id} className="flex items-center gap-2 rounded-lg bg-ink-50 px-3 py-2">
                  <span className="font-mono text-sm text-incendo-600 flex-1">{c.plaintext}</span>
                  <button onClick={() => navigator.clipboard.writeText(c.plaintext)} className="text-ink-600 hover:text-ink-950"><Copy className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
            <button onClick={copyAll} className="btn-secondary w-full text-sm">
              {copiedAll ? <><Check className="h-4 w-4 text-success-600" /> Copied all</> : <>Copy all</>}
            </button>
            <button onClick={onGenerated} className="btn-primary w-full">Done</button>
          </div>
        )}
      </Card>
    </div>
  );
}

// ---------- Customers ----------
function CustomersTab() {
  const [profiles, setProfiles] = useState<(Profile & { entitlements?: Entitlement[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: profs } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    const { data: ents } = await supabase.from('entitlements').select('*, product:products(name)').order('granted_at', { ascending: false });
    const map: Record<string, Entitlement[]> = {};
    for (const e of (ents ?? [])) {
      const uid = (e as Entitlement).user_id;
      (map[uid] ??= []).push(e as Entitlement);
    }
    setProfiles((profs ?? []).map((p) => ({ ...(p as Profile), entitlements: map[(p as Profile).id] ?? [] })));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const revokeEntitlement = async (id: string) => {
    if (!confirm('Revoke this entitlement?')) return;
    await supabase.from('entitlements').update({ is_active: false, revoked_at: new Date().toISOString(), revoked_reason: 'Admin revocation' }).eq('id', id);
    load();
  };

  if (loading) return <Spinner className="h-32" />;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-ink-950">Customers</h2>
      {profiles.length === 0 ? (
        <EmptyState title="No customers yet" description="Customers will appear here after they redeem codes." icon={<Users className="h-7 w-7" />} />
      ) : (
        <div className="space-y-2">
          {profiles.map((p) => (
            <Card key={p.id} className="p-0">
              <button
                onClick={() => setExpanded(expanded === p.id ? null : p.id)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <div>
                  <p className="text-sm font-medium text-ink-950">{p.first_name} {p.last_name}</p>
                  <p className="text-xs text-ink-600">{p.email} · {p.entitlements?.filter((e) => e.is_active).length ?? 0} active plan(s)</p>
                </div>
                <div className="flex items-center gap-2">
                  {p.role === 'admin' && <Badge variant="flame">Admin</Badge>}
                  <Badge variant={p.account_status === 'active' ? 'success' : 'error'}>{p.account_status}</Badge>
                  {expanded === p.id ? <ChevronUp className="h-4 w-4 text-ink-700" /> : <ChevronDown className="h-4 w-4 text-ink-700" />}
                </div>
              </button>
              {expanded === p.id && (
                <div className="border-t border-ink-200 p-4 space-y-2">
                  <p className="text-xs text-ink-600">Last login: {p.last_login_at ? new Date(p.last_login_at).toLocaleString() : 'Never'}</p>
                  <p className="text-xs text-ink-600">Joined: {new Date(p.created_at).toLocaleDateString()}</p>
                  {p.entitlements && p.entitlements.length > 0 ? (
                    <div className="space-y-1.5 mt-2">
                      <p className="text-xs font-semibold text-ink-800 uppercase tracking-wider">Entitlements</p>
                      {p.entitlements.map((e) => (
                        <div key={e.id} className="flex items-center justify-between rounded-lg bg-ink-50 px-3 py-2">
                          <div>
                            <p className="text-sm text-ink-900">{(e as unknown as { product?: { name?: string } }).product?.name ?? 'Plan'}</p>
                            <p className="text-xs text-ink-600">{e.source} · {new Date(e.granted_at).toLocaleDateString()}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {e.is_active ? <Badge variant="success">Active</Badge> : <Badge variant="error">Revoked</Badge>}
                            {e.is_active && <button onClick={() => revokeEntitlement(e.id)} className="btn-ghost p-1 text-xs text-error-600"><Ban className="h-3.5 w-3.5" /></button>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-600">No entitlements.</p>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Content ----------
function ContentTab() {
  const [keys, setKeys] = useState<{ key: string; value: Record<string, unknown> }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  // Logo upload state
  const { logoUrl } = useBranding();
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoMsg, setLogoMsg] = useState('');

  const uploadLogo = async (file: File) => {
    setUploadingLogo(true);
    setLogoMsg('');
    const path = 'logo.png';
    const { error: upErr } = await supabase.storage
      .from('branding-assets')
      .upload(path, file, { upsert: true, contentType: file.type || 'image/png' });
    if (upErr) { setLogoMsg('Upload failed. Please try again.'); setUploadingLogo(false); return; }
    const { data: pub } = supabase.storage.from('branding-assets').getPublicUrl(path);
    const publicUrl = pub.publicUrl;
    await supabase.from('content').update({ value: { logo_url: publicUrl }, updated_at: new Date().toISOString() }).eq('key', 'branding');
    setLogoMsg('Logo updated.');
    setUploadingLogo(false);
  };

  const removeLogo = async () => {
    await supabase.from('content').update({ value: { logo_url: null }, updated_at: new Date().toISOString() }).eq('key', 'branding');
    setLogoMsg('Logo removed. Default flame icon will show.');
  };

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('content').select('key, value').order('key');
    setKeys((data ?? []) as never);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      const parsed = JSON.parse(editValue);
      await supabase.from('content').update({ value: parsed, updated_at: new Date().toISOString() }).eq('key', editing);
      setMsg('Content updated.');
      setEditing(null);
      load();
    } catch { setMsg('Invalid JSON.'); }
    setSaving(false);
  };

  if (loading) return <Spinner className="h-32" />;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-ink-950">Content management</h2>
      <p className="text-xs text-ink-600">Edit guidance, pricing and links. Values are stored as JSON.</p>

      {/* Logo upload */}
      <Card className="p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-ink-950">Brand logo</h3>
          <p className="text-xs text-ink-600 mt-1">Upload a PNG or JPG to replace the default flame icon in the header and landing page.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-xl border border-ink-200 bg-ink-50 flex items-center justify-center overflow-hidden shrink-0">
            {logoUrl ? (
              <img src={logoUrl} alt="Current logo" className="h-full w-full object-contain" />
            ) : (
              <img src="/favicon.svg" alt="Default" className="h-8 w-8 opacity-50" />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <input
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadLogo(f); }}
              className="input text-xs"
              disabled={uploadingLogo}
            />
            {logoUrl && (
              <button onClick={removeLogo} className="btn-ghost text-xs text-error-600">Remove logo</button>
            )}
          </div>
        </div>
        {uploadingLogo && <p className="text-xs text-incendo-600">Uploading…</p>}
        {logoMsg && <p className="text-xs text-success-600">{logoMsg}</p>}
      </Card>

      {msg && <p className="text-xs text-success-600">{msg}</p>}
      <div className="space-y-2">
        {keys.filter((k) => k.key !== 'branding').map((k) => (
          <Card key={k.key} className="p-4">
            {editing === k.key ? (
              <div className="space-y-2">
                <p className="text-sm font-mono text-incendo-600">{k.key}</p>
                <textarea className="input font-mono text-xs min-h-[200px]" value={editValue} onChange={(e) => setEditValue(e.target.value)} />
                <div className="flex gap-2">
                  <button onClick={save} disabled={saving} className="btn-primary text-sm">{saving ? <Spinner className="h-5" /> : 'Save'}</button>
                  <button onClick={() => setEditing(null)} className="btn-secondary text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-mono text-incendo-600">{k.key}</p>
                  <p className="text-xs text-ink-600 mt-0.5 truncate max-w-md">{JSON.stringify(k.value).slice(0, 100)}</p>
                </div>
                <button onClick={() => { setEditing(k.key); setEditValue(JSON.stringify(k.value, null, 2)); }} className="btn-ghost text-xs">Edit</button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

// ---------- Learn Library ----------
const TYPE_LABEL: Record<EducationalContentType, string> = {
  video: 'Video',
  article: 'Article',
  tip: 'Tip',
};

function LibraryTab() {
  const { session } = useAuth();
  const { items, loading, reload } = useEducationalContentAdmin();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<EducationalContent | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  const syncYoutube = async () => {
    setSyncing(true);
    setSyncMsg('');
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/youtube-sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.error ?? 'Sync failed.');
      setSyncMsg(`Synced: ${body.created} new, ${body.updated} updated, ${body.skipped} skipped.`);
      reload();
    } catch (e) {
      setSyncMsg((e as Error).message);
    }
    setSyncing(false);
  };

  const toggleField = async (item: EducationalContent, field: 'published' | 'featured') => {
    await supabase.from('educational_content').update({ [field]: !item[field] }).eq('id', item.id);
    reload();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this content permanently?')) return;
    await supabase.from('educational_content').delete().eq('id', id);
    reload();
  };

  if (loading) return <Spinner className="h-32" />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-ink-950">Learn library</h2>
        <div className="flex gap-2">
          <button onClick={syncYoutube} disabled={syncing} className="btn-secondary text-sm">
            <RefreshCw className={classNames('h-4 w-4', syncing && 'animate-spin')} /> {syncing ? 'Syncing…' : 'Sync YouTube now'}
          </button>
          <button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-primary text-sm">
            <Plus className="h-4 w-4" /> New content
          </button>
        </div>
      </div>

      {syncMsg && <p className="text-xs text-ink-700">{syncMsg}</p>}

      {items.length === 0 ? (
        <EmptyState
          title="No educational content yet"
          description="Add your first video, article or tip — published content appears in the athlete Learn section."
          icon={<GraduationCap className="h-7 w-7" />}
        />
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const vid = item.content_type === 'video' ? youtubeId(item.youtube_url) : null;
            const thumb = item.thumbnail_url ?? (vid ? `https://i.ytimg.com/vi/${vid}/default.jpg` : null);
            return (
              <Card key={item.id} className="p-4">
                <div className="flex items-start gap-3">
                  {thumb ? (
                    <img src={thumb} alt="" className="h-12 w-20 rounded-lg object-cover bg-ink-100 shrink-0" />
                  ) : (
                    <div className="h-12 w-20 rounded-lg bg-ink-100 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-ink-600" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink-950 truncate">{item.title}</p>
                      <Badge variant="default">{TYPE_LABEL[item.content_type]}</Badge>
                      <Badge variant="default">{item.category}</Badge>
                      {item.published ? <Badge variant="success">Published</Badge> : <Badge variant="warning">Draft</Badge>}
                      {item.featured && <Badge variant="flame">Featured</Badge>}
                    </div>
                    {item.description && <p className="text-xs text-ink-600 mt-1 line-clamp-1">{item.description}</p>}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => { setEditing(item); setShowForm(true); }} className="btn-ghost p-2" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => toggleField(item, 'published')} className="btn-ghost p-2 text-xs" aria-label="Toggle published">
                      {item.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button onClick={() => toggleField(item, 'featured')} className="btn-ghost p-2 text-xs" aria-label="Toggle featured">
                      {item.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button onClick={() => remove(item.id)} className="btn-ghost p-2 text-error-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {showForm && (
        <LibraryForm
          item={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSaved={() => { setShowForm(false); setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}

function LibraryForm({ item, onClose, onSaved }: {
  item: EducationalContent | null; onClose: () => void; onSaved: () => void;
}) {
  const [contentType, setContentType] = useState<EducationalContentType>(item?.content_type ?? 'article');
  const [category, setCategory] = useState(item?.category ?? LEARN_CATEGORIES[0]);
  const [title, setTitle] = useState(item?.title ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [body, setBody] = useState(item?.body ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(item?.youtube_url ?? '');
  const [thumbnailUrl, setThumbnailUrl] = useState(item?.thumbnail_url ?? '');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [published, setPublished] = useState(item?.published ?? false);
  const [featured, setFeatured] = useState(item?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const save = async () => {
    setSaving(true);
    setError('');
    if (!title.trim()) { setError('A title is required.'); setSaving(false); return; }
    if (contentType === 'video' && !youtubeUrl.trim()) { setError('A YouTube URL is required for videos.'); setSaving(false); return; }

    const payload = {
      content_type: contentType,
      category,
      title: title.trim(),
      description: description.trim() || null,
      body: body.trim() || null,
      youtube_url: contentType === 'video' ? youtubeUrl.trim() : null,
      thumbnail_url: thumbnailUrl.trim() || null,
      published,
      featured,
    };

    let row = item;
    if (item) {
      const { error: e } = await supabase.from('educational_content').update(payload).eq('id', item.id);
      if (e) { setError('We could not save this content. Please try again.'); setSaving(false); return; }
    } else {
      const { data, error: e } = await supabase.from('educational_content').insert(payload).select('id').maybeSingle();
      if (e || !data) { setError('We could not create this content. Please try again.'); setSaving(false); return; }
      row = data as EducationalContent;
    }

    if (thumbnailFile && row) {
      setUploading(true);
      const ext = thumbnailFile.name.split('.').pop() ?? 'jpg';
      const path = `learn/${row.id}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('branding-assets')
        .upload(path, thumbnailFile, { upsert: true, contentType: thumbnailFile.type || 'image/jpeg' });
      if (upErr) {
        setError('The image could not be uploaded. Please try again.');
        setUploading(false);
        setSaving(false);
        return;
      }
      const { data: pub } = supabase.storage.from('branding-assets').getPublicUrl(path);
      await supabase.from('educational_content').update({ thumbnail_url: pub.publicUrl }).eq('id', row.id);
      setUploading(false);
    }

    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-sm" onClick={onClose}>
      <Card className="p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto scrollbar-thin" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-ink-950">{item ? 'Edit content' : 'New content'}</h3>
          <button onClick={onClose} className="btn-ghost p-1"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Type</label>
              <select className="input" value={contentType} onChange={(e) => setContentType(e.target.value as EducationalContentType)}>
                <option value="article">Article</option>
                <option value="video">YouTube video</option>
                <option value="tip">Tip</option>
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {LEARN_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label">Title</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus /></div>
          <div><label className="label">Introduction / summary</label><textarea className="input min-h-[60px]" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          {contentType === 'video' && (
            <div><label className="label">YouTube URL</label><input className="input" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" /></div>
          )}
          {contentType !== 'video' && (
            <div>
              <label className="label">Full text (blank line between paragraphs; embed a video with [youtube: URL] on its own line)</label>
              <textarea className="input min-h-[160px]" value={body} onChange={(e) => setBody(e.target.value)} />
            </div>
          )}
          <div>
            <label className="label">Thumbnail / main image</label>
            <input type="file" accept="image/*" onChange={(e) => setThumbnailFile(e.target.files?.[0] ?? null)} className="input text-xs" />
            <div className="mt-1"><label className="label">…or image URL</label><input className="input" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://…" /></div>
            {(item?.thumbnail_url) && <p className="text-xs text-ink-600 mt-1">An image is already set — upload or enter a URL to replace it.</p>}
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-ink-900 cursor-pointer">
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4 rounded border-ink-300 bg-white accent-incendo-500" />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-900 cursor-pointer">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 rounded border-ink-300 bg-white accent-incendo-500" />
              Featured on Home
            </label>
          </div>
          {error && <ErrorBanner message={error} />}
          <button onClick={save} disabled={saving || uploading} className="btn-primary w-full">
            {saving || uploading ? <Spinner className="h-5" /> : 'Save content'}
          </button>
        </div>
      </Card>
    </div>
  );
}

// ---------- Enquiries ----------
function EnquiriesTab() {
  const { enquiries, loading, reload } = useEnquiriesAdmin();
  const [filter, setFilter] = useState<'all' | EnquiryStatus>('all');
  const [open, setOpen] = useState<AskHenriEnquiry | null>(null);
  const [busy, setBusy] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState('');
  const [replySaved, setReplySaved] = useState(false);

  const setStatus = async (id: string, status: EnquiryStatus) => {
    setBusy(true);
    await supabase.from('ask_henri_enquiries').update({ status }).eq('id', id);
    setBusy(false);
    setOpen((o) => (o && o.id === id ? { ...o, status } : o));
    reload();
  };

  const saveAnswer = async (id: string) => {
    const answer = replyDraft.trim();
    if (!answer) return;
    setBusy(true);
    setReplyError('');
    const { error } = await supabase
      .from('ask_henri_enquiries')
      .update({ answer, status: 'answered' })
      .eq('id', id);
    setBusy(false);
    if (error) {
      console.error('Save answer failed:', error);
      setReplyError(`Could not save your answer: ${error.message}`);
      return;
    }
    setReplySaved(true);
    setOpen((o) => (o && o.id === id ? { ...o, answer, status: 'answered' } : o));
    reload();
  };

  const openEnquiry = (e: AskHenriEnquiry) => {
    const next = open?.id === e.id ? null : e;
    setOpen(next);
    setReplyDraft(next?.answer ?? '');
    setReplyError('');
    setReplySaved(false);
  };

  if (loading) return <Spinner className="h-32" />;

  const visible = filter === 'all' ? enquiries : enquiries.filter((e) => e.status === filter);
  const counts = {
    all: enquiries.length,
    new: enquiries.filter((e) => e.status === 'new').length,
    answered: enquiries.filter((e) => e.status === 'answered').length,
    resolved: enquiries.filter((e) => e.status === 'resolved').length,
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-ink-950">Ask Henri enquiries</h2>

      <div className="flex gap-1 overflow-x-auto scrollbar-thin">
        {(['all', 'new', 'answered', 'resolved'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={classNames(
              'chip border whitespace-nowrap capitalize',
              filter === s ? 'bg-ink-950 text-white border-ink-950' : 'border-ink-200 text-ink-800 hover:bg-ink-50'
            )}
          >
            {s} ({counts[s]})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No enquiries here" description="Questions submitted through the Ask Henri form will appear in this inbox." icon={<Inbox className="h-7 w-7" />} />
      ) : (
        <div className="space-y-2">
          {visible.map((e) => (
            <Card key={e.id} className="p-4">
              <button className="w-full text-left" onClick={() => openEnquiry(e)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink-950 truncate">{e.subject}</p>
                      <Badge variant={e.status === 'new' ? 'flame' : e.status === 'answered' ? 'success' : 'default'}>{e.status}</Badge>
                      <Badge variant="default">{e.category}</Badge>
                      {e.answer && <Badge variant="success">Answered in-app</Badge>}
                    </div>
                    <p className="text-xs text-ink-600 mt-1">{e.name} · {e.email} · {new Date(e.created_at).toLocaleString()}</p>
                  </div>
                  {open?.id === e.id ? <ChevronUp className="h-4 w-4 text-ink-600 shrink-0" /> : <ChevronDown className="h-4 w-4 text-ink-600 shrink-0" />}
                </div>
              </button>
              {open?.id === e.id && (
                <div className="border-t border-ink-200 mt-3 pt-3 space-y-3">
                  <p className="text-sm text-ink-900 whitespace-pre-wrap">{e.message}</p>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-ink-700" htmlFor={`answer-${e.id}`}>
                      Your answer (shown to {e.name} on the Ask Henri page)
                    </label>
                    <textarea
                      id={`answer-${e.id}`}
                      value={replyDraft}
                      onChange={(ev) => { setReplyDraft(ev.target.value); setReplySaved(false); }}
                      rows={4}
                      className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-ink-950 focus:outline-none focus:ring-2 focus:ring-incendo-400"
                      style={{ fontSize: '16px' }}
                      placeholder="Write your reply here. The member will see this in-app as soon as you send it."
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => saveAnswer(e.id)}
                        disabled={busy || !replyDraft.trim()}
                        className="btn-primary text-sm"
                      >
                        {e.answer ? 'Update answer' : 'Send answer'}
                      </button>
                      {replySaved && <span className="text-xs text-success-700 font-semibold">Sent — {e.name} will see this now.</span>}
                      {replyError && <span className="text-xs text-error-600">{replyError}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 border-t border-ink-100">
                    <a href={`mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent('Re: ' + e.subject)}`} className="btn-secondary text-sm">
                      Reply by email instead
                    </a>
                    {e.status !== 'resolved' && (
                      <button onClick={() => setStatus(e.id, 'resolved')} disabled={busy} className="btn-ghost text-sm">Mark resolved</button>
                    )}
                    {e.status === 'resolved' && (
                      <button onClick={() => setStatus(e.id, 'new')} disabled={busy} className="btn-ghost text-sm">Reopen</button>
                    )}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
      {/* category reference kept for form parity */}
      <span className="hidden">{ENQUIRY_CATEGORIES.length}</span>
    </div>
  );
}
