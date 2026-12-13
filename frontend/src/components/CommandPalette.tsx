'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  BookOpen,
  LayoutDashboard,
  Shield,
  Sun,
  Moon,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { CHALLENGES } from '@/data/challenges.js';
import { OWASP_CATEGORIES } from '@/data/owaspCategories.js';

interface PaletteItem {
  id: string;
  group: 'Điều hướng nhanh' | 'OWASP Top 10' | '34 Bài thực hành';
  title: string;
  subtitle: string;
  badge?: string;
  action: () => void;
  icon: 'nav' | 'shop' | 'book' | 'theme' | 'owasp' | 'lab';
}

export function openCommandPalette() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('vulnlab:open-palette'));
  }
}

export default function CommandPalette() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    function onCustomOpen() {
      setOpen(true);
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('vulnlab:open-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('vulnlab:open-palette', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.dataset.modalOpen = 'true';
    setQuery('');
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = prevOverflow;
      delete document.documentElement.dataset.modalOpen;
    };
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const isDark = (resolvedTheme || 'dark') === 'dark';
    const go = (href: string) => {
      setOpen(false);
      router.push(href);
    };

    const quick: PaletteItem[] = [
      {
        id: 'nav-dashboard',
        group: 'Điều hướng nhanh',
        title: 'VulnLab Dashboard',
        subtitle: 'Trang chủ Bento Grid OWASP Top 10 (A01–A10)',
        badge: '/',
        icon: 'nav',
        action: () => go('/'),
      },
      {
        id: 'nav-shop',
        group: 'Điều hướng nhanh',
        title: 'NovaTech Store (A01 Live Shop)',
        subtitle: 'Website bán hàng tích hợp 4 lỗ hổng Broken Access Control',
        badge: '/shop',
        icon: 'shop',
        action: () => go('/shop'),
      },
      {
        id: 'nav-theory',
        group: 'Điều hướng nhanh',
        title: 'Học lý thuyết OWASP Top 10:2021',
        subtitle: 'Tổng hợp khái niệm và tài liệu chính thức OWASP',
        badge: '/theory',
        icon: 'book',
        action: () => go('/theory'),
      },
      {
        id: 'act-theme',
        group: 'Điều hướng nhanh',
        title: isDark ? 'Chuyển sang giao diện Sáng (Light)' : 'Chuyển sang giao diện Tối (Dark)',
        subtitle: 'Đổi chế độ màu toàn hệ thống',
        badge: 'Theme',
        icon: 'theme',
        action: () => {
          setTheme(isDark ? 'light' : 'dark');
          setOpen(false);
        },
      },
    ];

    const categories: PaletteItem[] = OWASP_CATEGORIES.map((cat) => ({
      id: `cat-${cat.code}`,
      group: 'OWASP Top 10',
      title: `${cat.code} · ${cat.title}`,
      subtitle: cat.titleVi,
      badge: cat.code === 'A01' ? 'Shop Lab' : cat.severity,
      icon: 'owasp',
      action: () => {
        if (cat.code === 'A01') {
          go('/shop');
        } else {
          const first = CHALLENGES.find((c: { owasp: string }) => c.owasp === cat.code);
          go(first ? `/challenge/${first.id}` : '/');
        }
      },
    }));

    const labs: PaletteItem[] = CHALLENGES.map(
      (c: { id: string; owasp: string; title: string; shortDesc: string; difficulty: string }) => ({
        id: `lab-${c.id}`,
        group: '34 Bài thực hành',
        title: `${c.owasp} — ${c.title}`,
        subtitle: c.shortDesc,
        badge: c.difficulty,
        icon: 'lab',
        action: () => go(`/challenge/${c.id}`),
      })
    );

    return [...quick, ...categories, ...labs];
  }, [resolvedTheme, router, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.badge || '').toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) =>
        filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].action();
    }
  }

  function renderIcon(type: PaletteItem['icon']) {
    const isDark = (resolvedTheme || 'dark') === 'dark';
    switch (type) {
      case 'shop':
        return <ShoppingBag className="h-4 w-4 text-emerald-500" />;
      case 'book':
        return <BookOpen className="h-4 w-4 text-sky-500" />;
      case 'theme':
        return isDark ? (
          <Sun className="h-4 w-4 text-amber-400" />
        ) : (
          <Moon className="h-4 w-4 text-indigo-500" />
        );
      case 'owasp':
        return <Shield className="h-4 w-4 text-emerald-500" />;
      case 'lab':
        return <Shield className="h-4 w-4 text-indigo-400" />;
      default:
        return <LayoutDashboard className="h-4 w-4 text-zinc-400" />;
    }
  }

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[110] flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm nhanh VulnLab"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/95 shadow-2xl dark:border-white/10 dark:bg-[#0c0c0f]/95"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-zinc-200/80 px-4 py-3.5 dark:border-white/10">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Tìm nhanh A01–A10, IDOR, SQLi, SSRF, NovaTech Store..."
                className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results */}
            <div
              data-lenis-prevent
              className="max-h-[55vh] overflow-y-auto overscroll-contain p-2 scrollbar-thin"
            >
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center font-mono text-xs text-zinc-500">
                  Không tìm thấy kết quả cho &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.action}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                            isActive
                              ? 'bg-emerald-500/12 text-zinc-950 dark:bg-emerald-500/15 dark:text-white'
                              : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-white/5'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 dark:border-white/10 dark:bg-white/5">
                              {renderIcon(item.icon)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">{item.title}</p>
                              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {item.badge && (
                              <span className="rounded-md border border-zinc-200 bg-zinc-100/80 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400">
                                {item.badge}
                              </span>
                            )}
                            {isActive && (
                              <CornerDownLeft className="h-3.5 w-3.5 text-emerald-500" />
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-zinc-200/80 px-4 py-2.5 font-mono text-[11px] text-zinc-500 dark:border-white/10">
              <div className="flex items-center gap-3">
                <span>↑↓ Di chuyển</span>
                <span>↵ Mở</span>
                <span>Esc Đóng</span>
              </div>
              <span className="text-emerald-600 dark:text-emerald-400">VulnLab Quick Jump</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
