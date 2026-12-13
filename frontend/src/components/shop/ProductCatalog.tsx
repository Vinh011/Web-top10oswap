'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import type { Product } from '@/lib/shop/types';
import ProductCard from './ProductCard';

const CATEGORIES = ['Tất cả', 'Laptop', 'Âm thanh', 'Phụ kiện', 'Đồng hồ'] as const;

export default function ProductCatalog({ products }: { products: Product[] }) {
  const [category, setCategory] = useState<string>('Tất cả');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'Tất cả' || p.category === category;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, category, query]);

  return (
    <section id="san-pham" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Catalog / 06 Sản phẩm
          </span>
          <h2 className="font-heading mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
            Sản phẩm nổi bật
          </h2>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm laptop, tai nghe, phím cơ..."
            className="shop-glass w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition focus:border-emerald-500/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 font-mono text-xs font-medium transition ${
                active
                  ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20'
                  : 'border border-zinc-200 bg-white/70 text-zinc-600 hover:border-emerald-500/40 hover:text-emerald-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:text-emerald-300'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="shop-glass mt-10 rounded-2xl p-12 text-center text-sm text-zinc-500">
          Không tìm thấy sản phẩm phù hợp với từ khóa &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
