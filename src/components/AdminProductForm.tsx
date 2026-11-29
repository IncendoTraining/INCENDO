import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { DEFAULT_PURCHASE_URL } from '@/lib/plans';
import type { AccessType, Product } from '@/lib/types';
import { Card, ErrorBanner, Spinner } from '@/components/ui';

const PREVIEW_SLOTS = ['Preview 1 (e.g. cover)', 'Preview 2 (e.g. sample week)'];

const lines = (v: string) => v.split('\n').map((l) => l.trim()).filter(Boolean);

export function ProductForm({ product, onClose, onSaved }: { product: Product | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(product?.name ?? '');
  const [subtitle, setSubtitle] = useState(product?.subtitle ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [intro, setIntro] = useState(product?.intro ?? '');
  const [category, setCategory] = useState(product?.category ?? '');
  const [level, setLevel] = useState(product?.level ?? '');
  const [durationWeeks, setDurationWeeks] = useState(product?.duration_weeks ?? 12);
  const [accessType, setAccessType] = useState<AccessType>(product?.access_type ?? 'paid');
  const [priceRand, setPriceRand] = useState(product ? String(product.price_cents / 100) : '');
  const [purchaseUrl, setPurchaseUrl] = useState(product?.purchase_url ?? DEFAULT_PURCHASE_URL);
  const [audience, setAudience] = useState((product?.audience ?? []).join('\n'));
  const [included, setIncluded] = useState((product?.included ?? []).join('\n'));
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [previews, setPreviews] = useState<string[]>(product?.preview_images ?? []);
  const [previewFiles, setPreviewFiles] = useState<(File | null)[]>([null, null]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadMsg, setUploadMsg] = useState('');

  const fileUrls = useMemo(() => previewFiles.map((f) => (f ? URL.createObjectURL(f) : '')), [previewFiles]);
  useEffect(() => () => fileUrls.forEach((u) => u && URL.revokeObjectURL(u)), [fileUrls]);

  const fail = (msg: string) => { setError(msg); setUploadMsg(''); setSaving(false); };

  const save = async () => {
    setSaving(true);
    setError('');
    if (!name.trim()) return fail('Plan name is required.');
    const price = accessType === 'free' ? 0 : Math.round(parseFloat(priceRand.replace(/[^\d.]/g, '')) * 100);
    if (accessType === 'paid' && !(price > 0)) return fail('Enter a price in Rand for a paid plan.');
    const url = purchaseUrl.trim();
    if (url && !/^https:\/\/[^\s]+$/i.test(url)) return fail('The purchase link must be a full web address starting with https://');

    const payload = {
      name: name.trim(),
      subtitle: subtitle.trim() || null,
      description,
      intro,
      category: category.trim() || null,
      level: level.trim() || null,
      duration_weeks: durationWeeks,
      access_type: accessType,
      price_cents: price,
      purchase_url: url || null,
      audience: lines(audience),
      included: lines(included),
      is_active: isActive,
    };
    let productId = product?.id;

    if (product) {
      const { error: e } = await supabase.from('products').update(payload).eq('id', product.id);
      if (e) return fail('We could not save this training plan. Please try again.');
    } else {
      const { data, error: e } = await supabase.from('products').insert(payload).select('id').maybeSingle();
      if (e || !data) return fail('We could not create this training plan. Please try again.');
      productId = data.id;
    }
    if (!productId) return fail('We could not save this training plan. Please try again.');

    const nextPreviews = [...previews];
    for (let i = 0; i < previewFiles.length; i++) {
      const file = previewFiles[i];
      if (!file) continue;
      setUploadMsg(`Uploading preview ${i + 1}…`);
      const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
      const path = `plan-previews/${productId}/preview-${i + 1}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('branding-assets').upload(path, file, { upsert: true, contentType: file.type || 'image/webp' });
      if (upErr) return fail('A preview image could not be uploaded. Please try again.');
      nextPreviews[i] = supabase.storage.from('branding-assets').getPublicUrl(path).data.publicUrl;
    }
    const cleanPreviews = nextPreviews.filter(Boolean);
    const { error: prevErr } = await supabase.from('products').update({ preview_images: cleanPreviews }).eq('id', productId);
    if (prevErr) return fail('The preview images could not be saved. Please try again.');

    if (pdfFile) {
      setUploadMsg('Uploading PDF…');
      const path = `${productId}/plan.pdf`;
      const { error: upErr } = await supabase.storage.from('training-pdfs').upload(path, pdfFile, { upsert: true, contentType: 'application/pdf' });
      if (upErr) return fail('The PDF could not be uploaded. Please check the file and try again.');
      const { error: e } = await supabase.from('products').update({ pdf_storage_path: path, pdf_uploaded_at: new Date().toISOString() }).eq('id', productId);
      if (e) return fail('The PDF uploaded, but could not be linked to the plan. Please try again.');
    }

    setUploadMsg('');
    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-sm" onClick={onClose}>
      <Card className="p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-ink-950">{product ? 'Edit training plan' : 'New training plan'}</h3>
          <button onClick={onClose} className="btn-ghost p-1" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-5">
          <Group title="Plan details">
            <Field label="Title"><input className="input" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
            <Field label="Subtitle"><input className="input" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Your structured pathway to…" /></Field>
            <Field label="Description"><textarea className="input min-h-[80px]" value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
            <Field label="How to use this plan"><textarea className="input min-h-[60px]" value={intro} onChange={(e) => setIntro(e.target.value)} /></Field>
            <div className="grid sm:grid-cols-3 gap-3">
              <Field label="Category"><input className="input" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Triathlon – 70.3" /></Field>
              <Field label="Level"><input className="input" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="Beginner" /></Field>
              <Field label="Duration (weeks)"><input type="number" min={1} className="input" value={durationWeeks} onChange={(e) => setDurationWeeks(parseInt(e.target.value) || 12)} /></Field>
            </div>
          </Group>

          <Group title="Sales page">
            <Field label="Who is this plan for (one per line)"><textarea className="input min-h-[80px]" value={audience} onChange={(e) => setAudience(e.target.value)} /></Field>
            <Field label="What's included (one per line)"><textarea className="input min-h-[120px]" value={included} onChange={(e) => setIncluded(e.target.value)} /></Field>
            <div>
              <span className="label">Preview images</span>
              <p className="text-xs text-ink-600 mb-2">Use watermarked sample pages only, never the full plan. Shown to everyone browsing the plan.</p>
              <div className="grid grid-cols-2 gap-3">
                {PREVIEW_SLOTS.map((slot, i) => {
                  const file = previewFiles[i];
                  const current = previews[i];
                  return (
                    <div key={slot} className="rounded-xl border border-ink-200 p-2">
                      <div className="aspect-[1/1.414] rounded-lg bg-ink-50 overflow-hidden flex items-center justify-center">
                        {file ? <img src={fileUrls[i]} alt="" className="w-full h-full object-cover object-top" />
                          : current ? <img src={current} alt="" className="w-full h-full object-cover object-top" />
                          : <ImagePlus className="h-6 w-6 text-ink-400" />}
                      </div>
                      <p className="mt-2 text-xs font-medium text-ink-800">{slot}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <label className="btn-secondary text-xs px-2 py-1 cursor-pointer">
                          {current || file ? 'Replace' : 'Upload'}
                          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            setPreviewFiles((prev) => prev.map((p, j) => (j === i ? f : p)));
                          }} />
                        </label>
                        {(current || file) && (
                          <button type="button" className="btn-ghost text-xs px-2 py-1 text-error-600" onClick={() => {
                            setPreviewFiles((prev) => prev.map((p, j) => (j === i ? null : p)));
                            setPreviews((prev) => prev.map((p, j) => (j === i ? '' : p)));
                          }}>Remove</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Group>

          <Group title="Price & purchase">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Access">
                <select className="input" value={accessType} onChange={(e) => setAccessType(e.target.value as AccessType)}>
                  <option value="paid">Paid (access code)</option>
                  <option value="free">Free</option>
                </select>
              </Field>
              {accessType === 'paid' && (
                <Field label="Price (Rand)"><input className="input" inputMode="decimal" value={priceRand} onChange={(e) => setPriceRand(e.target.value)} placeholder="2499" /></Field>
              )}
            </div>
            {accessType === 'paid' && (
              <Field label="Purchase link">
                <input className="input" type="url" value={purchaseUrl} onChange={(e) => setPurchaseUrl(e.target.value)} placeholder={DEFAULT_PURCHASE_URL} />
                <p className="text-xs text-ink-600 mt-1">Used only until Yoco card payments are set up. Leave empty to use {DEFAULT_PURCHASE_URL}.</p>
              </Field>
            )}
          </Group>

          <Group title="Plan file & publishing">
            <Field label="Full training plan PDF (private)">
              <input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)} className="input text-xs" />
              {product?.pdf_storage_path && <p className="text-xs text-ink-600 mt-1">A PDF is attached. Upload a new file to replace it. Only members with access can open it.</p>}
            </Field>
            <Field label="Status">
              <select className="input" value={isActive ? '1' : '0'} onChange={(e) => setIsActive(e.target.value === '1')}>
                <option value="1">Published</option>
                <option value="0">Hidden</option>
              </select>
            </Field>
          </Group>

          {uploadMsg && <p className="text-xs text-incendo-600">{uploadMsg}</p>}
          {error && <ErrorBanner message={error} />}
          <button onClick={save} disabled={saving} className="btn-primary w-full">
            {saving ? <Spinner className="h-5" /> : 'Save training plan'}
          </button>
        </div>
      </Card>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-bold uppercase tracking-[0.15em] text-incendo-600 mb-2">{title}</legend>
      {children}
    </fieldset>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}
