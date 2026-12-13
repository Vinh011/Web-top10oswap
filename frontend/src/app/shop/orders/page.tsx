'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Package, ChevronRight } from 'lucide-react';
import type { ShopOrder } from '@/lib/shop/types';
import { formatDateVi, formatVnd } from '@/lib/shop/format';
import { useShop } from '@/context/ShopContext';

export default function ShopOrdersPage() {
  const { user, authLoading } = useShop();
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    fetch('/api/shop/orders', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data) => setOrders(data.orders || []))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 font-mono text-sm text-zinc-500">
        Đang tải danh sách đơn hàng...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <Package className="mx-auto h-10 w-10 text-emerald-500" />
        <h1 className="font-heading mt-4 text-xl font-bold text-zinc-950 dark:text-white">
          Tra cứu đơn hàng
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Vui lòng đăng nhập để xem lịch sử đơn hàng của bạn.
        </p>
        <Link
          href="/shop/login"
          className="mt-5 inline-flex rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:brightness-110"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-zinc-950 dark:text-white">
            Đơn hàng của tôi
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Xin chào {user.fullName}, bạn có {orders.length} đơn hàng đã đặt.
          </p>
        </div>
        <Link
          href="/shop"
          className="shop-glass rounded-xl px-4 py-2 text-sm font-medium text-zinc-700 hover:border-emerald-500/50 dark:text-zinc-200"
        >
          Mua thêm
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="shop-glass mt-8 rounded-2xl p-12 text-center text-sm text-zinc-500">
          Bạn chưa có đơn hàng nào.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/shop/orders/${order.id}`}
              className="shop-glass flex flex-col justify-between gap-4 rounded-2xl p-5 transition hover:border-emerald-500/40 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-zinc-950 dark:text-white">
                    Đơn #{order.id}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                    {order.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Ngày đặt: {formatDateVi(order.createdAt)} · {order.items.length} sản phẩm
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {formatVnd(order.total)}
                </span>
                <ChevronRight className="h-5 w-5 text-zinc-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
