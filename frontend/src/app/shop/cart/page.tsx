'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { formatVnd } from '@/lib/shop/format';

export default function ShopCartPage() {
  const router = useRouter();
  const { user, cart, cartTotal, updateCartQty, removeFromCart, clearCart } = useShop();
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push('/shop/login');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/shop/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: user.fullName,
          shippingAddress: shippingAddress || user.address,
          phone: phone || user.phone,
          note,
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Đặt hàng không thành công.');
      } else {
        clearCart();
        router.push(`/shop/orders/${data.order.id}`);
      }
    } catch {
      setError('Lỗi kết nối máy chủ.');
    } finally {
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-heading mt-5 text-2xl font-bold text-zinc-950 dark:text-white">
          Giỏ hàng đang trống
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Hãy chọn thêm những thiết bị công nghệ yêu thích cho góc làm việc của bạn.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:brightness-110"
        >
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-heading text-2xl font-bold text-zinc-950 dark:text-white">
        Giỏ hàng của bạn
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {cart.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="shop-glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>

              <div className="flex-1">
                <Link
                  href={`/shop/products/${product.slug}`}
                  className="font-heading font-semibold text-zinc-900 hover:text-emerald-500 dark:text-zinc-100"
                >
                  {product.name}
                </Link>
                <p className="mt-1 font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {formatVnd(product.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => updateCartQty(product.id, quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-emerald-500 dark:text-zinc-300"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(product.id, quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-emerald-500 dark:text-zinc-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(product.id)}
                  className="rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                  title="Xóa sản phẩm"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCheckout}
          className="shop-glass h-fit rounded-2xl p-6 lg:col-span-5"
        >
          <h2 className="font-heading text-lg font-bold text-zinc-950 dark:text-white">
            Thông tin giao hàng
          </h2>

          {!user && (
            <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
              Bạn cần{' '}
              <Link href="/shop/login" className="font-semibold underline">
                đăng nhập
              </Link>{' '}
              để hoàn tất đặt hàng.
            </div>
          )}

          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Số điện thoại
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={user?.phone || '0912 345 678'}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Địa chỉ nhận hàng
              </label>
              <input
                type="text"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder={user?.address || 'Số nhà, đường, quận, thành phố'}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Ghi chú đơn hàng
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: Giao giờ hành chính..."
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/80"
              />
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-zinc-200/70 pt-4 text-sm dark:border-zinc-800">
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Tạm tính</span>
              <span className="font-mono">{formatVnd(cartTotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Phí vận chuyển</span>
              <span className="font-mono font-medium text-emerald-500">Miễn phí</span>
            </div>
            <div className="flex justify-between border-t border-zinc-200/70 pt-3 text-base font-bold text-zinc-950 dark:border-zinc-800 dark:text-white">
              <span>Tổng thanh toán</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {formatVnd(cartTotal)}
              </span>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-semibold text-zinc-950 shadow-md shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? 'Đang tạo đơn hàng...' : 'Đặt hàng ngay'}
          </button>
        </form>
      </div>
    </div>
  );
}
