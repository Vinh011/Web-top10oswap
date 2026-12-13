'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Product } from '@/lib/shop/types';
import { formatVnd } from '@/lib/shop/format';

export default function ShopHero({ featured }: { featured: Product }) {
  return (
    <section className="relative border-b border-zinc-200/70 dark:border-zinc-800/70">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            COLLECTION 2026 · GIẢM ĐẾN 15%
          </span>

          <h1 className="font-heading mt-5 text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl dark:text-white">
            Thiết bị công nghệ{' '}
            <span className="text-gradient">
              tinh gọn &amp; chuẩn mực
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            Khám phá bộ sưu tập laptop siêu nhẹ, tai nghe chống ồn chủ động và phụ kiện
            lập trình cao cấp tại NovaTech Store.
          </p>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              href="#san-pham"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
            >
              Khám phá sản phẩm
              <ArrowRight className="h-4 w-4" />
            </motion.a>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href={`/shop/products/${featured.slug}`}
                className="shop-glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-zinc-800 transition hover:border-violet-500/50 hover:text-violet-600 dark:text-zinc-200 dark:hover:text-violet-300"
              >
                Xem {featured.name}
              </Link>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-emerald-500/25 via-transparent to-violet-500/25 blur-2xl animate-glow" />
          <div className="shop-glass animate-float-slow relative overflow-hidden rounded-3xl p-3 shadow-2xl">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900">
              <Image
                src={featured.image}
                alt={featured.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between px-2 pb-1">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Flagship · {featured.category}
                </p>
                <p className="font-heading text-sm font-bold text-zinc-900 dark:text-white">
                  {featured.name}
                </p>
              </div>
              <span className="font-mono text-sm font-bold text-violet-600 dark:text-violet-300">
                {formatVnd(featured.price)}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
