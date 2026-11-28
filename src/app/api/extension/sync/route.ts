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

function normalizePhone(raw?: string): string | null {
  if (!raw) return null;
  let cleaned = raw.replace(/[^\d+]/g, '').trim();
  if (!cleaned) return null;
  return cleaned;
}

/**
 * POST /api/extension/sync
 * Receives scraped leads from the MakeYourLeads Chrome Extension.
 * Enforces the Credit System:
 * 1 Lead saved = 1 Credit consumed.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { source, searchQuery, leads, userEmail } = body;

    if (!userEmail) {
      return NextResponse.json(
        { success: false, error: 'User account email is required. Please set your account in the extension.' },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!leads || !Array.isArray(leads) || leads.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No leads provided in batch.' },
        { status: 400, headers: corsHeaders }
      );
    }

    // 1. Find user and check credit balance
    const user = await prisma.user.findUnique({
      where: { email: userEmail.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: `Account "${userEmail}" not found. Please sign up on MakeYourLeads first.` },
        { status: 404, headers: corsHeaders }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, error: 'Your account is inactive. Please contact support.' },
        { status: 403, headers: corsHeaders }
      );
    }

    if (user.creditsBalance <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'You have 0 credits remaining. Please top up your MakeYourLeads account to continue scraping.',
          creditsBalance: 0
        },
        { status: 402, headers: corsHeaders }
      );
    }

    // How many leads can this user afford with their remaining balance?
    const maxAffordable = user.creditsBalance;
    const leadsToProcess = leads.slice(0, maxAffordable);
    const leadSource = source === 'LINKEDIN' ? 'LINKEDIN' : 'GOOGLE_MAPS';

    let savedCount = 0;

    for (const item of leadsToProcess) {
      const name = (item.businessName || item.fullName || item.name || '').trim();
      if (!name) continue;

      const rawPhone = item.phoneNumber || item.phone || '';
      const formattedPhone = normalizePhone(rawPhone);
      const email = (item.email || '').trim().toLowerCase() || null;
      const linkedinUrl = item.linkedinUrl || item.profileUrl || null;

      // Filter: In LinkedIn mode, require phone or email
      if (leadSource === 'LINKEDIN' && !formattedPhone && !email) {
        continue;
      }
      // Filter: In Google Maps mode, require phone number
      if (leadSource === 'GOOGLE_MAPS' && !formattedPhone) {
        continue;
      }

      await prisma.lead.create({
        data: {
          userId: user.id,
          source: leadSource,
          searchQuery: searchQuery || item.searchQuery || 'Extension Scrape',
          name,
          phoneNumber: rawPhone || null,
          formattedPhone: formattedPhone || null,
          email,
          address: item.address || null,
          websiteUrl: item.websiteUrl || null,
          googleRating: item.googleRating ? parseFloat(item.googleRating) : null,
          linkedinUrl,
        },
      });

      savedCount++;
    }

    if (savedCount > 0) {
      // Deduct exactly 1 credit per saved lead
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          creditsBalance: {
            decrement: savedCount,
          },
        },
      });

      // Record transaction in ledger
      await prisma.creditLedger.create({
        data: {
          userId: user.id,
          amount: -savedCount,
          type: 'SCRAPE_CONSUMPTION',
          description: `Scraped ${savedCount} ${leadSource === 'LINKEDIN' ? 'LinkedIn' : 'Google Maps'} leads for query: "${searchQuery || 'General'}"`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Successfully synced ${savedCount} leads! Consumed ${savedCount} credits.`,
        savedCount,
        creditsRemaining: updatedUser.creditsBalance,
      }, { headers: corsHeaders });
    } else {
      return NextResponse.json({
        success: false,
        error: 'No leads with verified phone numbers or contacts were found in this batch.',
        creditsRemaining: user.creditsBalance,
      }, { headers: corsHeaders });
    }
  } catch (error: any) {
    console.error('MakeYourLeads sync error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    );
  }
}
