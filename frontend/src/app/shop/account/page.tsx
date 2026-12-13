'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { User as UserIcon, CheckCircle2 } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export default function ShopAccountPage() {
  const { user, authLoading, massAssignmentFlag, refreshUser } = useShop();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [flag, setFlag] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
      setAddress(user.address);
      setBio(user.bio);
    }
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await fetch('/api/shop/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, address, bio }),
      });
      const data = await res.json();
      if (res.ok) {
        setSavedMsg(data.message || 'Đã lưu thay đổi.');
        if (data.flag) setFlag(data.flag);
        await refreshUser();
      }
    } finally {
      setSaving(false);
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 font-mono text-sm text-zinc-500">
        Đang tải hồ sơ tài khoản...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <UserIcon className="mx-auto h-10 w-10 text-emerald-500" />
        <h1 className="font-heading mt-4 text-xl font-bold text-zinc-950 dark:text-white">
          Hồ sơ cá nhân
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Vui lòng đăng nhập để quản lý thông tin tài khoản của bạn.
        </p>
        <Link
          href="/shop/login"
          className="mt-5 inline-flex rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:brightness-110"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  const activeFlag = flag || massAssignmentFlag;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="shop-glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200/70 pb-5 dark:border-zinc-800">
          <div>
            <h1 className="font-heading text-2xl font-bold text-zinc-950 dark:text-white">
              Hồ sơ tài khoản
            </h1>
            <p className="mt-1 font-mono text-xs text-zinc-500">
              {user.email} · {user.membershipTier}
            </p>
          </div>
          <span
            className={`rounded-full px-3.5 py-1 font-mono text-xs font-semibold ${
              user.role === 'admin'
                ? 'bg-violet-500 text-white'
                : 'border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            role: {user.role}
          </span>
        </div>

        {activeFlag && (
          <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
            <p className="font-semibold">Thông báo kiểm thử bảo mật (A01 — Mass Assignment):</p>
            <p className="mt-1 font-mono text-sm font-bold">{activeFlag}</p>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Họ và tên
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Số điện thoại
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Địa chỉ giao hàng mặc định
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Giới thiệu ngắn
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80"
            />
          </div>

          {savedMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 shadow-md shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Lưu thông tin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
