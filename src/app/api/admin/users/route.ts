import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

/**
 * Super Admin Management Route
 * - List all users & balances
 * - Add/adjust credits for any client
 * - Toggle user active status
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, error: 'Access denied: Admin only' }, { status: 403 });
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

    return NextResponse.json({
      success: true,
      users,
      totalSystemLeads,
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

    // Record ledger transaction
    await prisma.creditLedger.create({
      data: {
        userId: targetUserId,
        amount,
        type: amount > 0 ? 'CREDIT_PURCHASE' : 'ADMIN_ADJUSTMENT',
        description: reason || (amount > 0 ? `Admin granted ${amount} credits` : `Admin deducted ${Math.abs(amount)} credits`),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully adjusted credits. New balance: ${updatedUser.creditsBalance}`,
      creditsBalance: updatedUser.creditsBalance,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
