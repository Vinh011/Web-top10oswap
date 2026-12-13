'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Phone, User as UserIcon } from 'lucide-react';
import type { ShopOrder } from '@/lib/shop/types';
import { formatDateVi, formatVnd } from '@/lib/shop/format';

export default function ShopOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<ShopOrder | null>(null);
  const [flag, setFlag] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/shop/orders/${params.id}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Không thể tải thông tin đơn hàng.');
        } else {
          setOrder(data.order);
          setFlag(data.flag || null);
        }
      })
      .catch(() => setError('Lỗi kết nối máy chủ.'))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 font-mono text-sm text-zinc-500">
        Đang tải chi tiết đơn hàng...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-base font-semibold text-rose-500">{error || 'Không tìm thấy đơn hàng.'}</p>
        <Link
          href="/shop/orders"
          className="mt-4 inline-flex items-center gap-1.5 font-mono text-sm text-emerald-500 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách đơn hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop/orders"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 hover:text-emerald-500"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách đơn hàng
      </Link>

      <div className="shop-glass mt-5 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200/70 pb-5 dark:border-zinc-800">
          <div>
            <h1 className="font-heading text-2xl font-bold text-zinc-950 dark:text-white">
              Chi tiết đơn hàng #{order.id}
            </h1>
            <p className="mt-1 font-mono text-xs text-zinc-500">
              Đặt lúc: {formatDateVi(order.createdAt)}
            </p>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-300">
            {order.status}
          </span>
        </div>

        {flag && (
          <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
            <p className="font-semibold">Phát hiện truy cập đơn hàng của người dùng khác (A01 — IDOR):</p>
            <p className="mt-1 font-mono text-sm font-bold">{flag}</p>
          </div>
        )}

        <div className="mt-6 grid gap-4 rounded-2xl border border-zinc-200/70 bg-zinc-100/60 p-4 text-sm sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-start gap-2.5">
            <UserIcon className="mt-0.5 h-4 w-4 text-emerald-500" />
            <div>
              <p className="text-xs text-zinc-500">Người nhận</p>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{order.customerName}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone className="mt-0.5 h-4 w-4 text-emerald-500" />
            <div>
              <p className="text-xs text-zinc-500">Điện thoại</p>
              <p className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">{order.phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 text-emerald-500" />
            <div>
              <p className="text-xs text-zinc-500">Địa chỉ giao hàng</p>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{order.shippingAddress}</p>
            </div>
          </div>
        </div>

        {order.note && (
          <div className="mt-4 rounded-xl border border-zinc-200/70 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
            <span className="font-semibold text-zinc-900 dark:text-white">Ghi chú: </span>
            {order.note}
          </div>
        )}

        <div className="mt-6 divide-y divide-zinc-200/70 dark:divide-zinc-800">
          {order.items.map((item) => (
            <div key={item.productId} className="flex items-center gap-4 py-4">
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{item.name}</p>
                <p className="font-mono text-xs text-zinc-500">
                  {formatVnd(item.unitPrice)} × {item.quantity}
                </p>
              </div>
              <p className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                {formatVnd(item.unitPrice * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-200/70 pt-5 dark:border-zinc-800">
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Tổng thanh toán</span>
          <span className="font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatVnd(order.total)}
          </span>
        </div>
      </div>
    </div>
  );
}
