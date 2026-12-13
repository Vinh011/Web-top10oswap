import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromSession, getSessionFromRequest } from '@/lib/shop/auth';
import { getStore } from '@/lib/shop/store';
import { A01_FLAGS } from '@/lib/shop/flags';

// OWASP A01:2021 — IDOR: thiếu kiểm tra order.userId === user.id
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = getSessionFromRequest(req);
  const user = getCurrentUserFromSession(session);
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) {
    return NextResponse.json({ error: 'Mã đơn hàng không hợp lệ.' }, { status: 400 });
  }

  const store = getStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) {
    return NextResponse.json({ error: 'Không tìm thấy đơn hàng.' }, { status: 404 });
  }

  const isForeignOrder = order.userId !== user.id;
  return NextResponse.json({
    order,
    ...(isForeignOrder ? { flag: A01_FLAGS.idor } : {}),
  });
}
