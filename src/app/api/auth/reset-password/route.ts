import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { email, otp, newPassword } = await req.json();

    if (!email || !otp || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Email, OTP, and new password are required.' },
        { status: 400 }
      );
    }

    if (newPassword.trim().length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    const token = await prisma.otpToken.findFirst({
      where: {
        email: cleanEmail,
        code: cleanOtp,
        purpose: 'RESET_PASSWORD',
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired OTP code. Please request a new one.' },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { email: cleanEmail },
      data: { password: newPassword.trim() },
    });

    await prisma.otpToken.deleteMany({
      where: { email: cleanEmail, purpose: 'RESET_PASSWORD' },
    });

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully! You can now sign in with your new password.',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
