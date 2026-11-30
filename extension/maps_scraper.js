// maps_scraper.js - Universal Injected Script for Google Maps
(function () {
  console.log('[MakeYourLeads] Google Maps universal scraper ready.');

  let isScraping = false;
  let shouldStop = false;
  let currentSearchQuery = '';
  let activeCollectedLeads = new Map();

  // Helper sleep
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Find scrollable feed container across any OS, browser language, or display resolution
  function getFeedElement() {
    const selectors = [
      'div[role="feed"]',
      'div[aria-label*="Results" i]',
      'div[aria-label*="results" i]',
      '.m6QErb.DxyBCb.kA9KIf.dS8AEf',
      '.m6QErb[aria-label]',
      'div.m6QErb',
      'div[role="main"]'
    ];

    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && (el.scrollHeight > el.clientHeight || el.querySelector('div.Nv2PK, a.hfpxzc'))) {
        return el;
      }
    }

    // Dynamic parent walk: find parent of any card
    const anyCard = document.querySelector('div.Nv2PK, a.hfpxzc, div[data-result-index]');
    if (anyCard) {
      let p = anyCard.parentElement;
      while (p && p !== document.body) {
        if (p.scrollHeight > 500 && p.clientHeight > 300) return p;
        p = p.parentElement;
      }
    }

    return document.querySelector('div[role="feed"]') || document.body;
  }

  // Universal international and local phone number extractor
  function extractPhoneFromText(text) {
    if (!text) return '';

    // Universal regex supporting:
    // 1. Indian formats (+91, 091, 0..., 10-12 digits with spaces or hyphens)
    // 2. US/Canada/UK/UAE/International formats (+1, +44, +971, (xxx) xxx-xxxx, xxx-xxx-xxxx)
    // 3. Raw standard landlines (020 12345678, etc.)
    const phoneRegexes = [
      /(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{3,5}/g,
      /(?:(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5})/g,
      /(?:0\d{2,4}[\s.-]?\d{5,8})/g,
      /\b\d{5}[\s.-]?\d{5}\b/g,
      /\b\d{10,12}\b/g
    ];

    for (const regex of phoneRegexes) {
      const matches = text.match(regex);
      if (matches) {
        for (const m of matches) {
          const digits = m.replace(/[^\d]/g, '');
          // Valid phone number range across global telecom: 10 to 14 digits
          if (digits.length >= 10 && digits.length <= 14) {
            // Filter out common false positives (e.g. timestamps, postal pin codes like 411057)
            if (digits.length === 6) continue;
            return m.trim();
          }
        }
      }
    }

    return '';
  }

  // Universal phone extraction from detail side-pane (across all languages and browser layouts)
  function getPhoneFromDetailPane() {
    // 1. Universal Google Maps data-item-id attribute (standardized globally in Google's internal API)
    const telItems = document.querySelectorAll(
      '[data-item-id^="phone:tel:"], [data-item-id*="phone"], [data-item-id*="tel:"], a[href^="tel:"]'
    );
    for (const el of telItems) {
      const itemId = el.getAttribute('data-item-id') || '';
      if (itemId.includes('phone:tel:') || itemId.includes('tel:')) {
        const raw = itemId.replace(/.*tel:/, '').trim();
        const p = extractPhoneFromText(raw);
        if (p) return p;
      }
      const href = el.getAttribute('href') || '';
      if (href.startsWith('tel:')) {
        const p = extractPhoneFromText(href.replace('tel:', ''));
        if (p) return p;
      }
      const aria = el.getAttribute('aria-label') || el.innerText || '';
      const p = extractPhoneFromText(aria);
      if (p) return p;
    }

    // 2. Multilingual & Icon-based lookup (Phone, Téléphone, Teléfono, Telefon, 电话, etc.)
    const buttons = document.querySelectorAll(
      'button[aria-label*="phone" i], button[aria-label*="call" i], button[aria-label*="tél" i], button[aria-label*="tel" i], button[data-tooltip*="phone" i], button.CsEnBe, a.CsEnBe'
    );
    for (const btn of buttons) {
      const aria = btn.getAttribute('aria-label') || btn.innerText || '';
      const p = extractPhoneFromText(aria);
      if (p) return p;
    }

    // 3. Scan phone icon SVGs and their parent/sibling text container
    const phoneIcons = document.querySelectorAll('svg[aria-hidden="true"], img[src*="phone" i]');
    for (const icon of phoneIcons) {
      const container = icon.closest('button, a, div[role="button"]') || icon.parentElement?.parentElement;
      if (container) {
        const p = extractPhoneFromText(container.getAttribute('aria-label') || container.innerText || '');
        if (p) return p;
      }
    }

    // 4. Fallback: Scan text inside main detail pane container
    const pane = document.querySelector('div[role="main"], div.m6QErb.DxyBCb, div.bJ10Ne');
    if (pane) {
      const p = extractPhoneFromText(pane.innerText || '');
      if (p) return p;
    }

    return '';
  }

  // Universal website extraction from detail pane
  function getWebsiteFromDetailPane() {
    const webEl = document.querySelector(
      'a[data-item-id="authority"], a[data-item-id*="website" i], a[aria-label*="website" i], a[aria-label*="site" i]'
    );
    if (webEl && webEl.href && !webEl.href.includes('google.com/maps')) {
      return webEl.href;
    }
    return '';
  }

  // Universal address extraction from detail pane
  function getAddressFromDetailPane() {
    const addrEl = document.querySelector(
      'button[data-item-id="address"], button[data-item-id*="address" i], button[aria-label*="Address" i], button[aria-label*="Adresse" i]'
    );
    if (addrEl) {
      const aria = addrEl.getAttribute('aria-label') || addrEl.innerText || '';
      return aria.replace(/^Address:\s*/i, '').trim();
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
      const leadsArray = Array.from(activeCollectedLeads.values());
      chrome.storage.local.set({ mapsScrapedLeads: leadsArray });
      chrome.runtime.sendMessage({
        action: 'SCRAPE_COMPLETE',
        leads: leadsArray,
        searchQuery: currentSearchQuery,
        platform: 'GOOGLE_MAPS',
        stoppedByUser: true,
      });
      sendResponse({ status: 'STOPPING' });
      return true;
    }

    if (request.action === 'START_MAPS_SCRAPING') {
      if (isScraping) {
        sendResponse({ status: 'ALREADY_RUNNING' });
        return true;
      }

      const targetCount = parseInt(request.targetCount, 10) || 50;
      const existingFilter = request.existingFilter || { phones: [], names: [] };
      startScraping(targetCount, existingFilter);
      sendResponse({ status: 'STARTED' });
      return true;
    }
  });

  async function startScraping(targetCount, existingFilter = { phones: [], names: [] }) {
    isScraping = true;
    shouldStop = false;

    // Build lookup sets for existing DB leads to skip in real time
    const existingPhonesSet = new Set((existingFilter.phones || []).map(p => String(p).replace(/[^\d+]/g, '')));
    const existingNamesSet = new Set((existingFilter.names || []).map(n => String(n).toLowerCase().trim()));
    let skippedExistingCount = 0;

    // Detect search query from URL or search box
    let searchQuery = '';
    const searchInput = document.querySelector('#searchboxinput, input[name="q"], input[aria-label*="Search" i]');
    if (searchInput && searchInput.value) {
      searchQuery = searchInput.value.trim();
    } else {
      const match = window.location.href.match(/\/maps\/search\/([^/@?]+)/);
      if (match) searchQuery = decodeURIComponent(match[1].replace(/\+/g, ' '));
    }

    const feed = getFeedElement();
    if (!feed) {
      chrome.runtime.sendMessage({
        action: 'SCRAPE_ERROR',
        error: 'Google Maps results feed not detected. Please make sure search results are displayed.',
      });
      isScraping = false;
      return;
    }

    const collectedLeads = new Map();
    activeCollectedLeads = collectedLeads;
    currentSearchQuery = searchQuery;

    let scrollAttempts = 0;
    const maxScrollAttempts = 300;
    let staleScrolls = 0;
    let lastRenderedCount = 0;
    let isFinalPass = false;

    chrome.runtime.sendMessage({
      action: 'SCRAPE_PROGRESS',
      count: 0,
      target: targetCount,
      status: 'Scrolling and collecting listings...',
    });

    while (!shouldStop && collectedLeads.size < targetCount && scrollAttempts < maxScrollAttempts) {
      scrollAttempts++;

      // Scan all card elements in feed across different Google Maps layouts
      const cards = (feed ? feed.querySelectorAll('div.Nv2PK, div.THOPZb, a.hfpxzc, div[data-result-index]') : []) || [];
      const fallbackCards = cards.length > 0 ? cards : document.querySelectorAll('div.Nv2PK, a.hfpxzc');

      for (const card of fallbackCards) {
        if (collectedLeads.size >= targetCount || shouldStop) break;

        try {
          let name = '';
          let placeUrl = '';
          let rating = null;
          let reviews = 0;
          let phone = '';
          let address = '';
          let website = '';
          let category = '';

          // Name and URL
          const linkEl = card.tagName === 'A' ? card : card.querySelector('a.hfpxzc, a[href*="/maps/place/"], a[role="link"]');
          if (linkEl) {
            placeUrl = linkEl.href || '';
            name = linkEl.getAttribute('aria-label') || linkEl.innerText || '';
          }

          if (!name) {
            const heading = card.querySelector('.qBF1Pd, .fontHeadlineSmall, div.fontTitleSmall, h3');
            if (heading) name = heading.innerText.trim();
          }

          // Strip Google Maps link state suffixes like "· Visited link"
          name = name
            .replace(/\s*·\s*Visited link.*$/i, '')
            .replace(/\s*·\s*Website.*$/i, '')
            .replace(/\s*·\s*Directions.*$/i, '')
            .replace(/\s*Visited link.*$/i, '')
            .replace(/\s*Â·.*$/i, '')
            .replace(/\s*â€¢.*$/i, '')
            .trim();

          if (!name || collectedLeads.has(name)) continue;

          // REAL-TIME DUPLICATE SKIP: If business name already exists in user's saved DB leads, skip immediately!
          if (existingNamesSet.has(name.toLowerCase())) {
            skippedExistingCount++;
            continue;
          }

          // Rating & Reviews
          const ratingEl = card.querySelector('span.MW4etd, span.ceNzKf');
          if (ratingEl) rating = parseFloat(ratingEl.innerText.trim()) || null;

          const reviewsEl = card.querySelector('span.UY7F9, span[aria-label*="review" i]');
          if (reviewsEl) {
            const revText = reviewsEl.innerText.replace(/[^\d]/g, '');
            if (revText) reviews = parseInt(revText, 10);
          }

          // Address & Category from text snippets
          const textRows = card.querySelectorAll('.W4Efsb, .W4Efsb > span, div.UaQ4mc');
          textRows.forEach((row) => {
            const txt = row.innerText.trim();
            if (!txt) return;

            if (txt.includes('·')) {
              const parts = txt.split('·');
              if (!category && parts[0]) category = parts[0].trim();
              if (parts[1]) address = parts[1].trim();
            } else if (!category && txt.length < 35 && !/\d/.test(txt)) {
              category = txt;
            } else if (!address && /\b(road|lane|nagar|wadi|pune|street|opposite|near|bldg|chowk|floor|wakad|hinjewadi|mumbai|delhi|bangalore)\b/i.test(txt)) {
              address = txt;
            }
          });

          // Website button on card preview
          const websiteBtn = card.querySelector('a[data-value="Website"], a[aria-label*="website" i]');
          if (websiteBtn) website = websiteBtn.href || '';

          // 1. FAST PASS: Direct phone extraction from card preview if visible
          const cardAllText = card.innerText || '';
          phone = extractPhoneFromText(cardAllText);

          if (!phone) {
            const telLink = card.querySelector('a[href^="tel:"], button[data-tooltip*="phone" i], button[aria-label*="phone" i]');
            if (telLink) {
              const hrefVal = telLink.getAttribute('href') || telLink.getAttribute('aria-label') || '';
              phone = extractPhoneFromText(hrefVal);
            }
          }

          // 2. DETAIL PANE INSPECTION: If card doesn't show phone, inspect detail pane
          if (!phone && linkEl && collectedLeads.size < targetCount) {
            try {
              linkEl.click();
              // Adaptive fast polling: wait only until phone appears or max 650ms (faster scraping speed)
              let waited = 0;
              while (waited < 650) {
                await sleep(130);
                waited += 130;
                phone = getPhoneFromDetailPane();
                if (phone) break;
              }

              if (!website) website = getWebsiteFromDetailPane();
              if (!address) address = getAddressFromDetailPane();
            } catch (clickErr) {
              console.log('[MakeYourLeads] Detail inspection note:', clickErr);
            }
          }

          // STRICT FILTER: Require verified phone number
          if (!phone) {
            continue;
          }

          // REAL-TIME DUPLICATE SKIP: If phone number already exists in user's saved DB leads, skip!
          const phoneDigits = phone.replace(/[^\d+]/g, '');
          if (existingPhonesSet.has(phoneDigits) || existingPhonesSet.has(phone)) {
            skippedExistingCount++;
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

          collectedLeads.set(name, lead);
          chrome.storage.local.set({ mapsScrapedLeads: Array.from(collectedLeads.values()), mapsSearchQuery: searchQuery });

          const skipNote = skippedExistingCount > 0 ? ` (${skippedExistingCount} saved leads bypassed)` : '';
          chrome.runtime.sendMessage({
            action: 'SCRAPE_PROGRESS',
            count: collectedLeads.size,
            target: targetCount,
            status: `Collected fresh: ${name}${skipNote}`,
          });
        } catch (cardErr) {
          console.error('[MakeYourLeads] Error parsing card:', cardErr);
        }
      }

      if (isFinalPass) {
        console.log('[MakeYourLeads] Final pass over bottom listings complete.');
        break;
      }

      // Scroll container down
      if (feed && feed !== document.body) {
        feed.scrollTop += 900;
        feed.scrollBy(0, 1100);
      }
      const allRendered = document.querySelectorAll('div.Nv2PK');
      if (allRendered.length > 0) {
        allRendered[allRendered.length - 1].scrollIntoView({ behavior: 'smooth', block: 'end' });
      }

      await sleep(1000);

      // Check if end of list reached — do one final pass so bottom-most cards aren't missed
      const endOfList = document.querySelector('.HlvSq, .pbTTYe');
      if (endOfList && (endOfList.innerText.includes("reached the end") || endOfList.innerText.includes("No more results"))) {
        console.log('[MakeYourLeads] End of Google Maps results reached; running final pass.');
        isFinalPass = true;
      }

      // Stop if 3 consecutive scrolls produce no new listings
      if (allRendered.length === lastRenderedCount) {
        staleScrolls++;
        if (staleScrolls >= 3) {
          console.log('[MakeYourLeads] Stopped: 3 scrolls produced no new listings.');
          break;
        }
      } else {
        staleScrolls = 0;
        lastRenderedCount = allRendered.length;
      }
    }

    const leadsArray = Array.from(collectedLeads.values());
    isScraping = false;
    await chrome.storage.local.set({ mapsScrapedLeads: leadsArray });

    chrome.runtime.sendMessage({
      action: 'SCRAPE_COMPLETE',
      leads: leadsArray,
      searchQuery,
      platform: 'GOOGLE_MAPS',
    });
  }
})();
