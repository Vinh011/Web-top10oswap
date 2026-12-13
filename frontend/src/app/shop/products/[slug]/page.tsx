import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Star, ShieldCheck, Truck } from 'lucide-react';
import { getProductBySlug, PRODUCTS } from '@/lib/shop/products';
import { formatVnd } from '@/lib/shop/format';
import AddToCartButton from '@/components/shop/AddToCartButton';
import ProductCard from '@/components/shop/ProductCard';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: 'Không tìm thấy sản phẩm' };
  }
  return {
    title: product.name,
    description: product.shortDesc,
    openGraph: {
      title: `${product.name} — ${formatVnd(product.price)}`,
      description: product.shortDesc,
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 transition hover:text-emerald-500"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách sản phẩm
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="shop-glass relative aspect-[4/3] overflow-hidden rounded-3xl p-3">
            <div className="relative h-full w-full overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:col-span-6">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-xs font-semibold text-violet-600 dark:text-violet-300">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-amber-500">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {product.rating} ({product.reviewCount} đánh giá)
            </span>
          </div>

          <h1 className="font-heading mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-mono text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatVnd(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-mono text-base text-zinc-400 line-through">
                {formatVnd(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {product.description}
          </p>

          <div className="shop-glass mt-6 rounded-2xl p-5">
            <AddToCartButton product={product} />
            <div className="mt-5 grid gap-3 border-t border-zinc-200/70 pt-4 text-xs text-zinc-600 sm:grid-cols-2 dark:border-zinc-800 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-emerald-500" />
                Miễn phí giao hàng toàn quốc
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Bảo hành chính hãng 24 tháng
              </div>
            </div>
          </div>

          <div className="shop-glass mt-6 rounded-2xl p-5">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Thông số kỹ thuật
            </h2>
            <dl className="mt-3 divide-y divide-zinc-200/60 text-sm dark:divide-zinc-800/70">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="flex justify-between py-2.5">
                  <dt className="text-zinc-500 dark:text-zinc-400">{k}</dt>
                  <dd className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-heading text-xl font-bold text-zinc-950 dark:text-white">
          Có thể bạn cũng thích
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item, idx) => (
            <ProductCard key={item.id} product={item} index={idx} />
          ))}
        </div>
      </section>
    </div>
  );
}
