// maps_scraper.js - Injected into Google Maps tabs
(function () {
  console.log('[MakeYourLeads] Google Maps scraper ready.');

  let isScraping = false;
  let shouldStop = false;
  let currentLeadsMap = new Map();
  let currentSearchQuery = '';

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Find scrollable feed container on Google Maps
  function getFeedElement() {
    const candidates = [
      'div[role="feed"]',
      'div[aria-label*="Results for"]',
      'div[aria-label*="results" i]',
      '.m6QErb.DxyBCb.kA9KIf.dS8AEf',
      '.m6QErb[aria-label]',
      'div.m6QErb'
    ];

    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (el && (el.scrollHeight > el.clientHeight || el.querySelector('div.Nv2PK, a.hfpxzc'))) {
        return el;
      }
    }

    const anyCard = document.querySelector('div.Nv2PK, a.hfpxzc, div[data-result-index]');
    if (anyCard) {
      let p = anyCard.parentElement;
      while (p && p !== document.body) {
        if (p.scrollHeight > 500) return p;
        p = p.parentElement;
      }
    }

    return document.querySelector('div[role="feed"]') || document.body;
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'PING') {
      sendResponse({ status: 'PONG', platform: 'GOOGLE_MAPS' });
      return true;
    }

    if (request.action === 'STOP_SCRAPING') {
      shouldStop = true;
      // Immediately package whatever we collected so far and return to user!
      const leadsArray = Array.from(currentLeadsMap.values());
      isScraping = false;
      chrome.runtime.sendMessage({
        action: 'SCRAPE_COMPLETE',
        leads: leadsArray,
        searchQuery: currentSearchQuery,
        platform: 'GOOGLE_MAPS',
        stoppedByUser: true,
      });
      sendResponse({ status: 'STOPPED', count: leadsArray.length });
      return true;
    }

    if (request.action === 'START_MAPS_SCRAPING') {
      if (isScraping) {
        sendResponse({ status: 'ALREADY_RUNNING' });
        return true;
      }

      const targetCount = parseInt(request.targetCount, 10) || 50;
      startScraping(targetCount);
      sendResponse({ status: 'STARTED' });
      return true;
    }
  });

  async function startScraping(targetCount) {
    isScraping = true;
    shouldStop = false;
    currentLeadsMap.clear();

    // Detect search query
    let searchQuery = '';
    const searchInput = document.querySelector('#searchboxinput');
    if (searchInput && searchInput.value) {
      searchQuery = searchInput.value.trim();
    } else {
      const match = window.location.href.match(/\/maps\/search\/([^/@?]+)/);
      if (match) searchQuery = decodeURIComponent(match[1].replace(/\+/g, ' '));
    }
    currentSearchQuery = searchQuery;

    const feed = getFeedElement();
    if (!feed) {
      chrome.runtime.sendMessage({
        action: 'SCRAPE_ERROR',
        error: 'Could not find Google Maps search results sidebar. Please run a search first on Google Maps.',
      });
      isScraping = false;
      return;
    }

    let scrollAttempts = 0;
    const maxScrollAttempts = 400;
    let staleCount = 0;
    let lastRenderedCount = 0;

    chrome.runtime.sendMessage({
      action: 'SCRAPE_PROGRESS',
      count: 0,
      target: targetCount,
      status: 'Scrolling down Google Maps sidebar to load listings...',
    });

    while (!shouldStop && currentLeadsMap.size < targetCount && scrollAttempts < maxScrollAttempts) {
      scrollAttempts++;

      // Scan all card elements in feed
      const cards = (feed ? feed.querySelectorAll('div.Nv2PK, div.THOPZb, a.hfpxzc') : []) || [];
      const fallbackCards = cards.length > 0 ? cards : document.querySelectorAll('div.Nv2PK, a.hfpxzc');

      for (const card of fallbackCards) {
        if (currentLeadsMap.size >= targetCount || shouldStop) break;

        try {
          let name = '';
          let placeUrl = '';
          let rating = null;
          let phone = '';
          let address = '';
          let website = '';

          // Name and URL
          const linkEl = card.tagName === 'A' ? card : card.querySelector('a.hfpxzc, a[href*="/maps/place/"]');
          if (linkEl) {
            placeUrl = linkEl.href || '';
            name = linkEl.getAttribute('aria-label') || linkEl.innerText || '';
          }

          if (!name) {
            const heading = card.querySelector('.qBF1Pd, .fontHeadlineSmall, div.fontTitleSmall');
            if (heading) name = heading.innerText.trim();
          }

          if (!name || currentLeadsMap.has(name)) continue;

          // Rating
          const ratingEl = card.querySelector('span.MW4etd, span.ceNzKf');
          if (ratingEl) rating = parseFloat(ratingEl.innerText.trim()) || null;

          // Full Text Phone Scanner
          const cardAllText = card.innerText || '';
          const phoneRegex = /(?:(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}|0\d{2,4}[\s.-]?\d{5,8}|\+?\d{10,12})/g;
          const phoneMatches = cardAllText.match(phoneRegex);
          if (phoneMatches) {
            for (const match of phoneMatches) {
              const digitsOnly = match.replace(/[^\d]/g, '');
              if (digitsOnly.length >= 10 && digitsOnly.length <= 13) {
                phone = match.trim();
                break;
              }
            }
          }

          if (!phone) {
            const telLink = card.querySelector('a[href^="tel:"], button[data-tooltip*="phone" i], button[aria-label*="phone" i]');
            if (telLink) {
              const hrefVal = telLink.getAttribute('href') || telLink.getAttribute('aria-label') || '';
              const cleanHref = hrefVal.replace(/[^\d+]/g, '');
              if (cleanHref.length >= 10) phone = cleanHref;
            }
          }

          // Address extraction from text rows
          const textRows = card.querySelectorAll('.W4Efsb, .W4Efsb > span, div.UaQ4mc');
          textRows.forEach((row) => {
            const txt = row.innerText.trim();
            if (!txt) return;
            if (txt.includes('·')) {
              const parts = txt.split('·');
              if (parts[1]) address = parts[1].trim();
            } else if (!address && /\b(road|lane|nagar|wadi|pune|mumbai|street|opposite|near|bldg|chowk|floor|sector|midc|area)\b/i.test(txt)) {
              address = txt;
            }
          });

          // Website
          const websiteBtn = card.querySelector('a[data-value="Website"], a[aria-label*="website" i]');
          if (websiteBtn) website = websiteBtn.href || '';

          // STRICT FILTER: Require verified phone number!
          if (!phone) {
            continue;
          }

          const lead = {
            businessName: name,
            phoneNumber: phone,
            address: address || '',
            websiteUrl: website || '',
            googleRating: rating,
            searchQuery: searchQuery || 'Google Maps Search',
          };

          currentLeadsMap.set(name, lead);

          chrome.runtime.sendMessage({
            action: 'SCRAPE_PROGRESS',
            count: currentLeadsMap.size,
            target: targetCount,
            status: `Collected: ${name} (${phone})`,
          });
        } catch (cardErr) {
          console.error('[MakeYourLeads] Error parsing card:', cardErr);
        }
      }

      // Check if stalled or end of list
      const allRendered = document.querySelectorAll('div.Nv2PK');
      if (allRendered.length === lastRenderedCount) {
        staleCount++;
      } else {
        staleCount = 0;
        lastRenderedCount = allRendered.length;
      }

      // Continuous dynamic multi-step scroll:
      // 1. Scroll container down
      if (feed && feed !== document.body) {
        feed.scrollTop = feed.scrollHeight;
        feed.scrollBy(0, 1200);
      }

      // 2. Scroll the bottom-most card into viewport to force Google Maps lazy-loading
      if (allRendered.length > 0) {
        allRendered[allRendered.length - 1].scrollIntoView({ behavior: 'smooth', block: 'end' });
      }

      // Check for Google Maps end-of-feed indicator
      const endOfList = document.querySelector('.HlvSq, .pbTTYe');
      if (endOfList && endOfList.innerText.includes("reached the end")) {
        console.log('[MakeYourLeads] End of Google Maps results reached.');
        break;
      }

      // If no new cards render after 6 scroll attempts, conclude feed is exhausted
      if (staleCount >= 6) {
        console.log('[MakeYourLeads] Feed exhausted (no more listings available).');
        break;
      }

      await sleep(1800);
    }

    const leadsArray = Array.from(currentLeadsMap.values());
    isScraping = false;

    chrome.runtime.sendMessage({
      action: 'SCRAPE_COMPLETE',
      leads: leadsArray,
      searchQuery,
      platform: 'GOOGLE_MAPS',
    });
  }
})();
