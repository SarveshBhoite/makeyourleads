import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { CREDIT_PLANS } from '@/lib/razorpay';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planId,
      credits,
      customAmount,
    } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ success: false, error: 'Missing payment signature components' }, { status: 400 });
    }

    // 1. Verify HMAC SHA256 Signature
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'Payment verification failed: Invalid transaction signature' },
        { status: 400 }
      );
    }

    // 2. Determine credits to grant
    let creditsGranted = 0;
    let description = '';

    if (planId === 'custom' && credits) {
      creditsGranted = parseInt(credits, 10);
      description = `Purchased Custom Pack (${creditsGranted.toLocaleString()} Credits for ₹${customAmount || Math.round(creditsGranted * 1.5)}) via Razorpay (Payment ID: ${razorpay_payment_id})`;
    } else {
      const plan = CREDIT_PLANS.find((p) => p.id === planId);
      if (!plan) {
        return NextResponse.json({ success: false, error: 'Invalid plan' }, { status: 400 });
      }
      creditsGranted = plan.credits;
      description = `Purchased ${plan.name} (${plan.credits} Credits for ₹${plan.priceInr}) via Razorpay (Payment ID: ${razorpay_payment_id})`;
    }

    // 3. Increment Credits
    const updatedUser = await prisma.user.update({
      where: { id: session.id },
      data: {
        creditsBalance: {
          increment: creditsGranted,
        },
      },
    });

    // 4. Log into Credit Ledger
    await prisma.creditLedger.create({
      data: {
        userId: session.id,
        amount: creditsGranted,
        type: 'CREDIT_PURCHASE',
        description,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully credited ${creditsGranted.toLocaleString()} leads to your account!`,
      creditsBalance: updatedUser.creditsBalance,
    });
  } catch (error: any) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Payment verification failed' }, { status: 500 });
  }
}
