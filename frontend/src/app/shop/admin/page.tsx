'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BarChart3, Users, ShoppingCart, Clock } from 'lucide-react';
import type { ShopOrder, ShopUser } from '@/lib/shop/types';
import { formatDateVi, formatVnd } from '@/lib/shop/format';

interface AdminStatsResponse {
  calledBy: { username: string; fullName: string; role: string };
  stats: {
    totalUsers: number;
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
  };
  recentOrders: ShopOrder[];
  users: Omit<ShopUser, 'password'>[];
  flag?: string;
}

export default function ShopAdminDashboardPage() {
  const [data, setData] = useState<AdminStatsResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/shop/admin/stats', { cache: 'no-store' })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || 'Không thể truy cập trang quản trị.');
        } else {
          setData(json);
        }
      })
      .catch(() => setError('Lỗi kết nối máy chủ.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 font-mono text-sm text-zinc-500">
        Đang tải bảng điều khiển quản trị...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-base font-semibold text-rose-500">{error}</p>
        <Link
          href="/shop/login"
          className="mt-5 inline-flex rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:brightness-110"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  const cards = [
    { label: 'Tổng doanh thu', value: formatVnd(data.stats.totalRevenue), icon: BarChart3 },
    { label: 'Tổng đơn hàng', value: String(data.stats.totalOrders), icon: ShoppingCart },
    { label: 'Khách hàng', value: String(data.stats.totalUsers), icon: Users },
    { label: 'Đơn chờ xử lý', value: String(data.stats.pendingOrders), icon: Clock },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-violet-500">
          Admin Console
        </span>
        <h1 className="font-heading mt-1 text-2xl font-bold text-zinc-950 dark:text-white">
          Bảng điều khiển Quản trị
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Đăng nhập bởi:{' '}
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {data.calledBy.fullName}
          </span>{' '}
          (<span className="font-mono">role: {data.calledBy.role}</span>)
        </p>
      </div>

      {data.flag && (
        <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <p className="font-semibold">
            Thông báo kiểm thử bảo mật (A01 — Missing Function-Level Access Control):
          </p>
          <p className="mt-1 font-mono text-sm font-bold">{data.flag}</p>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="shop-glass rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {c.label}
                </span>
                <Icon className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="font-mono mt-2 text-2xl font-extrabold text-zinc-950 dark:text-white">
                {c.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="shop-glass mt-8 rounded-2xl p-6">
        <h2 className="font-heading text-base font-bold text-zinc-950 dark:text-white">
          Tất cả đơn hàng gần đây
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200/70 font-mono text-xs uppercase text-zinc-500 dark:border-zinc-800">
              <tr>
                <th className="py-3 pr-4">Mã đơn</th>
                <th className="py-3 pr-4">Khách hàng</th>
                <th className="py-3 pr-4">Ngày đặt</th>
                <th className="py-3 pr-4">Trạng thái</th>
                <th className="py-3 text-right">Tổng tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/70">
              {data.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-zinc-100/50 dark:hover:bg-zinc-900/50">
                  <td className="py-3 pr-4 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    <Link href={`/shop/orders/${order.id}`} className="hover:underline">
                      #{order.id}
                    </Link>
                  </td>
                  <td className="py-3 pr-4 text-zinc-800 dark:text-zinc-200">
                    {order.customerName}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-zinc-500">
                    {formatDateVi(order.createdAt)}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-emerald-600 dark:text-emerald-300">
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono font-semibold text-zinc-950 dark:text-white">
                    {formatVnd(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
