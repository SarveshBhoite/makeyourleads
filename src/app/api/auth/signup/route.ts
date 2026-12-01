import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AUTH_COOKIE_NAME, encodeSessionCookie } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password, name, otp } = await req.json();

    if (!email || !password || !name || !otp) {
      return NextResponse.json(
        { success: false, error: 'Name, email, password, and OTP verification code are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return NextResponse.json({ success: false, error: 'Account already exists with this email.' }, { status: 400 });
    }

    // Verify OTP
    const token = await prisma.otpToken.findFirst({
      where: {
        email: cleanEmail,
        code: cleanOtp,
        purpose: 'SIGNUP',
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired OTP code. Please check your inbox or resend.' },
        { status: 400 }
      );
    }

    await prisma.otpToken.deleteMany({
      where: { email: cleanEmail, purpose: 'SIGNUP' },
    });

    // Default: 50 Free Welcome Credits for every new verified signup
    const newUser = await prisma.user.create({
      data: {
        email: cleanEmail,
        password: password.trim(),
        name: name.trim(),
        role: 'CLIENT',
        creditsBalance: 50,
      },
    });

    await prisma.creditLedger.create({
      data: {
        userId: newUser.id,
        amount: 50,
        type: 'ADMIN_ADJUSTMENT',
        description: 'Welcome Gift: 50 Free Trial Credits',
      },
    });

    const sessionPayload = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role as any,
      creditsBalance: newUser.creditsBalance,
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
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
