import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromSession, getSessionFromRequest } from '@/lib/shop/auth';
import { getStore } from '@/lib/shop/store';
import { getProductById } from '@/lib/shop/products';
import type { OrderItem } from '@/lib/shop/types';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  const user = getCurrentUserFromSession(session);
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập để xem đơn hàng.' }, { status: 401 });
  }

  const store = getStore();
  const orders = store.orders
    .filter((o) => o.userId === user.id)
    .sort((a, b) => b.id - a.id);

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  const user = getCurrentUserFromSession(session);
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập để đặt hàng.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const rawItems = Array.isArray(body?.items) ? body.items : [];
  if (rawItems.length === 0) {
    return NextResponse.json({ error: 'Giỏ hàng đang trống.' }, { status: 400 });
  }

  const items: OrderItem[] = [];
  for (const entry of rawItems) {
    const product = getProductById(String(entry.productId || ''));
    const quantity = Math.max(1, Math.min(20, Number(entry.quantity) || 1));
    if (!product) continue;
    items.push({
      productId: product.id,
      name: product.name,
      image: product.image,
      quantity,
      unitPrice: product.price,
    });
  }

  if (items.length === 0) {
    return NextResponse.json({ error: 'Không có sản phẩm hợp lệ.' }, { status: 400 });
  }

  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const store = getStore();
  const order = {
    id: store.nextOrderId++,
    userId: user.id,
    customerName: String(body?.customerName || user.fullName),
    shippingAddress: String(body?.shippingAddress || user.address),
    phone: String(body?.phone || user.phone),
    status: 'Đang xử lý' as const,
    createdAt: new Date().toISOString(),
    note: String(body?.note || ''),
    items,
    total,
  };

  store.orders.push(order);
  return NextResponse.json({ message: 'Đặt hàng thành công!', order }, { status: 201 });
}
