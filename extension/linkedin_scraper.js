// linkedin_scraper.js - Injected into LinkedIn search tabs
(function () {
  console.log('[MakeYourLeads] LinkedIn scraper ready.');

  let isScraping = false;
  let shouldStop = false;
  let currentLeadsMap = new Map();
  let currentSearchQuery = '';

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
      console.log('[MakeYourLeads] Error fetching contact info overlay:', e.message);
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
      // Immediately package whatever leads were collected so far and send to popup!
      const leadsArray = Array.from(currentLeadsMap.values());
      isScraping = false;
      chrome.runtime.sendMessage({
        action: 'SCRAPE_COMPLETE',
        leads: leadsArray,
        searchQuery: currentSearchQuery,
        platform: 'LINKEDIN',
        stoppedByUser: true,
      });
      sendResponse({ status: 'STOPPED', count: leadsArray.length });
      return true;
    }

    if (request.action === 'START_LINKEDIN_SCRAPING') {
      if (isScraping) {
        sendResponse({ status: 'ALREADY_RUNNING' });
        return true;
      }

      const targetCount = parseInt(request.targetCount, 10) || 30;
      startLinkedInScraping(targetCount);
      sendResponse({ status: 'STARTED' });
      return true;
    }
  });

  async function startLinkedInScraping(targetCount) {
    isScraping = true;
    shouldStop = false;
    currentLeadsMap.clear();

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

    // Detect current page from URL
    const urlObj = new URL(window.location.href);
    let currentPageNum = parseInt(urlObj.searchParams.get('page') || '1', 10);
    const maxPages = 100;

    chrome.runtime.sendMessage({
      action: 'SCRAPE_PROGRESS',
      count: 0,
      target: targetCount,
      status: `Scanning LinkedIn candidates on page ${currentPageNum}...`,
    });

    while (!shouldStop && currentLeadsMap.size < targetCount && currentPageNum <= maxPages) {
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

      console.log(`[MakeYourLeads] Found ${candidateCards.length} candidates on page ${currentPageNum}.`);

      // Process candidates on this page
      for (const card of candidateCards) {
        if (currentLeadsMap.size >= targetCount || shouldStop) break;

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
          if (currentLeadsMap.has(cleanUrl)) continue;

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
            count: currentLeadsMap.size,
            target: targetCount,
            status: `Reading contact details for ${fullName}...`,
          });

          const contactData = await fetchProfileContactInfo(cleanUrl);
          if (contactData.phone) phone = contactData.phone;
          if (contactData.email) email = contactData.email;
          await sleep(600); // graceful delay

          // STRICT FILTER: If neither phone nor email is present, skip!
          if (!phone && !email) {
            console.log(`[MakeYourLeads] Skipping ${fullName}: no phone or email available.`);
            continue;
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

          currentLeadsMap.set(cleanUrl, lead);
          console.log('[MakeYourLeads] Saved lead with contact:', lead);

          chrome.runtime.sendMessage({
            action: 'SCRAPE_PROGRESS',
            count: currentLeadsMap.size,
            target: targetCount,
            status: `Collected: ${fullName} (${phone || email})`,
          });
        } catch (cardErr) {
          console.error('[MakeYourLeads] Error parsing candidate:', cardErr);
        }
      }

      if (currentLeadsMap.size >= targetCount || shouldStop) break;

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
          count: currentLeadsMap.size,
          target: targetCount,
          status: `Clicking next to load page ${currentPageNum}... (${currentLeadsMap.size}/${targetCount} collected)`,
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
          count: currentLeadsMap.size,
          target: targetCount,
          status: `Navigating to search page ${currentPageNum}...`,
        });

        // Use location replace to advance to next page
        window.location.href = nextUrl.toString();
        // Give time for browser navigation
        await sleep(5000);
        break;
      }
    }

    const leadsArray = Array.from(currentLeadsMap.values());
    isScraping = false;

    chrome.runtime.sendMessage({
      action: 'SCRAPE_COMPLETE',
      leads: leadsArray,
      searchQuery,
      platform: 'LINKEDIN',
    });
  }
})();
