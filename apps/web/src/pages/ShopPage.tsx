import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Scale, SlidersHorizontal, X } from 'lucide-react';
import type { BrandDTO, CategoryDTO, ProductDTO } from '@vong/shared';
import { CompareModal } from '../components/CompareModal';
import { StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/States';
import { VideoShowcaseCard } from '../components/VideoShowcase';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { apiRequest, apiRequestWithMeta } from '../lib/api';
import { SeoHead } from '../lib/seo';

interface ShopPageProps {
  defaultCategorySlug?: string;
  pageTitleKm?: string;
  pageTitleEn?: string;
  canonicalPath?: string;
}

export function ShopPage({
  defaultCategorySlug,
  pageTitleKm,
  pageTitleEn,
  canonicalPath = '/shop'
}: ShopPageProps) {
  const { lang, pick, t } = useI18n();
  const { settings } = useSettings();
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [compareItems, setCompareItems] = useState<ProductDTO[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const toggleCompare = (product: ProductDTO) => {
    setCompareItems((prev) => {
      if (prev.some((x) => x.id === product.id)) {
        return prev.filter((x) => x.id !== product.id);
      }
      if (prev.length >= 3) {
        notify(
          lang === 'km' ? 'អាចប្រៀបធៀបបានអតិបរមា ៣ ម៉ូដែល' : 'Compare up to 3 models at a time',
          'info'
        );
        return prev;
      }
      return [...prev, product];
    });
  };

  const q = searchParams.get('q') ?? '';
  const selectedCategory = searchParams.get('category') ?? defaultCategorySlug ?? '';
  const selectedBrand = searchParams.get('brand') ?? '';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const sort = searchParams.get('sort') ?? 'newest';
  const page = Number(searchParams.get('page') ?? '1') || 1;

  useEffect(() => {
    Promise.all([
      apiRequest<CategoryDTO[]>('/categories').catch(() => []),
      apiRequest<BrandDTO[]>('/brands').catch(() => [])
    ]).then(([cats, brs]) => {
      setCategories(cats);
      setBrands(brs);
    });
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (selectedCategory) qs.set('category', selectedCategory);
      if (selectedBrand) qs.set('brand', selectedBrand);
      if (minPrice) qs.set('minPrice', minPrice);
      if (maxPrice) qs.set('maxPrice', maxPrice);
      if (sort) qs.set('sort', sort);
      qs.set('page', String(page));
      qs.set('pageSize', '12');

      const res = await apiRequestWithMeta<ProductDTO[]>(`/products?${qs.toString()}`);
      setProducts(res.data);
      setTotal(res.meta?.total ?? res.data.length);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, [q, selectedCategory, selectedBrand, minPrice, maxPrice, sort, page]);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const pageTitle = pick(pageTitleKm, pageTitleEn) || t.shop.allProducts;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <SeoHead
        title={pageTitle}
        description={`${pageTitle} - VONG ELECTRONICS Cambodia`}
        canonicalPath={canonicalPath}
      />

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">{pageTitle}</h1>
          <p className="mt-1 text-sm text-[#A7B5AC]">
            {total} {lang === 'km' ? 'ផលិតផល' : 'item(s) found'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="ios-press inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#14221B] px-3.5 py-2 text-xs font-bold text-[#34D399] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {lang === 'km' ? 'តម្រង' : 'Filters'}
            {(selectedCategory || selectedBrand || minPrice || maxPrice) && (
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            )}
          </button>

          <label htmlFor="shop-sort-select" className="text-xs font-semibold text-[#A7B5AC]">
            {t.shop.sortLabel}
          </label>
          <select
            id="shop-sort-select"
            name="sort"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="ios-input px-3.5 py-2 text-sm text-white"
          >
            <option value="newest">{t.shop.sortNewest}</option>
            <option value="popular">{t.shop.sortPopular}</option>
            <option value="price_asc">{t.shop.sortPriceAsc}</option>
            <option value="price_desc">{t.shop.sortPriceDesc}</option>
          </select>
        </div>
      </div>

      {(selectedCategory === 'electric-bicycles' ||
        defaultCategorySlug === 'electric-bicycles' ||
        selectedCategory === 'batteries' ||
        defaultCategorySlug === 'batteries') && (
        <div className="mb-8 grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
          <VideoShowcaseCard
            kind="ebike"
            orientation="portrait"
            src={settings.ebikeVideoUrl || '/videos/real-ebike-care.mp4'}
            poster="/videos/real-ebike-care.jpg"
            badge="0:56 • #កង់អាគុយ"
            title={t.home.ebikeVideoTitle}
            description={t.home.ebikeVideoDesc}
            facebookPermalink="https://www.facebook.com/reel/41308700072050440/"
          />
          <VideoShowcaseCard
            kind="ebike"
            orientation="portrait"
            src="/videos/real-lithium-cells.mp4"
            poster="/videos/real-lithium-cells.jpg"
            badge="1:10 • Lithium 21700"
            title={
              lang === 'km'
                ? 'ថ្មលីចូម 3.7V EVE Grade A 21700 5000mAh'
                : 'Lithium Cell 3.7V EVE Grade A 21700 5000mAh'
            }
            description={
              lang === 'km'
                ? 'ថ្មលីចូម 3.7v EVE Grade A 21700 50E 5000mah សម្រាប់អាគុយកង់អាគុយ។'
                : 'Genuine 3.7V EVE Grade A 21700 50E 5000mAh cells available at VONG ELECTRONICS.'
            }
            facebookPermalink="https://www.facebook.com/reel/1464797795079823/"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Filters sidebar (hidden on mobile; mobile uses Filter Sheet) */}
        <aside className="hidden space-y-6 lg:col-span-3 lg:block">
          <div className="ios-card rounded-[24px] p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#34D399]">
              <SlidersHorizontal className="h-4 w-4" />
              {t.shop.filterCategory}
            </div>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => updateParam('category', '')}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                  !selectedCategory
                    ? 'bg-[#064E3B] font-bold text-[#34D399]'
                    : 'text-[#A7B5AC] hover:bg-white/5 hover:text-white'
                }`}
              >
                {t.shop.allProducts}
              </button>
              {categories.map((cat) => (
                <div key={cat.id}>
                  <button
                    type="button"
                    onClick={() => updateParam('category', cat.slug)}
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                      selectedCategory === cat.slug
                        ? 'bg-[#064E3B] font-bold text-[#34D399]'
                        : 'text-white/90 hover:bg-white/5'
                    }`}
                  >
                    {pick(cat.nameKm, cat.nameEn)}
                  </button>
                  {cat.children && cat.children.length > 0 && (
                    <div className="ml-3 mt-1 space-y-1 border-l border-white/10 pl-2">
                      {cat.children.map((child) => (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => updateParam('category', child.slug)}
                          className={`w-full rounded-md px-2.5 py-1.5 text-left text-xs transition ${
                            selectedCategory === child.slug
                              ? 'bg-[#10B981]/20 font-semibold text-[#34D399]'
                              : 'text-[#A7B5AC] hover:text-white'
                          }`}
                        >
                          {pick(child.nameKm, child.nameEn)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {brands.length > 0 && (
              <div className="mt-6 border-t border-white/10 pt-5">
                <label
                  htmlFor="shop-brand-select"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#34D399]"
                >
                  {t.shop.filterBrand}
                </label>
                <select
                  id="shop-brand-select"
                  name="brand"
                  value={selectedBrand}
                  onChange={(e) => updateParam('brand', e.target.value)}
                  className="ios-input w-full px-3 py-2 text-sm text-white"
                >
                  <option value="">{t.shop.allBrands}</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="shop-min-price" className="mb-1 block text-xs text-[#A7B5AC]">
                    {t.shop.minPrice}
                  </label>
                  <input
                    id="shop-min-price"
                    name="minPrice"
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => updateParam('minPrice', e.target.value)}
                    className="ios-input w-full px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="shop-max-price" className="mb-1 block text-xs text-[#A7B5AC]">
                    {t.shop.maxPrice}
                  </label>
                  <input
                    id="shop-max-price"
                    name="maxPrice"
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => updateParam('maxPrice', e.target.value)}
                    className="ios-input w-full px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Product grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadProducts} />
          ) : products.length === 0 ? (
            <EmptyState title={t.shop.noProductsTitle} description={t.shop.noProductsDesc} />
          ) : (
            <>
              <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <StaggerItem key={p.id}>
                    <ProductCard
                      product={p}
                      onQuickView={setQuickViewProduct}
                      isCompared={compareItems.some((c) => c.id === p.id)}
                      onToggleCompare={toggleCompare}
                    />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {totalPages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => {
                          const next = new URLSearchParams(searchParams);
                          next.set('page', String(pNum));
                          setSearchParams(next);
                        }}
                        className={`rounded-xl px-4 py-2 text-sm font-bold ${
                          page === pNum
                            ? 'bg-[#10B981] text-[#050B08]'
                            : 'border border-white/10 bg-[#14221B] text-white'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/75 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="ios-card max-h-[85vh] w-full overflow-y-auto rounded-t-[28px] bg-[#0B1510]/98 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#34D399]">
                <SlidersHorizontal className="h-4 w-4" />
                {t.shop.filterCategory}
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-full border border-white/15 p-1.5 text-white"
                aria-label="Close Filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  updateParam('category', '');
                  setMobileFilterOpen(false);
                }}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm ${
                  !selectedCategory ? 'bg-[#064E3B] font-bold text-[#34D399]' : 'text-[#A7B5AC]'
                }`}
              >
                {t.shop.allProducts}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    updateParam('category', cat.slug);
                    setMobileFilterOpen(false);
                  }}
                  className={`w-full rounded-xl px-3 py-2 text-left text-sm ${
                    selectedCategory === cat.slug
                      ? 'bg-[#064E3B] font-bold text-[#34D399]'
                      : 'text-white/90'
                  }`}
                >
                  {pick(cat.nameKm, cat.nameEn)}
                </button>
              ))}
            </div>

            {brands.length > 0 && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <label className="mb-2 block text-xs font-bold uppercase text-[#34D399]">
                  {t.shop.filterBrand}
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => updateParam('brand', e.target.value)}
                  className="ios-input w-full px-3 py-2 text-sm text-white"
                >
                  <option value="">{t.shop.allBrands}</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="ios-press mt-6 w-full rounded-full bg-[#10B981] py-3 text-sm font-extrabold text-[#050B08]"
            >
              {lang === 'km' ? 'បង្ហាញលទ្ធផល' : 'Apply Filters'} ({total})
            </button>
          </div>
        </div>
      )}

      {/* Floating Side-by-Side Compare Dock */}
      {compareItems.length > 0 && (
        <div className="no-print ev-glow-rim fixed bottom-20 left-3 right-3 z-30 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-full ios-dock px-4 py-2.5 md:bottom-5">
          <div className="flex min-w-0 items-center gap-2">
            <Scale className="h-4 w-4 shrink-0 text-cyan-300" />
            <span className="truncate text-xs font-bold text-white">
              {compareItems.length}/3 {lang === 'km' ? 'ម៉ូដែលប្រៀបធៀប' : 'comparing'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareItems([])}
              className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-[#A7B5AC] hover:text-white"
            >
              {lang === 'km' ? 'លុប' : 'Clear'}
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="ios-press ev-btn-gradient rounded-full px-4 py-1.5 text-xs font-extrabold"
            >
              {lang === 'km' ? 'ប្រៀបធៀបឥឡូវ' : 'Compare Now'}
            </button>
          </div>
        </div>
      )}

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <CompareModal
        products={compareItems}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          setCompareItems((prev) => {
            const next = prev.filter((x) => x.id !== id);
            if (next.length === 0) setCompareOpen(false);
            return next;
          });
        }}
      />
    </div>
  );
}
