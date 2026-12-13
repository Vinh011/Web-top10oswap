import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromSession, getSessionFromRequest } from '@/lib/shop/auth';
import { sanitizeUser } from '@/lib/shop/store';
import { A01_FLAGS } from '@/lib/shop/flags';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  const user = getCurrentUserFromSession(session);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const escalated = user.id !== 1 && user.role === 'admin';
  return NextResponse.json({
    user: sanitizeUser(user),
    ...(escalated ? { flag: A01_FLAGS.massAssignment } : {}),
  });
}
