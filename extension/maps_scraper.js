// maps_scraper.js - Injected into Google Maps tabs
(function () {
  console.log('[MakeYourLeads] Google Maps scraper initialized.');

  let isScraping = false;
  let shouldStop = false;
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

  // Robust Phone Extraction function for Maps Card
  function extractPhoneFromCard(card) {
    if (!card) return '';

    // 1. Direct tel: links or phone aria labels
    const phoneEl = card.querySelector('a[href^="tel:"], button[data-tooltip*="phone" i], button[aria-label*="phone" i], button[aria-label*="call" i]');
    if (phoneEl) {
      const val = phoneEl.getAttribute('href') || phoneEl.getAttribute('aria-label') || phoneEl.innerText || '';
      const clean = val.replace(/[^\d+]/g, '').trim();
      if (clean.length >= 10 && clean.length <= 14) return clean;
    }

    // 2. Scan text contents across all card spans
    const cardText = card.innerText || '';

    // Matches Indian and international formats:
    // e.g. 098209 63746, +91 98209 63746, 020 2747 1234, 9820963746, 098209-63746
    const phoneRegexes = [
      /(?:\+91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}/g,
      /(?:0[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}/g,
      /0\d{2,4}[\s.-]?\d{6,8}/g,
      /\b\d{5}[\s.-]?\d{5}\b/g,
      /\b[6-9]\d{9}\b/g
    ];

    for (const regex of phoneRegexes) {
      const matches = cardText.match(regex);
      if (matches) {
        for (const m of matches) {
          const digits = m.replace(/[^\d]/g, '');
          if (digits.length >= 10 && digits.length <= 13) {
            return m.trim();
          }
        }
      }
    }

    return '';
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'PING') {
      sendResponse({ status: 'PONG', platform: 'GOOGLE_MAPS' });
      return true;
    }

    if (request.action === 'STOP_SCRAPING') {
      shouldStop = true;
      isScraping = false;
      chrome.storage.local.get(['scrapedLeads', 'currentSearchQuery'], (data) => {
        const leads = data.scrapedLeads || [];
        chrome.runtime.sendMessage({
          action: 'SCRAPE_COMPLETE',
          leads: leads,
          searchQuery: currentSearchQuery || data.currentSearchQuery || '',
          platform: 'GOOGLE_MAPS',
          stoppedByUser: true,
        });
      });
      sendResponse({ status: 'STOPPED' });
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

    // Fresh storage initialization
    const collectedLeadsMap = new Map();
    await chrome.storage.local.set({
      scrapedLeads: [],
      currentSearchQuery: searchQuery,
      isScrapingActive: true
    });

    const feed = getFeedElement();
    if (!feed) {
      chrome.runtime.sendMessage({
        action: 'SCRAPE_ERROR',
        error: 'Google Maps results feed not detected. Please make sure search results are displayed.',
      });
      isScraping = false;
      return;
    }

    let scrollAttempts = 0;
    const maxScrollAttempts = 300;
    let staleCount = 0;
    let lastCardCount = 0;

    chrome.runtime.sendMessage({
      action: 'SCRAPE_PROGRESS',
      count: 0,
      target: targetCount,
      status: 'Scanning Google Maps listings...',
    });

    while (!shouldStop && collectedLeadsMap.size < targetCount && scrollAttempts < maxScrollAttempts) {
      scrollAttempts++;

      // Query all cards rendered in DOM
      const cardElements = Array.from(document.querySelectorAll('div.Nv2PK, div[data-result-index]'));

      for (const card of cardElements) {
        if (collectedLeadsMap.size >= targetCount || shouldStop) break;

        try {
          let name = '';
          let rating = null;
          let address = '';
          let website = '';

          // Name
          const linkEl = card.querySelector('a.hfpxzc, a[href*="/maps/place/"]');
          if (linkEl) {
            name = linkEl.getAttribute('aria-label') || linkEl.innerText || '';
          }
          if (!name) {
            const h = card.querySelector('.qBF1Pd, .fontHeadlineSmall, div.fontTitleSmall');
            if (h) name = h.innerText.trim();
          }

          if (!name || collectedLeadsMap.has(name)) continue;

          // Rating
          const rEl = card.querySelector('span.MW4etd, span.ceNzKf');
          if (rEl) rating = parseFloat(rEl.innerText.trim()) || null;

          // Phone Number: Extract thoroughly
          let phone = extractPhoneFromCard(card);

          // If phone is not displayed on card snippet, click card briefly to reveal details
          if (!phone && linkEl && collectedLeadsMap.size < targetCount) {
            try {
              linkEl.click();
              await sleep(650);
              const pane = document.querySelector('div[role="main"], div.m6QErb.DxyBCb');
              if (pane) {
                const paneText = pane.innerText || '';
                const phoneMatch = paneText.match(/(?:\+91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}/) ||
                                   paneText.match(/\b\d{5}[\s.-]?\d{5}\b/);
                if (phoneMatch) phone = phoneMatch[0];

                const webEl = pane.querySelector('a[data-item-id="authority"], a[aria-label*="website" i]');
                if (webEl) website = webEl.href || '';
              }
            } catch (e) {
              console.log('Error inspecting detail pane:', e);
            }
          }

          // Address
          const addressRows = card.querySelectorAll('.W4Efsb, div.UaQ4mc');
          addressRows.forEach(row => {
            const txt = row.innerText.trim();
            if (txt && !address && /\b(road|lane|nagar|wadi|pune|mumbai|street|chowk|floor|sector|midc|area|near|opp)\b/i.test(txt)) {
              address = txt;
            }
          });

          // Website
          if (!website) {
            const webBtn = card.querySelector('a[data-value="Website"], a[aria-label*="website" i]');
            if (webBtn) website = webBtn.href || '';
          }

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

          collectedLeadsMap.set(name, lead);
          const currentLeadsArray = Array.from(collectedLeadsMap.values());

          // Persist in chrome.storage.local immediately so progress is never lost
          chrome.storage.local.set({ scrapedLeads: currentLeadsArray });

          chrome.runtime.sendMessage({
            action: 'SCRAPE_PROGRESS',
            count: collectedLeadsMap.size,
            target: targetCount,
            status: `Collected: ${name} (${phone})`,
          });
        } catch (cardErr) {
          console.error('[MakeYourLeads] Error parsing Maps card:', cardErr);
        }
      }

      if (collectedLeadsMap.size >= targetCount || shouldStop) break;

      // Scroll action:
      if (feed && feed !== document.body) {
        feed.scrollTop = feed.scrollHeight;
        feed.scrollBy(0, 1500);
      }

      if (cardElements.length > 0) {
        cardElements[cardElements.length - 1].scrollIntoView({ behavior: 'smooth', block: 'end' });
      }

      if (cardElements.length === lastCardCount) {
        staleCount++;
      } else {
        staleCount = 0;
        lastCardCount = cardElements.length;
      }

      // Check if end reached
      const endMarker = document.querySelector('.HlvSq, .pbTTYe');
      if (endMarker && endMarker.innerText.includes("reached the end")) {
        console.log('[MakeYourLeads] End of results reached.');
        break;
      }

      if (staleCount >= 8) {
        console.log('[MakeYourLeads] No more new results loading.');
        break;
      }

      await sleep(1500);
    }

    const finalLeads = Array.from(collectedLeadsMap.values());
    isScraping = false;
    await chrome.storage.local.set({ scrapedLeads: finalLeads, isScrapingActive: false });

    chrome.runtime.sendMessage({
      action: 'SCRAPE_COMPLETE',
      leads: finalLeads,
      searchQuery,
      platform: 'GOOGLE_MAPS',
    });
  }
})();
