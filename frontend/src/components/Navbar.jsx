'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Shield, Sun, Moon, CheckCircle2, User, Search } from 'lucide-react';
import { useProgress } from '../context/ProgressContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { CHALLENGES } from '../data/challenges.js';
import { openCommandPalette } from './CommandPalette';

export default function Navbar() {
  const pathname = usePathname();
  const { completed } = useProgress();
  const { isDark, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const doneCount = Object.keys(completed).length;
  const totalCount = CHALLENGES.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const darkActive = !mounted || isDark;

  const navLinkClass = (href, exact = false) => {
    const isActive = exact ? pathname === href : pathname?.startsWith(href);
    return `rounded-lg px-2.5 py-1 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-zinc-900/5 text-zinc-950 dark:bg-white/[0.07] dark:text-white'
        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
    }`;
  };

  return (
    <div className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
      <header className="glass mx-auto max-w-6xl rounded-2xl px-4 py-2.5 sm:px-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="group flex items-center gap-2.5 shrink-0">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/15 text-emerald-600 shadow-sm shadow-emerald-500/15 transition group-hover:scale-105 dark:text-emerald-400">
                <Shield className="h-4 w-4" />
              </span>
              <span className="font-heading text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                VulnLab<span className="text-emerald-500">.</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-2 sm:flex">
              <Link href="/" className={navLinkClass('/', true)}>
                Dashboard
              </Link>
              <Link href="/shop" className={navLinkClass('/shop')}>
                A01 Store
              </Link>
              <Link href="/theory" className={navLinkClass('/theory')}>
                Theory
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCommandPalette}
              title="Tìm nhanh (Ctrl + K)"
              className="hidden items-center gap-2 rounded-lg border border-zinc-200/90 bg-zinc-100/70 px-2.5 py-1.5 font-mono text-[11px] text-zinc-500 transition hover:border-emerald-500/40 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-white md:inline-flex"
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="rounded border border-zinc-300/80 bg-white/80 px-1.5 py-0.5 text-[10px] dark:border-white/10 dark:bg-white/[0.06]">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkActive ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
              title={darkActive ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/90 bg-zinc-100/70 text-zinc-600 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:text-emerald-400"
            >
              {darkActive ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden items-center gap-2.5 rounded-lg border border-zinc-200/90 bg-zinc-100/70 px-3 py-1.5 font-mono text-xs text-zinc-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-200 sm:flex">
              <span className="font-semibold">
                {doneCount}/{totalCount}
              </span>
              <div className="h-1.5 w-14 overflow-hidden rounded-full bg-zinc-300 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
                  style={{ width: `${Math.max(pct, doneCount > 0 ? 8 : 0)}%` }}
                />
              </div>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            </div>

            <Link
              href="/shop/account"
              title="Tài khoản NovaTech Store"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/90 bg-zinc-100/70 text-zinc-600 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:text-emerald-400"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>
    </div>
  );
}
