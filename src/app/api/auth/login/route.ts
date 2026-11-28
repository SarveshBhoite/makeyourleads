import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AUTH_COOKIE_NAME, encodeSessionCookie } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required.' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    // Auto-create Master Admin on first login if it matches master admin
    if (!user && (cleanEmail === 'info.jdsolutions2018@gmail.com' || cleanEmail === 'sarveshbhoite28@gmail.com')) {
      user = await prisma.user.create({
        data: {
          email: cleanEmail,
          password: password.trim(),
          name: cleanEmail.startsWith('sarvesh') ? 'Sarvesh Bhoite' : 'Master Administrator',
          role: 'SUPER_ADMIN',
          creditsBalance: 999999, // unlimited credits for admin
        },
      });
    }

    if (!user || user.password !== password.trim()) {
      return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ success: false, error: 'Account disabled. Please contact support.' }, { status: 403 });
    }

    const sessionPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
      creditsBalance: user.creditsBalance,
    };

    const cookieString = encodeSessionCookie(sessionPayload);

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: cookieString,
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
