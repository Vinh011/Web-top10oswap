'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingCart, Check, Minus, Plus } from 'lucide-react';
import type { Product } from '@/lib/shop/types';
import { useShop } from '@/context/ShopContext';

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart } = useShop();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  function handleBuyNow() {
    addToCart(product, qty);
    router.push('/shop/cart');
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Số lượng:</span>
        <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-white/80 dark:border-zinc-800 dark:bg-zinc-900/80">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex h-10 w-10 items-center justify-center text-zinc-600 hover:text-emerald-500 dark:text-zinc-300"
            aria-label="Giảm số lượng"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            className="flex h-10 w-10 items-center justify-center text-zinc-600 hover:text-emerald-500 dark:text-zinc-300"
            aria-label="Tăng số lượng"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <span className="font-mono text-xs text-zinc-500">Còn {product.stock} sản phẩm</span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleAdd}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            added
              ? 'bg-emerald-500 text-zinc-950'
              : 'border border-zinc-300 bg-white/80 text-zinc-900 hover:border-emerald-500/60 hover:text-emerald-600 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:text-emerald-400'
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

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleBuyNow}
          className="flex flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-md shadow-emerald-500/20 transition hover:brightness-110"
        >
          Mua ngay
        </motion.button>
      </div>
    </div>
  );
}
