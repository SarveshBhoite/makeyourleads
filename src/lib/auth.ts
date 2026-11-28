import { cookies } from 'next/headers';
import { prisma } from './prisma';

export const AUTH_COOKIE_NAME = 'makeyourleads_session';

export interface AuthSessionUser {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'CLIENT';
  creditsBalance: number;
}

export function encodeSessionCookie(user: AuthSessionUser): string {
  const sessionData = {
    ...user,
    issuedAt: Date.now(),
  };
  return Buffer.from(JSON.stringify(sessionData)).toString('base64');
}

export function decodeSessionCookie(cookieValue: string): AuthSessionUser | null {
  try {
    const jsonStr = Buffer.from(cookieValue, 'base64').toString('utf-8');
    const parsed = JSON.parse(jsonStr);
    if (parsed && parsed.id && parsed.email && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthSessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME);
  if (!sessionCookie || !sessionCookie.value) return null;

  const session = decodeSessionCookie(sessionCookie.value);
  if (!session) return null;

  // Refresh user credits live from DB
  const dbUser = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, email: true, name: true, role: true, creditsBalance: true, isActive: true },
  });

  if (!dbUser || !dbUser.isActive) return null;

  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role as any,
    creditsBalance: dbUser.creditsBalance,
  };
}
