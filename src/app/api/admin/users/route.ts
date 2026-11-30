import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

/**
 * Super Admin Management Route
 * - Financial intelligence & Revenue calculation
 * - Client lead usage, active balances, and transaction history
 * - Direct credit grants & status toggles
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, error: 'Access denied: Super Admin only' }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        creditsBalance: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { leads: true },
        },
      },
    });

    const totalSystemLeads = await prisma.lead.count();

    // Fetch all Credit Purchase transactions to compute exact revenue
    const purchases = await prisma.creditLedger.findMany({
      where: { type: 'CREDIT_PURCHASE' },
      select: {
        id: true,
        userId: true,
        amount: true,
        description: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Approximate revenue calculation from purchase ledger amounts
    // (700 = ₹999, 2500 = ₹2999, 10000 = ₹7999)
    let totalRevenueInr = 0;
    const purchasesWithCost = purchases.map((p) => {
      let estimatedInr = 0;
      if (p.amount === 700 || (p.description && p.description.includes('700'))) {
        estimatedInr = 999;
      } else if (p.amount === 2500 || (p.description && p.description.includes('2500'))) {
        estimatedInr = 2999;
      } else if (p.amount === 10000 || (p.description && p.description.includes('10000'))) {
        estimatedInr = 7999;
      } else {
        // Fallback default calculation ₹1.2 per lead
        estimatedInr = Math.round(p.amount * 1.2);
      }
      totalRevenueInr += estimatedInr;
      return {
        ...p,
        amountInr: estimatedInr,
      };
    });

    // Total Scrapes consumed
    const totalScrapesRecord = await prisma.creditLedger.aggregate({
      where: { type: 'SCRAPE_CONSUMPTION' },
      _sum: { amount: true },
    });
    const totalCreditsConsumed = Math.abs(totalScrapesRecord._sum.amount || 0);

    return NextResponse.json({
      success: true,
      users,
      totalSystemLeads,
      totalRevenueInr,
      totalCreditsConsumed,
      purchases: purchasesWithCost,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, error: 'Access denied: Admin only' }, { status: 403 });
    }

    const { targetUserId, creditAmount, action, reason } = await req.json();

    if (!targetUserId) {
      return NextResponse.json({ success: false, error: 'Target user ID is required' }, { status: 400 });
    }

    if (action === 'TOGGLE_STATUS') {
      const target = await prisma.user.findUnique({ where: { id: targetUserId } });
      if (!target) return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });

      const updated = await prisma.user.update({
        where: { id: targetUserId },
        data: { isActive: !target.isActive },
      });

      return NextResponse.json({ success: true, user: updated });
    }

    // Top-up or deduct credits
    const amount = parseInt(creditAmount, 10);
    if (isNaN(amount) || amount === 0) {
      return NextResponse.json({ success: false, error: 'Invalid credit amount' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: {
        creditsBalance: {
          increment: amount,
        },
      },
    });

    await prisma.creditLedger.create({
      data: {
        userId: targetUserId,
        amount,
        type: 'ADMIN_ADJUSTMENT',
        description: reason || `Admin adjusted credits by ${amount > 0 ? '+' : ''}${amount}`,
      },
    });

    return NextResponse.json({
      success: true,
      creditsBalance: updatedUser.creditsBalance,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
