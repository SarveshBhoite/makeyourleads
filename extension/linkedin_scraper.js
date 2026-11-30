// linkedin_scraper.js - Injected into LinkedIn search tabs
(function () {
  console.log('[MakeYourLeads] LinkedIn scraper initialized.');

  let isScraping = false;
  let shouldStop = false;
  let currentSearchQuery = '';

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Check if session was currently scraping across page reloads
  chrome.storage.local.get(['isLinkedInScrapingActive', 'targetLinkedInCount', 'linkedInScrapedLeads', 'linkedInSearchQuery'], (data) => {
    if (data.isLinkedInScrapingActive && (data.linkedInScrapedLeads?.length || 0) < (data.targetLinkedInCount || 30)) {
      console.log('[MakeYourLeads] Resuming LinkedIn scrape on newly loaded page...');
      setTimeout(() => {
        resumeLinkedInScrape(data.targetLinkedInCount || 30);
      }, 1500);
    }
  });

  // Helper function: Fetch contact-info modal page directly from profile
  async function fetchProfileContactInfo(profileUrl) {
    let phone = '';
    let email = '';
    let address = '';
    try {
      const cleanUrl = profileUrl.split('?')[0].replace(/\/+$/, '');
      const contactUrl = `${cleanUrl}/overlay/contact-info/`;

      const response = await fetch(contactUrl, {
        method: 'GET',
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'include'
      });

      if (response.ok) {
        const htmlText = await response.text();

        // 1. Phone matching
        const phoneSectionMatch = htmlText.match(/section class="ci-phone"[\s\S]*?<\/section>/i) ||
                                  htmlText.match(/class="[^"]*phone[^"]*"[\s\S]*?<\/li>/i) ||
                                  htmlText.match(/(?:Phone|Mobile)[\s\S]{1,150}?<\/section>/i);
        const searchScope = phoneSectionMatch ? phoneSectionMatch[0] : htmlText;

        const phoneMatch = searchScope.match(/(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}/) ||
                           searchScope.match(/(?:Phone|Mobile|tel:)[\s\S]{1,100}?([6-9]\d{9}|\+?\d{10,13})/i) ||
                           htmlText.match(/(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{9}/);
        if (phoneMatch) {
          const raw = phoneMatch[1] || phoneMatch[0];
          phone = raw.replace(/[^\d+]/g, '').trim();
        }

        // 2. Email matching
        const emailMatch = htmlText.match(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i) ||
                           htmlText.match(/class="ci-email"[\s\S]*?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i) ||
                           htmlText.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
        if (emailMatch) {
          email = emailMatch[1] || emailMatch[0];
        }

        // 3. Address matching
        const addressMatch = htmlText.match(/section class="ci-address"[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i) ||
                             htmlText.match(/class="ci-address"[\s\S]*?href=[^>]*>([^<]+)/i);
        if (addressMatch) {
          address = addressMatch[1].trim();
        }
      }
    } catch (e) {
      console.log('[MakeYourLeads] Contact fetch note:', e.message);
    }
    return { phone, email, address };
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'PING') {
      sendResponse({ status: 'PONG', platform: 'LINKEDIN' });
      return true;
    }

    if (request.action === 'STOP_SCRAPING') {
      shouldStop = true;
      isScraping = false;
      chrome.storage.local.set({ isLinkedInScrapingActive: false });
      chrome.storage.local.get(['linkedInScrapedLeads', 'linkedInSearchQuery'], (data) => {
        const leads = data.linkedInScrapedLeads || [];
        chrome.runtime.sendMessage({
          action: 'SCRAPE_COMPLETE',
          leads: leads,
          searchQuery: currentSearchQuery || data.linkedInSearchQuery || '',
          platform: 'LINKEDIN',
          stoppedByUser: true,
        });
      });
      sendResponse({ status: 'STOPPED' });
      return true;
    }

    if (request.action === 'START_LINKEDIN_SCRAPING') {
      if (isScraping) {
        sendResponse({ status: 'ALREADY_RUNNING' });
        return true;
      }

      const targetCount = parseInt(request.targetCount, 10) || 30;
      const existingFilter = request.existingFilter || { phones: [], names: [], linkedins: [] };
      startLinkedInScraping(targetCount, true, existingFilter);
      sendResponse({ status: 'STARTED' });
      return true;
    }
  });

  async function resumeLinkedInScrape(targetCount) {
    chrome.storage.local.get(['existingLinkedInFilter'], (data) => {
      startLinkedInScraping(targetCount, false, data.existingLinkedInFilter || { phones: [], names: [], linkedins: [] });
    });
  }

  async function startLinkedInScraping(targetCount, isFreshStart = true, existingFilter = { phones: [], names: [], linkedins: [] }) {
    isScraping = true;
    shouldStop = false;

    // Fast O(1) Sets for immediate duplicate filtering
    const existingPhonesSet = new Set((existingFilter.phones || []).map(p => String(p).replace(/[^\d+]/g, '')));
    const existingNamesSet = new Set((existingFilter.names || []).map(n => String(n).toLowerCase().trim()));
    const existingLinkedinsSet = new Set((existingFilter.linkedins || []).map(u => String(u).toLowerCase().split('?')[0].replace(/\/+$/, '')));
    let skippedExistingCount = 0;

    if (isFreshStart) {
      chrome.storage.local.set({ existingLinkedInFilter: existingFilter });
    }

    // Detect search query
    let searchQuery = '';
    const searchInput = document.querySelector('input.search-global-typeahead__input');
    if (searchInput && searchInput.value) {
      searchQuery = searchInput.value.trim();
    } else {
      const match = window.location.href.match(/[?&]keywords=([^&]+)/);
      if (match) searchQuery = decodeURIComponent(match[1].replace(/\+/g, ' '));
    }
    currentSearchQuery = searchQuery;

    // Load existing leads map
    const leadsMap = new Map();
    if (!isFreshStart) {
      const stored = await chrome.storage.local.get(['linkedInScrapedLeads']);
      if (Array.isArray(stored.linkedInScrapedLeads)) {
        stored.linkedInScrapedLeads.forEach(l => {
          if (l.linkedinUrl) leadsMap.set(l.linkedinUrl, l);
        });
      }
    } else {
      await chrome.storage.local.set({
        linkedInScrapedLeads: [],
        linkedInSearchQuery: searchQuery,
        targetLinkedInCount: targetCount,
        isLinkedInScrapingActive: true
      });
    }

    // Detect current page from URL
    const urlObj = new URL(window.location.href);
    let currentPageNum = parseInt(urlObj.searchParams.get('page') || '1', 10);
    const maxPages = 100;

    chrome.runtime.sendMessage({
      action: 'SCRAPE_PROGRESS',
      count: leadsMap.size,
      target: targetCount,
      status: `Scanning LinkedIn candidates on page ${currentPageNum}...`,
    });

    while (!shouldStop && leadsMap.size < targetCount && currentPageNum <= maxPages) {
      console.log(`[MakeYourLeads] Scanning page ${currentPageNum}...`);

      // Find all main search result containers
      let candidateCards = Array.from(document.querySelectorAll(
        'li.reusable-search__result-container, div[data-view-name*="result"], div[data-chameleon-result-urn], div.scaffold-layout__list-item'
      ));

      if (candidateCards.length === 0) {
        const primaryLinks = Array.from(document.querySelectorAll('a[href*="/in/"]')).filter(
          a => !a.closest('.entity-result__social-action, .search-snippets, div.t-12, div.t-black--light') &&
               !a.innerText.includes('mutual connection')
        );
        const cardSet = new Set();
        primaryLinks.forEach(link => {
          const c = link.closest('li, div.scaffold-layout__list-item') || link.parentElement?.parentElement;
          if (c) cardSet.add(c);
        });
        candidateCards = Array.from(cardSet);
      }

      console.log(`[MakeYourLeads] Found ${candidateCards.length} candidate elements on page ${currentPageNum}.`);

      // Process candidates on this page
      for (const card of candidateCards) {
        if (leadsMap.size >= targetCount || shouldStop) break;

        try {
          const allLinks = Array.from(card.querySelectorAll('a[href*="/in/"]'));
          const primaryTitleLink = allLinks.find(a => {
            const isMutual = a.closest(
              '.entity-result__simple-insight, .entity-result__badge, .reusable-search__insight, div[data-view-name*="insight"], .search-result__snippets, .t-12'
            ) || a.innerText.includes('mutual') || a.parentElement?.innerText?.includes('mutual connection');
            return !isMutual;
          });

          if (!primaryTitleLink) continue;

          const rawHref = primaryTitleLink.href || '';
          const cleanUrl = rawHref.split('?')[0].replace(/\/+$/, '');
          if (!cleanUrl.includes('/in/') || cleanUrl.endsWith('/in') || cleanUrl.includes('/overlay/')) continue;
          if (leadsMap.has(cleanUrl)) continue;

          // REAL-TIME DUPLICATE SKIP: If LinkedIn profile already exists in DB, skip instantly without fetching profile contact!
          if (existingLinkedinsSet.has(cleanUrl.toLowerCase())) {
            skippedExistingCount++;
            continue;
          }

          // Extract Primary Name
          let fullName = '';
          const nameContainer = primaryTitleLink.querySelector('span[aria-hidden="true"], span.actor-name') ||
                                card.querySelector('.entity-result__title-text a span[aria-hidden="true"], .entity-result__title a');

          if (nameContainer && nameContainer.innerText.trim()) {
            fullName = nameContainer.innerText.trim();
          } else {
            fullName = primaryTitleLink.innerText.trim();
          }

          fullName = fullName.split('\n')[0].replace(/·.*$/, '').replace(/â€¢.*$/, '').trim();

          if (!fullName || fullName.toLowerCase().includes('linkedin member') || fullName.toLowerCase().includes('mutual connection')) {
            continue;
          }

          // REAL-TIME DUPLICATE SKIP: If Full Name already exists in DB, skip instantly
          if (existingNamesSet.has(fullName.toLowerCase())) {
            skippedExistingCount++;
            continue;
          }

          // Contact details: Phone and Email from card snippet if visible
          let phone = '';
          let email = '';
          const cardText = card.innerText || '';
          const phoneMatch = cardText.match(/(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}/);
          if (phoneMatch) phone = phoneMatch[0];

          const emailMatch = cardText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
          if (emailMatch) email = emailMatch[0];

          // Fetch contact info modal overlay
          chrome.runtime.sendMessage({
            action: 'SCRAPE_PROGRESS',
            count: leadsMap.size,
            target: targetCount,
            status: `Checking contacts for ${fullName}...`,
          });

          const contactData = await fetchProfileContactInfo(cleanUrl);
          if (contactData.phone) phone = contactData.phone;
          if (contactData.email) email = contactData.email;
          await sleep(500);

          // STRICT FILTER: If neither phone nor email is present, skip!
          if (!phone && !email) {
            continue;
          }

          // REAL-TIME DUPLICATE SKIP: If Phone number already exists in DB, skip
          if (phone) {
            const phoneDigits = phone.replace(/[^\d+]/g, '');
            if (existingPhonesSet.has(phoneDigits) || existingPhonesSet.has(phone)) {
              skippedExistingCount++;
              continue;
            }
          }

          const lead = {
            fullName,
            businessName: fullName,
            phoneNumber: phone || '',
            email: email || '',
            linkedinUrl: cleanUrl,
            source: 'LINKEDIN',
            searchQuery: searchQuery || 'LinkedIn Search',
          };

          leadsMap.set(cleanUrl, lead);
          const currentLeadsArray = Array.from(leadsMap.values());

          // Save to persistent storage immediately
          chrome.storage.local.set({ linkedInScrapedLeads: currentLeadsArray });

          const skipNote = skippedExistingCount > 0 ? ` (${skippedExistingCount} saved leads bypassed)` : '';
          chrome.runtime.sendMessage({
            action: 'SCRAPE_PROGRESS',
            count: leadsMap.size,
            target: targetCount,
            status: `Collected fresh: ${fullName}${skipNote}`,
          });
        } catch (cardErr) {
          console.error('[MakeYourLeads] Error parsing candidate:', cardErr);
        }
      }

      if (leadsMap.size >= targetCount || shouldStop) break;

      // Scroll smoothly to bottom of page to bring pagination into view
      window.scrollTo(0, document.body.scrollHeight - 300);
      await sleep(1500);

      // Advance to Next Page
      const nextButton = (
        document.querySelector('button[aria-label="Next"]') ||
        document.querySelector('button.artdeco-pagination__button--next') ||
        Array.from(document.querySelectorAll('button span')).find(
          el => el.innerText.trim().toLowerCase() === 'next'
        )?.closest('button') ||
        document.querySelector(`button[aria-label="Page ${currentPageNum + 1}"]`)
      );

      if (nextButton && !nextButton.disabled && !nextButton.classList.contains('artdeco-button--disabled')) {
        currentPageNum++;
        chrome.runtime.sendMessage({
          action: 'SCRAPE_PROGRESS',
          count: leadsMap.size,
          target: targetCount,
          status: `Loading page ${currentPageNum}... (${leadsMap.size}/${targetCount} collected)`,
        });

        nextButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
        await sleep(500);
        nextButton.click();

        // Wait for page transition and render
        await sleep(3500);
        window.scrollTo(0, 0);
        await sleep(1000);
      } else {
        // If DOM click failed or button not found, advance via URL parameter
        const nextUrl = new URL(window.location.href);
        currentPageNum++;
        nextUrl.searchParams.set('page', String(currentPageNum));

        chrome.runtime.sendMessage({
          action: 'SCRAPE_PROGRESS',
          count: leadsMap.size,
          target: targetCount,
          status: `Navigating to search page ${currentPageNum}...`,
        });

        // Persist session before navigating
        await chrome.storage.local.set({
          linkedInScrapedLeads: Array.from(leadsMap.values()),
          isLinkedInScrapingActive: true,
          targetLinkedInCount: targetCount
        });

        window.location.href = nextUrl.toString();
        await sleep(5000);
        return; // Execution resumes in new page via storage check
      }
    }

    const finalLeads = Array.from(leadsMap.values());
    isScraping = false;
    await chrome.storage.local.set({ linkedInScrapedLeads: finalLeads, isLinkedInScrapingActive: false });

    chrome.runtime.sendMessage({
      action: 'SCRAPE_COMPLETE',
      leads: finalLeads,
      searchQuery,
      platform: 'LINKEDIN',
    });
  }
})();
