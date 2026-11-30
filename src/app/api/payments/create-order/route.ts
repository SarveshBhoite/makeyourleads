import { NextResponse } from 'next/server';
import { razorpay, CREDIT_PLANS } from '@/lib/razorpay';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    const body = await req.json();
    const { planId, customCredits } = body;

    let creditsToBuy = 0;
    let priceInr = 0;
    let planName = '';

    if (customCredits && parseInt(customCredits, 10) >= 100) {
      // Custom Top-Up: 1 lead = ₹1.50
      creditsToBuy = parseInt(customCredits, 10);
      priceInr = Math.round(creditsToBuy * 1.5);
      planName = `Custom Pack (${creditsToBuy.toLocaleString()} Leads @ ₹1.5/lead)`;
    } else {
      const plan = CREDIT_PLANS.find((p) => p.id === planId);
      if (!plan) {
        return NextResponse.json({ success: false, error: 'Invalid credit package selected.' }, { status: 400 });
      }
      creditsToBuy = plan.credits;
      priceInr = plan.priceInr;
      planName = plan.name;
    }

    // Amount in paise (1 INR = 100 paise)
    const amountInPaise = priceInr * 100;

    const orderOptions = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rec_${Date.now()}_${session.id.slice(-6)}`,
      notes: {
        userId: session.id,
        userEmail: session.email,
        planId: planId || 'custom',
        credits: String(creditsToBuy),
        priceInr: String(priceInr),
      },
    };

    const order = await razorpay.orders.create(orderOptions);

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        planId: planId || 'custom',
        planName,
        credits: creditsToBuy,
        priceInr,
      },
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
      user: {
        name: session.name,
        email: session.email,
      },
    });
  } catch (error: any) {
    console.error('Razorpay order creation error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Payment initiation failed' }, { status: 500 });
  }
}
