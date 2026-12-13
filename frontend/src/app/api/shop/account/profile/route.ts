import { NextRequest, NextResponse } from 'next/server';
import {
  getCurrentUserFromSession,
  getSessionFromRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/lib/shop/auth';
import { sanitizeUser } from '@/lib/shop/store';
import { A01_FLAGS } from '@/lib/shop/flags';

// OWASP A01:2021 — Mass Assignment: Object.assign trực tiếp body không có allowlist
async function handleProfileUpdate(req: NextRequest) {
  const session = getSessionFromRequest(req);
  const user = getCurrentUserFromSession(session);
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }

  const unsafePayload = { ...(body as Record<string, unknown>) };
  delete unsafePayload.id;
  delete unsafePayload.username;

  Object.assign(user, unsafePayload);

  const escalated = user.id !== 1 && user.role === 'admin';
  const newToken = signSessionToken(user);

  const res = NextResponse.json({
    message: 'Cập nhật hồ sơ thành công.',
    user: sanitizeUser(user),
    ...(escalated ? { flag: A01_FLAGS.massAssignment } : {}),
  });

  res.cookies.set(SESSION_COOKIE_NAME, newToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}

export async function PATCH(req: NextRequest) {
  return handleProfileUpdate(req);
}

export async function POST(req: NextRequest) {
  return handleProfileUpdate(req);
}
