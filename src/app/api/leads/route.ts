import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const source = searchParams.get('source');
    const query = searchParams.get('query');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const isAll = searchParams.get('all') === 'true';

    const where: any = {};

    // If client, only their own leads. If super admin and no filter, see all or their own
    if (user.role !== 'SUPER_ADMIN') {
      where.userId = user.id;
    } else {
      const filterUserId = searchParams.get('userId');
      if (filterUserId && filterUserId !== 'ALL') {
        where.userId = filterUserId;
      }
    }

    if (source && source !== 'ALL') {
      where.source = source;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(`${startDate}T00:00:00.000Z`);
      }
      if (endDate) {
        where.createdAt.lte = new Date(`${endDate}T23:59:59.999Z`);
      }
    }

    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { phoneNumber: { contains: query } },
        { email: { contains: query, mode: 'insensitive' } },
        { searchQuery: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } },
      ];
    }

    const totalCount = await prisma.lead.count({ where });

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: isAll ? undefined : (page - 1) * limit,
      take: isAll ? undefined : limit,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    const mapsCount = await prisma.lead.count({ where: { ...where, source: 'GOOGLE_MAPS' } });
    const linkedinCount = await prisma.lead.count({ where: { ...where, source: 'LINKEDIN' } });

    return NextResponse.json({
      success: true,
      leads,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit) || 1,
      },
      stats: {
        totalLeads: totalCount,
        mapsLeads: mapsCount,
        linkedinLeads: linkedinCount,
        creditsBalance: user.creditsBalance,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
