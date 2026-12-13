import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromSession, getSessionFromRequest } from '@/lib/shop/auth';
import { getStore, sanitizeUser } from '@/lib/shop/store';
import { A01_FLAGS } from '@/lib/shop/flags';

// OWASP A01:2021 — Missing Function-Level Access Control: thiếu kiểm tra user.role === 'admin'
export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  const user = getCurrentUserFromSession(session);
  if (!user) {
    return NextResponse.json({ error: 'Yêu cầu đăng nhập.' }, { status: 401 });
  }

  const store = getStore();
  const totalRevenue = store.orders.reduce((sum, o) => sum + o.total, 0);
  const isUnauthorizedRole = user.role !== 'admin';

  return NextResponse.json({
    calledBy: {
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    },
    stats: {
      totalUsers: store.users.length,
      totalOrders: store.orders.length,
      totalRevenue,
      pendingOrders: store.orders.filter((o) => o.status === 'Đang xử lý').length,
    },
    recentOrders: [...store.orders].sort((a, b) => b.id - a.id),
    users: store.users.map(sanitizeUser),
    ...(isUnauthorizedRole ? { flag: A01_FLAGS.brokenAccess } : {}),
  });
}
