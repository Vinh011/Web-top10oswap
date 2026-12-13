'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import {
  ShoppingBag,
  User as UserIcon,
  Package,
  LogOut,
  ShieldCheck,
  Laptop,
  Sun,
  Moon,
  Search,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { openCommandPalette } from '@/components/CommandPalette';

export default function ShopNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { user, cartCount, logout } = useShop();

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleLogout() {
    await logout();
    router.push('/shop');
    router.refresh();
  }

  const isDark = !mounted || resolvedTheme === 'dark';

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      pathname === href
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
    }`;

  return (
    <header className="shop-glass sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/shop" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-violet-600 text-white shadow-md shadow-emerald-500/20 transition group-hover:scale-105">
              <Laptop className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="font-heading block text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                NovaTech
              </span>
              <span className="font-mono block text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Official Store
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/shop" className={navLinkClass('/shop')}>
              Sản phẩm
            </Link>
            <Link href="/shop/orders" className={navLinkClass('/shop/orders')}>
              Đơn hàng
            </Link>
            <Link href="/shop/account" className={navLinkClass('/shop/account')}>
              Tài khoản
            </Link>
            {user?.role === 'admin' && (
              <Link
                href="/shop/admin"
                className="inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-xs font-semibold text-violet-600 transition hover:bg-violet-500/20 dark:text-violet-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Quản trị
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openCommandPalette}
            title="Tìm nhanh (Ctrl + K)"
            className="hidden items-center gap-1.5 rounded-xl border border-zinc-200 bg-white/70 px-2.5 py-2 font-mono text-[11px] text-zinc-500 transition hover:border-emerald-500/50 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-white lg:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Ctrl K</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label="Chuyển đổi giao diện Sáng / Tối"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white/70 text-zinc-700 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:text-emerald-400"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/shop/cart"
            className="relative inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white/70 px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:text-emerald-400"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 font-mono text-[11px] font-bold text-zinc-950">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/shop/orders"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 hover:border-emerald-500/50 dark:border-zinc-800 dark:text-zinc-300 md:hidden"
                title="Đơn hàng"
              >
                <Package className="h-4 w-4" />
              </Link>
              <Link
                href="/shop/account"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-100/80 px-3 py-2 text-sm font-medium text-zinc-900 transition hover:border-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <UserIcon className="h-4 w-4 text-emerald-500" />
                <span className="max-w-[100px] truncate font-mono text-xs">{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-500 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 dark:border-zinc-800 dark:text-zinc-400"
                title="Đăng xuất"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/shop/login"
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:brightness-110"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
