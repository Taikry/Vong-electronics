import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Scale, Trash2, X, Zap } from 'lucide-react';
import type { ProductDTO } from '@vong/shared';
import { useCurrency } from '../contexts/CurrencyContext';
import { useI18n } from '../i18n';

interface CompareModalProps {
  products: ProductDTO[];
  open: boolean;
  onClose: () => void;
  onRemove: (productId: string) => void;
}

export function CompareModal({ products, open, onClose, onRemove }: CompareModalProps) {
  const { lang, pick, t } = useI18n();
  const { formatPrice, formatBoth } = useCurrency();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || products.length === 0) return null;

  // Collect unified set of specification keys across compared products
  const specKeys: Array<{ keyEn: string; labelKm: string; labelEn: string }> = [];
  const seenKey = new Set<string>();
  for (const p of products) {
    for (const s of p.specifications) {
      const norm = s.specKeyEn.trim().toLowerCase();
      if (!seenKey.has(norm)) {
        seenKey.add(norm);
        specKeys.push({ keyEn: norm, labelKm: s.specKeyKm, labelEn: s.specKeyEn });
      }
    }
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'km' ? 'ប្រៀបធៀបផលិតផល' : 'Compare Products'}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="ios-card ev-glow-rim relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-[28px] bg-[#0B1510]/98 p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#064E3B] text-[#34D399]">
              <Scale className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">
                {lang === 'km' ? 'ប្រៀបធៀបម៉ូដែលទន្ទឹមគ្នា' : 'Side-by-Side Model Comparison'}
              </h2>
              <p className="text-xs text-[#A7B5AC]">
                {products.length} {lang === 'km' ? 'ម៉ូដែល' : 'models selected'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Compare Modal"
            className="ios-press flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#050B08] text-white hover:border-[#10B981]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="w-36 py-3 pr-4 align-top text-xs font-bold uppercase tracking-wider text-[#A7B5AC]">
                  {lang === 'km' ? 'ម៉ូដែល' : 'Model'}
                </th>
                {products.map((p) => (
                  <th key={p.id} className="px-3 pb-4 align-top">
                    <div className="rounded-[18px] border border-white/10 bg-[#08100C]/85 p-3">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-[#050B08]">
                        {p.images[0]?.url ? (
                          <img
                            src={p.images[0].url}
                            alt={pick(p.nameKm, p.nameEn)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#34D399]/50">
                            <Zap className="h-8 w-8" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemove(p.id)}
                          aria-label={`Remove ${pick(p.nameKm, p.nameEn)}`}
                          className="absolute right-2 top-2 rounded-full bg-black/75 p-1.5 text-white hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Link
                        to={`/products/${p.slug}`}
                        onClick={onClose}
                        className="mt-2.5 block font-extrabold text-white hover:text-[#34D399]"
                      >
                        {pick(p.nameKm, p.nameEn)}
                      </Link>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#A7B5AC]">
                        {p.brand?.name || pick(p.category.nameKm, p.category.nameEn)}
                      </p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#A7B5AC]">
                  {lang === 'km' ? 'តម្លៃ' : 'Price'}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="px-3 py-3 font-extrabold text-[#34D399]">
                    {p.effectivePriceUsd > 0 ? (
                      <>
                        {formatPrice(p.effectivePriceUsd)}
                        <span className="block text-[11px] font-normal text-[#A7B5AC]">
                          {formatBoth(p.effectivePriceUsd).usd} • {formatBoth(p.effectivePriceUsd).khr}
                        </span>
                      </>
                    ) : (
                      t.shop.contactForPrice
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#A7B5AC]">
                  {lang === 'km' ? 'ស្តុក' : 'Stock'}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="px-3 py-3 text-white">
                    {p.stockQuantity > 0
                      ? `${t.shop.inStock} (${p.stockQuantity})`
                      : t.shop.outOfStock}
                  </td>
                ))}
              </tr>
              {specKeys.map((sk) => (
                <tr key={sk.keyEn}>
                  <td className="py-3 pr-4 font-semibold text-[#A7B5AC]">
                    {pick(sk.labelKm, sk.labelEn)}
                  </td>
                  {products.map((p) => {
                    const match = p.specifications.find(
                      (s) => s.specKeyEn.trim().toLowerCase() === sk.keyEn
                    );
                    return (
                      <td key={p.id} className="px-3 py-3 font-semibold text-white">
                        {match ? pick(match.specValueKm, match.specValueEn) : '—'}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td className="py-3 pr-4" />
                {products.map((p) => (
                  <td key={p.id} className="px-3 py-4">
                    <Link
                      to={`/products/${p.slug}`}
                      onClick={onClose}
                      className="ios-press inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#050B08] hover:bg-[#34D399]"
                    >
                      {t.shop.viewDetails}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
