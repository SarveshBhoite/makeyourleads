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
 * POST /api/extension/sync
 * Receives scraped leads from the MakeYourLeads Chrome Extension.
 * Enforces:
 * 1. Duplicate check (Never saves or charges for leads already in user's account).
 * 2. Cleans "- Visited link" artifacts from business names.
 * 3. Deducts 1 Credit per unique saved lead.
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

    // 2. Fetch all existing lead phone numbers & linkedin URLs for this user to prevent duplicates
    const existingUserLeads = await prisma.lead.findMany({
      where: { userId: user.id },
      select: {
        formattedPhone: true,
        phoneNumber: true,
        name: true,
        linkedinUrl: true,
      },
    });

    const existingPhonesSet = new Set<string>();
    const existingNamesSet = new Set<string>();
    const existingLinkedinSet = new Set<string>();

    existingUserLeads.forEach((l) => {
      if (l.formattedPhone) existingPhonesSet.add(l.formattedPhone);
      if (l.phoneNumber) existingPhonesSet.add(l.phoneNumber.replace(/[^\d+]/g, ''));
      if (l.name) existingNamesSet.add(cleanBusinessName(l.name).toLowerCase());
      if (l.linkedinUrl) existingLinkedinSet.add(l.linkedinUrl.toLowerCase());
    });

    const leadSource = source === 'LINKEDIN' ? 'LINKEDIN' : 'GOOGLE_MAPS';
    let savedCount = 0;
    let duplicateCount = 0;

    // Deduplicate within the incoming batch as well
    const batchSeenKeys = new Set<string>();

    for (const item of leads) {
      if (savedCount >= user.creditsBalance) break;

      const rawName = (item.businessName || item.fullName || item.name || '').trim();
      const cleanName = cleanBusinessName(rawName);
      if (!cleanName) continue;

      const rawPhone = item.phoneNumber || item.phone || '';
      const formattedPhone = normalizePhone(rawPhone);
      const digitsOnly = rawPhone.replace(/[^\d+]/g, '');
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

      // DUPLICATE DETECTION:
      // A lead is duplicate if phone number matches OR (clean business name matches) OR (LinkedIn profile matches)
      const phoneKey = digitsOnly || formattedPhone || '';
      const nameKey = cleanName.toLowerCase();
      const linkedinKey = linkedinUrl ? linkedinUrl.toLowerCase() : '';

      const isDuplicate =
        (phoneKey && existingPhonesSet.has(phoneKey)) ||
        (nameKey && existingNamesSet.has(nameKey)) ||
        (linkedinKey && existingLinkedinSet.has(linkedinKey)) ||
        (phoneKey && batchSeenKeys.has(phoneKey)) ||
        (nameKey && batchSeenKeys.has(nameKey));

      if (isDuplicate) {
        duplicateCount++;
        continue; // Skip without charging credits!
      }

      // Register into batch seen set
      if (phoneKey) batchSeenKeys.add(phoneKey);
      if (nameKey) batchSeenKeys.add(nameKey);
      if (linkedinKey) batchSeenKeys.add(linkedinKey);

      await prisma.lead.create({
        data: {
          userId: user.id,
          source: leadSource,
          searchQuery: searchQuery || item.searchQuery || 'Extension Scrape',
          name: cleanName,
          phoneNumber: rawPhone || null,
          formattedPhone: formattedPhone || null,
          email,
          address: item.address || null,
          websiteUrl: item.websiteUrl || null,
          googleRating: item.googleRating ? parseFloat(item.googleRating) : null,
          linkedinUrl,
        },
      });

      // Also register into memory sets
      if (phoneKey) existingPhonesSet.add(phoneKey);
      if (nameKey) existingNamesSet.add(nameKey);
      if (linkedinKey) existingLinkedinSet.add(linkedinKey);

      savedCount++;
    }

    if (savedCount > 0) {
      // Deduct exactly 1 credit per uniquely saved lead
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
          description: `Scraped ${savedCount} new ${leadSource === 'LINKEDIN' ? 'LinkedIn' : 'Google Maps'} leads (${duplicateCount} existing duplicates skipped). Query: "${searchQuery || 'General'}"`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Successfully saved ${savedCount} new leads! (${duplicateCount} duplicate leads skipped, 0 credits wasted). Consumed ${savedCount} credits.`,
        savedCount,
        duplicateCount,
        creditsRemaining: updatedUser.creditsBalance,
      }, { headers: corsHeaders });
    } else {
      return NextResponse.json({
        success: false,
        error: duplicateCount > 0
          ? `All ${duplicateCount} scraped leads are already saved in your MakeYourLeads dashboard. 0 credits were deducted.`
          : 'No valid leads with contact details were found in this batch.',
        creditsRemaining: user.creditsBalance,
        duplicateCount,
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
