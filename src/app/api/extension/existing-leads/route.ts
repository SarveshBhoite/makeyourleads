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

function cleanBusinessName(rawName: string): string {
  if (!rawName) return '';
  return rawName
    .replace(/\s*·\s*Visited link.*$/i, '')
    .replace(/\s*·\s*Website.*$/i, '')
    .replace(/\s*·\s*Directions.*$/i, '')
    .replace(/\s*Visited link.*$/i, '')
    .replace(/\s*Â·.*$/i, '')
    .replace(/\s*â€¢.*$/i, '')
    .trim();
}

/**
 * GET /api/extension/existing-leads?email=...
 * Returns the set of existing phone numbers and business names saved in this user's DB.
 * The Chrome extension uses this to seamlessly skip previously saved leads while scrolling,
 * guaranteeing the user collects fresh leads up to their target limit.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email parameter required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: {
        id: true,
        creditsBalance: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404, headers: corsHeaders }
      );
    }

    const leads = await prisma.lead.findMany({
      where: { userId: user.id },
      select: {
        name: true,
        phoneNumber: true,
        formattedPhone: true,
        linkedinUrl: true,
      },
    });

    const phones: string[] = [];
    const names: string[] = [];
    const linkedins: string[] = [];

    leads.forEach((l) => {
      if (l.formattedPhone) phones.push(l.formattedPhone);
      if (l.phoneNumber) {
        const digits = l.phoneNumber.replace(/[^\d+]/g, '');
        if (digits) phones.push(digits);
      }
      if (l.name) {
        const clean = cleanBusinessName(l.name).toLowerCase();
        if (clean) names.push(clean);
      }
      if (l.linkedinUrl) {
        linkedins.push(l.linkedinUrl.toLowerCase());
      }
    });

    return NextResponse.json(
      {
        success: true,
        totalExisting: leads.length,
        creditsBalance: user.creditsBalance,
        existingPhones: Array.from(new Set(phones)),
        existingNames: Array.from(new Set(names)),
        existingLinkedins: Array.from(new Set(linkedins)),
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
