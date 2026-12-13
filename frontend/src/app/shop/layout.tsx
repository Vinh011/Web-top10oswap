import type { Metadata } from 'next';
import { ShopProvider } from '@/context/ShopContext';
import ShopNavbar from '@/components/shop/ShopNavbar';
import ShopFooter from '@/components/shop/ShopFooter';

export const metadata: Metadata = {
  title: {
    default: 'NovaTech Store — Cửa hàng Công nghệ Chính hãng',
    template: '%s | NovaTech Store',
  },
  description:
    'Mua sắm laptop, tai nghe chống ồn, bàn phím cơ và phụ kiện công nghệ chính hãng tại NovaTech Store.',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'NovaTech Store',
    title: 'NovaTech Store — Cửa hàng Công nghệ Chính hãng',
    description:
      'Laptop, tai nghe, bàn phím cơ và phụ kiện công nghệ chính hãng với giá ưu đãi.',
  },
};

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ShopProvider>
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#f6f6f7] text-zinc-900 dark:bg-[#050506] dark:text-[#ececf0]">
        {/* Layered Canvas: 56x56 technical grid + radial vignette fade */}
        <div
          aria-hidden="true"
          className="grid-bg mask-fade pointer-events-none fixed inset-0 z-0"
        />

        {/* Ambient gradient blur orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -top-40 left-1/4 z-0 h-[34rem] w-[34rem] rounded-full bg-emerald-500/12 blur-[140px] animate-drift dark:bg-emerald-500/14"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-1/3 -right-32 z-0 h-[30rem] w-[30rem] rounded-full bg-indigo-500/12 blur-[140px] animate-glow dark:bg-indigo-500/15"
        />

        <ShopNavbar />
        <main className="relative flex-1">{children}</main>
        <ShopFooter />
      </div>
    </ShopProvider>
  );
}
