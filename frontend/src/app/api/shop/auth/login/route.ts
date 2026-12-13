import { NextRequest, NextResponse } from 'next/server';
import { getStore, sanitizeUser } from '@/lib/shop/store';
import { SESSION_COOKIE_NAME, signSessionToken } from '@/lib/shop/auth';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!username || !password) {
    return NextResponse.json(
      { error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' },
      { status: 400 }
    );
  }

  const store = getStore();
  const user = store.users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );

  if (!user) {
    return NextResponse.json(
      { error: 'Sai tên đăng nhập hoặc mật khẩu.' },
      { status: 401 }
    );
  }

  const token = signSessionToken(user);
  const res = NextResponse.json({
    message: 'Đăng nhập thành công.',
    token,
    user: sanitizeUser(user),
  });

  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
