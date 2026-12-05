import React, { useEffect, useState } from 'react';
import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { BrandDTO, CategoryDTO, ProductDTO } from '@vong/shared';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { LoadingSkeleton } from '../../components/States';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';
import { formatUsd } from '../../lib/format';

interface SpecRow {
  specKeyKm: string;
  specKeyEn: string;
  specValueKm: string;
  specValueEn: string;
}

export function AdminProductsPage() {
  const { lang, pick } = useI18n();
  const { hasPermission } = useAuth();
  const { notify } = useToast();
  const canWrite = hasPermission('products:write');

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDTO | null>(null);

  // Form fields
  const [sku, setSku] = useState('');
  const [slug, setSlug] = useState('');
  const [nameKm, setNameKm] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [shortDescKm, setShortDescKm] = useState('');
  const [shortDescEn, setShortDescEn] = useState('');
  const [descriptionKm, setDescriptionKm] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [regularPriceUsd, setRegularPriceUsd] = useState('0');
  const [salePriceUsd, setSalePriceUsd] = useState('');
  const [stockQuantity, setStockQuantity] = useState('0');
  const [lowStockThreshold, setLowStockThreshold] = useState('3');
  const [warrantyKm, setWarrantyKm] = useState('');
  const [warrantyEn, setWarrantyEn] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [imageUrls, setImageUrls] = useState<Array<{ url: string; isPrimary: boolean }>>([]);
  const [specs, setSpecs] = useState<SpecRow[]>([]);

  const [newBrandName, setNewBrandName] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prods, cats, brs] = await Promise.all([
        apiRequest<ProductDTO[]>('/admin/products'),
        apiRequest<CategoryDTO[]>('/categories'),
        apiRequest<BrandDTO[]>('/brands')
      ]);
      setProducts(prods);
      setCategories(cats);
      setBrands(brs);
      if (!categoryId && cats[0]) setCategoryId(cats[0].id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const flatCategories = categories.flatMap((c) => [c, ...(c.children ?? [])]);

  const openNew = () => {
    setEditingId(null);
    setSku('');
    setSlug('');
    setNameKm('');
    setNameEn('');
    setShortDescKm('');
    setShortDescEn('');
    setDescriptionKm('');
    setDescriptionEn('');
    setCategoryId(flatCategories[0]?.id ?? '');
    setBrandId('');
    setRegularPriceUsd('0');
    setSalePriceUsd('');
    setStockQuantity('0');
    setLowStockThreshold('3');
    setWarrantyKm('');
    setWarrantyEn('');
    setIsFeatured(false);
    setIsPopular(false);
    setIsActive(true);
    setImageUrls([]);
    setSpecs([]);
    setEditorOpen(true);
  };

  const openEdit = (p: ProductDTO) => {
    setEditingId(p.id);
    setSku(p.sku);
    setSlug(p.slug);
    setNameKm(p.nameKm);
    setNameEn(p.nameEn);
    setShortDescKm(p.shortDescKm ?? '');
    setShortDescEn(p.shortDescEn ?? '');
    setDescriptionKm(p.descriptionKm ?? '');
    setDescriptionEn(p.descriptionEn ?? '');
    setCategoryId(p.category.id);
    setBrandId(p.brand?.id ?? '');
    setRegularPriceUsd(String(p.regularPriceUsd));
    setSalePriceUsd(p.salePriceUsd !== null ? String(p.salePriceUsd) : '');
    setStockQuantity(String(p.stockQuantity));
    setLowStockThreshold(String(p.lowStockThreshold));
    setWarrantyKm(p.warrantyKm ?? '');
    setWarrantyEn(p.warrantyEn ?? '');
    setIsFeatured(p.isFeatured);
    setIsPopular(p.isPopular);
    setIsActive(p.isActive);
    setImageUrls(p.images.map((i) => ({ url: i.url, isPrimary: i.isPrimary })));
    setSpecs(
      p.specifications.map((s) => ({
        specKeyKm: s.specKeyKm,
        specKeyEn: s.specKeyEn,
        specValueKm: s.specValueKm,
        specValueEn: s.specValueEn
      }))
    );
    setEditorOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const fd = new FormData();
    for (const f of files) fd.append('files', f);
    try {
      const uploaded = await apiRequest<Array<{ url: string }>>('/admin/uploads/products', {
        method: 'POST',
        body: fd,
        isFormData: true
      });
      setImageUrls((prev) => [
        ...prev,
        ...uploaded.map((u, i) => ({ url: u.url, isPrimary: prev.length === 0 && i === 0 }))
      ]);
      notify('Image(s) uploaded', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        sku: sku.trim(),
        slug: slug.trim().toLowerCase(),
        nameKm: nameKm.trim(),
        nameEn: nameEn.trim(),
        shortDescKm: shortDescKm.trim() || null,
        shortDescEn: shortDescEn.trim() || null,
        descriptionKm: descriptionKm.trim() || null,
        descriptionEn: descriptionEn.trim() || null,
        categoryId,
        brandId: brandId || null,
        regularPriceUsd: Number(regularPriceUsd),
        salePriceUsd: salePriceUsd.trim() ? Number(salePriceUsd) : null,
        warrantyKm: warrantyKm.trim() || null,
        warrantyEn: warrantyEn.trim() || null,
        isFeatured,
        isPopular,
        isActive,
        ...(editingId ? {} : { stockQuantity: Number(stockQuantity) }),
        lowStockThreshold: Number(lowStockThreshold),
        imageUrls,
        specifications: specs
          .filter((s) => s.specKeyEn.trim() && s.specValueEn.trim())
          .map((s, idx) => ({
            specKeyKm: s.specKeyKm.trim() || s.specKeyEn.trim(),
            specKeyEn: s.specKeyEn.trim(),
            specValueKm: s.specValueKm.trim() || s.specValueEn.trim(),
            specValueEn: s.specValueEn.trim(),
            sortOrder: idx
          }))
      };

      if (editingId) {
        await apiRequest(`/admin/products/${editingId}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/admin/products', { method: 'POST', body: payload });
      }
      setEditorOpen(false);
      await loadAll();
      notify('Product saved successfully', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleAddBrand = async () => {
    const clean = newBrandName.trim();
    if (!clean) return;
    try {
      const created = await apiRequest<BrandDTO>('/brands', {
        method: 'POST',
        body: {
          name: clean,
          slug: clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        }
      });
      setBrands((prev) => [...prev, created]);
      setBrandId(created.id);
      setNewBrandName('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create brand', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/admin/products/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await loadAll();
      notify('Product removed/archived', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white">
          {lang === 'km' ? 'គ្រប់គ្រងផលិតផល' : 'Product Management'}
        </h1>
        {canWrite && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-[#050B08]"
          >
            <Plus className="h-4 w-4" />
            {lang === 'km' ? 'បន្ថែមផលិតផលថ្មី' : 'Add Product'}
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#10B981]/20 bg-[#101A15]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#14221B] text-xs uppercase text-[#A7B5AC]">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              {canWrite && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-mono text-xs text-[#34D399]">{p.sku}</td>
                <td className="px-4 py-3 font-semibold text-white">{pick(p.nameKm, p.nameEn)}</td>
                <td className="px-4 py-3 text-xs text-[#A7B5AC]">
                  {pick(p.category.nameKm, p.category.nameEn)}
                </td>
                <td className="px-4 py-3 font-bold text-white">
                  {formatUsd(p.effectivePriceUsd)}
                </td>
                <td className="px-4 py-3">{p.stockQuantity}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                      p.isActive ? 'bg-[#064E3B] text-[#34D399]' : 'bg-white/10 text-[#A7B5AC]'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                {canWrite && (
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-lg border border-white/15 p-1.5 text-white hover:border-[#10B981]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Modal Editor */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="my-8 max-h-[90vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-[#10B981]/30 bg-[#101A15] p-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-extrabold text-white">
                {editingId ? 'Edit Product' : 'New Product'}
              </h2>
              <button type="button" onClick={() => setEditorOpen(false)}>
                <X className="h-5 w-5 text-[#A7B5AC]" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="SKU (e.g. VE-BIKE-01)"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="URL Slug (e.g. urban-ebike-model)"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Name (Khmer)"
                value={nameKm}
                onChange={(e) => setNameKm(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Name (English)"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              >
                {flatCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.parentId ? '↳ ' : ''}{c.nameEn} ({c.nameKm})
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="flex-1 rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                >
                  <option value="">No Brand</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="New Brand"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  className="w-28 rounded-xl border border-white/15 bg-[#050B08] px-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleAddBrand()}
                  className="rounded-xl border border-[#10B981] px-2.5 text-xs font-bold text-[#34D399]"
                >
                  +
                </button>
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="Regular Price (USD)"
                value={regularPriceUsd}
                onChange={(e) => setRegularPriceUsd(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Sale Price (USD, optional)"
                value={salePriceUsd}
                onChange={(e) => setSalePriceUsd(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              {!editingId && (
                <input
                  type="number"
                  min="0"
                  placeholder="Initial Stock Quantity"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                />
              )}
              <input
                type="number"
                min="0"
                placeholder="Low Stock Threshold"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <textarea
                rows={2}
                placeholder="Short Description (Khmer)"
                value={shortDescKm}
                onChange={(e) => setShortDescKm(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <textarea
                rows={2}
                placeholder="Short Description (English)"
                value={shortDescEn}
                onChange={(e) => setShortDescEn(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <textarea
                rows={3}
                placeholder="Full Description (Khmer)"
                value={descriptionKm}
                onChange={(e) => setDescriptionKm(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <textarea
                rows={3}
                placeholder="Full Description (English)"
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Warranty Details (Khmer)"
                value={warrantyKm}
                onChange={(e) => setWarrantyKm(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Warranty Details (English)"
                value={warrantyEn}
                onChange={(e) => setWarrantyEn(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-sm">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                Featured
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={isPopular} onChange={(e) => setIsPopular(e.target.checked)} />
                Popular
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                Active (Published)
              </label>
            </div>

            {/* Product Images */}
            <div className="rounded-xl border border-white/10 bg-[#050B08] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#34D399]">Product Images</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#10B981]/40 px-3 py-1 text-xs font-semibold text-white">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Upload
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {imageUrls.map((img, i) => (
                  <div key={i} className="relative h-20 w-24 overflow-hidden rounded-lg border border-white/15">
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImageUrls((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute right-1 top-1 rounded bg-black/70 p-0.5 text-red-400"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Editable Specifications */}
            <div className="rounded-xl border border-white/10 bg-[#050B08] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#34D399]">Editable Specifications</span>
                <button
                  type="button"
                  onClick={() =>
                    setSpecs((prev) => [
                      ...prev,
                      { specKeyKm: '', specKeyEn: '', specValueKm: '', specValueEn: '' }
                    ])
                  }
                  className="rounded-lg border border-[#10B981]/40 px-2.5 py-1 text-xs font-bold text-[#34D399]"
                >
                  + Add Spec
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {specs.map((sp, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2">
                    <input
                      placeholder="Key (KM)"
                      value={sp.specKeyKm}
                      onChange={(e) =>
                        setSpecs((prev) => prev.map((r, idx) => (idx === i ? { ...r, specKeyKm: e.target.value } : r)))
                      }
                      className="rounded-lg border border-white/15 bg-[#101A15] px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      placeholder="Key (EN)"
                      value={sp.specKeyEn}
                      onChange={(e) =>
                        setSpecs((prev) => prev.map((r, idx) => (idx === i ? { ...r, specKeyEn: e.target.value } : r)))
                      }
                      className="rounded-lg border border-white/15 bg-[#101A15] px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      placeholder="Value (KM)"
                      value={sp.specValueKm}
                      onChange={(e) =>
                        setSpecs((prev) => prev.map((r, idx) => (idx === i ? { ...r, specValueKm: e.target.value } : r)))
                      }
                      className="rounded-lg border border-white/15 bg-[#101A15] px-2 py-1.5 text-xs text-white"
                    />
                    <div className="flex gap-1">
                      <input
                        placeholder="Value (EN)"
                        value={sp.specValueEn}
                        onChange={(e) =>
                          setSpecs((prev) => prev.map((r, idx) => (idx === i ? { ...r, specValueEn: e.target.value } : r)))
                        }
                        className="w-full rounded-lg border border-white/15 bg-[#101A15] px-2 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setSpecs((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-red-400"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-[#A7B5AC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#10B981] px-6 py-2 text-sm font-extrabold text-[#050B08]"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete or Archive Product?"
        message={`Confirm removing "${deleteTarget?.nameEn}". Products referenced by existing orders will be safely deactivated instead.`}
        danger
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
