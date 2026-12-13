'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Check } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '@/lib/shop/types';
import { formatVnd } from '@/lib/shop/format';
import { useShop } from '@/context/ShopContext';

export default function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { addToCart } = useShop();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="shop-glass group flex flex-col overflow-hidden rounded-2xl transition-shadow hover:shadow-xl hover:shadow-emerald-500/10"
    >
      <Link
        href={`/shop/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-900/90"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full border border-emerald-400/30 bg-zinc-950/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-medium uppercase tracking-wider text-violet-600 dark:text-violet-400">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-amber-500">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating} ({product.reviewCount})
          </span>
        </div>

        <Link
          href={`/shop/products/${product.slug}`}
          className="font-heading mt-2 line-clamp-2 text-base font-bold text-zinc-900 transition hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
          {product.shortDesc}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-zinc-950 dark:text-white">
              {formatVnd(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-mono text-xs text-zinc-400 line-through dark:text-zinc-500">
                {formatVnd(product.originalPrice)}
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleAdd}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              added
                ? 'bg-emerald-500 text-zinc-950'
                : 'bg-zinc-900 text-white hover:bg-emerald-500 hover:text-zinc-950 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-emerald-500 dark:hover:text-zinc-950'
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                Đã thêm vào giỏ
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Thêm vào giỏ hàng
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
