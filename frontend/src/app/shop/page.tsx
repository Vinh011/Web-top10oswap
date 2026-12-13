import { Truck, ShieldCheck, RefreshCw, CreditCard } from 'lucide-react';
import { PRODUCTS } from '@/lib/shop/products';
import ShopHero from '@/components/shop/ShopHero';
import ProductCatalog from '@/components/shop/ProductCatalog';

const PERKS = [
  { icon: Truck, title: 'Giao nhanh 2 giờ', desc: 'Nội thành TP. HCM & Hà Nội' },
  { icon: ShieldCheck, title: 'Chính hãng 100%', desc: 'Bảo hành điện tử 24 tháng' },
  { icon: RefreshCw, title: 'Đổi trả 30 ngày', desc: 'Lỗi 1 đổi 1 không mất phí' },
  { icon: CreditCard, title: 'Trả góp 0%', desc: 'Hỗ trợ mọi thẻ tín dụng' },
];

const MARQUEE_ITEMS = [
  'NOVABOOK AIR M3',
  'PULSE PRO ANC',
  'KEYCRAFT 75 PRO CNC',
  'CHRONO S2 TITANIUM',
  'AEROLITE 4K',
  'VISIONPRO 27" 4K',
];

export default function ShopHomePage() {
  const featured = PRODUCTS[0];

  return (
    <div>
      <ShopHero featured={featured} />

      {/* Editorial Marquee Strip */}
      <div className="overflow-hidden border-b border-zinc-200/70 bg-zinc-100/60 py-3 dark:border-zinc-800/70 dark:bg-zinc-900/40">
        <div className="animate-marquee flex items-center gap-10 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-10 whitespace-nowrap">
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />
            </span>
          ))}
        </div>
      </div>

      {/* Trust Badges */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.title}
                className="shop-glass flex items-center gap-3.5 rounded-2xl p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {perk.title}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{perk.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ProductCatalog products={PRODUCTS} />
    </div>
  );
}
