import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendOtpEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    const { email, purpose } = await req.json();

    if (!email || !purpose || !['SIGNUP', 'RESET_PASSWORD'].includes(purpose)) {
      return NextResponse.json(
        { success: false, error: 'Valid email and purpose are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true },
    });

    if (purpose === 'SIGNUP' && existingUser) {
      return NextResponse.json(
        { success: false, error: 'An account already exists with this email. Please sign in.' },
        { status: 400 }
      );
    }

    if (purpose === 'RESET_PASSWORD' && !existingUser) {
      return NextResponse.json(
        { success: false, error: 'No account found with this email address.' },
        { status: 404 }
      );
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Clear previous OTPs for this email & purpose
    await prisma.otpToken.deleteMany({
      where: { email: cleanEmail, purpose },
    });

    await prisma.otpToken.create({
      data: {
        email: cleanEmail,
        code,
        purpose,
        expiresAt,
      },
    });

    await sendOtpEmail({ to: cleanEmail, code, purpose });

    return NextResponse.json({
      success: true,
      message: `A 6-digit OTP has been sent to ${cleanEmail}.`,
    });
  } catch (error: any) {
    console.error('Send OTP error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send verification email.' },
      { status: 500 }
    );
  }
}
