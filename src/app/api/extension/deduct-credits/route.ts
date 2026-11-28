import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * POST /api/extension/deduct-credits
 * Deducts credits when user downloads directly from extension without syncing to dashboard.
 */
export async function POST(req: Request) {
  try {
    const { userEmail, count, searchQuery, source } = await req.json();

    if (!userEmail) {
      return NextResponse.json({ success: false, error: 'User email required' }, { status: 400 });
    }

    const leadCount = parseInt(count, 10);
    if (!leadCount || leadCount <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid lead count' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'User account not found' }, { status: 404 });
    }

    if (user.creditsBalance < leadCount) {
      return NextResponse.json(
        { success: false, error: `Insufficient credits. You have ${user.creditsBalance} credits, but tried to export ${leadCount} leads.` },
        { status: 402 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        creditsBalance: {
          decrement: leadCount,
        },
      },
    });

    await prisma.creditLedger.create({
      data: {
        userId: user.id,
        amount: -leadCount,
        type: 'SCRAPE_CONSUMPTION',
        description: `Direct CSV download: ${leadCount} ${source === 'LINKEDIN' ? 'LinkedIn' : 'Google Maps'} leads for query "${searchQuery || 'General'}"`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Deducted ${leadCount} credits for direct download.`,
      creditsRemaining: updatedUser.creditsBalance,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
