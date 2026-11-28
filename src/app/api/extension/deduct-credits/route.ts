import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * POST /api/extension/deduct-credits
 * Deducts credits when user downloads directly from extension without syncing to dashboard.
 */
export async function POST(req: Request) {
  try {
    const { userEmail, count, searchQuery, source } = await req.json();

    if (!userEmail) {
      return NextResponse.json(
        { success: false, error: 'User email required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const leadCount = parseInt(count, 10);
    if (!leadCount || leadCount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid lead count' },
        { status: 400, headers: corsHeaders }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User account not found' },
        { status: 404, headers: corsHeaders }
      );
    }

    if (user.creditsBalance < leadCount) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient credits. You have ${user.creditsBalance} credits, but tried to export ${leadCount} leads.`,
        },
        { status: 402, headers: corsHeaders }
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

    return NextResponse.json(
      {
        success: true,
        message: `Deducted ${leadCount} credits for direct export.`,
        creditsRemaining: updatedUser.creditsBalance,
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
