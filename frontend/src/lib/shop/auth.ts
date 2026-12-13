import jwt from 'jsonwebtoken';
import type { NextRequest } from 'next/server';
import type { SessionPayload, ShopUser } from './types';
import { getStore } from './store';

export const SESSION_COOKIE_NAME = 'novatech_session';
const JWT_SECRET = process.env.JWT_SECRET || 'vulnlab-secret-2024';

export function signSessionToken(user: ShopUser): string {
  const payload: SessionPayload = {
    sub: user.id,
    username: user.username,
    role: user.role,
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const parsed = verifySessionToken(token);
    if (parsed) return parsed;
  }

  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (cookieToken) {
    return verifySessionToken(cookieToken);
  }
  return null;
}

export function getCurrentUserFromSession(session: SessionPayload | null): ShopUser | null {
  if (!session) return null;
  const store = getStore();
  return store.users.find((u) => u.id === session.sub) || null;
}
