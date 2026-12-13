'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Lock, User as UserIcon } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export default function ShopLoginPage() {
  const router = useRouter();
  const { refreshUser } = useShop();
  const [username, setUsername] = useState('alice');
  const [password, setPassword] = useState('alice123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/shop/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Đăng nhập thất bại.');
      } else {
        await refreshUser();
        router.push('/shop');
        router.refresh();
      }
    } catch {
      setError('Không thể kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="shop-glass rounded-3xl p-8 shadow-xl"
      >
        <span className="font-mono text-[11px] uppercase tracking-widest text-emerald-500">
          Member Access
        </span>
        <h1 className="font-heading mt-1 text-2xl font-bold text-zinc-950 dark:text-white">
          Đăng nhập tài khoản
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          Theo dõi đơn hàng, lưu địa chỉ giao nhận và nhận ưu đãi thành viên NovaTech.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Tên đăng nhập
            </label>
            <div className="relative mt-1.5">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 bg-white/80 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Mật khẩu
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 bg-white/80 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-2.5 text-sm font-semibold text-zinc-950 shadow-md shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-zinc-200/80 bg-zinc-100/70 p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
          <p className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
            Tài khoản khách hàng mẫu:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setUsername('alice');
                setPassword('alice123');
              }}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-800 hover:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              alice / alice123
            </button>
            <button
              type="button"
              onClick={() => {
                setUsername('bob');
                setPassword('bob123');
              }}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-800 hover:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              bob / bob123
            </button>
          </div>
        </div>

        <p className="mt-6 text-center font-mono text-xs text-zinc-500">
          <Link href="/shop" className="text-emerald-600 hover:underline dark:text-emerald-400">
            ← Quay lại cửa hàng
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
