// popup.js - Controller for MakeYourLeads Extension UI
document.addEventListener('DOMContentLoaded', async () => {
  const platformStatus = document.getElementById('platformStatus');
  const platformText = document.getElementById('platformText');
  const startBtn = document.getElementById('startBtn');
  const startBtnText = document.getElementById('startBtnText');
  const stopBtn = document.getElementById('stopBtn');
  const leadCountInput = document.getElementById('leadCount');
  const serverUrlInput = document.getElementById('serverUrl');
  const settingsToggle = document.getElementById('settingsToggle');
  const settingsPanel = document.getElementById('settingsPanel');
  const userEmailDisplay = document.getElementById('userEmailDisplay');
  const changeAccountBtn = document.getElementById('changeAccountBtn');
  const accountInputBox = document.getElementById('accountInputBox');
  const userEmailInput = document.getElementById('userEmailInput');
  const saveAccountBtn = document.getElementById('saveAccountBtn');
  const unlinkedWarning = document.getElementById('unlinkedWarning');
  const creditsBadge = document.getElementById('creditsBadge');
  const creditsValue = document.getElementById('creditsValue');
  const progressBox = document.getElementById('progressBox');
  const progressText = document.getElementById('progressText');
  const progressStatus = document.getElementById('progressStatus');
  const resultsBox = document.getElementById('resultsBox');
  const resultsCount = document.getElementById('resultsCount');
  const syncAndDownloadBtn = document.getElementById('syncAndDownloadBtn');
  const directDownloadBtn = document.getElementById('directDownloadBtn');

  // Custom In-App Modal Elements
  const customModal = document.getElementById('customModal');
  const modalIcon = document.getElementById('modalIcon');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  let currentPlatform = null;
  let activeTabId = null;
  let latestLeads = [];
  let latestQuery = '';
  let currentUserEmail = '';
  let userCredits = 0;

  function showModal(title, message, icon = '🎉') {
    modalIcon.innerText = icon;
    modalTitle.innerText = title;
    modalBody.innerText = message;
    customModal.style.display = 'flex';
  }

  modalCloseBtn.addEventListener('click', () => {
    customModal.style.display = 'none';
  });

  // Toggle server settings accordion
  if (settingsToggle && settingsPanel) {
    settingsToggle.addEventListener('click', () => {
      settingsPanel.style.display = settingsPanel.style.display === 'block' ? 'none' : 'block';
    });
  }

  // Verify and fetch live credit balance for connected account
  async function refreshAccountCredits(email, serverUrl) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail) {
      userEmailDisplay.innerText = 'Not Linked';
      userEmailDisplay.style.color = '#64748B';
      changeAccountBtn.innerText = 'Link Account';
      unlinkedWarning.style.display = 'flex';
      creditsBadge.style.display = 'none';
      currentUserEmail = '';
      return false;
    }

    try {
      const cleanServer = (serverUrl || 'https://makeyourleads-ten.vercel.app').replace(/\/+$/, '');
      const res = await fetch(`${cleanServer}/api/extension/check-account?email=${encodeURIComponent(cleanEmail)}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      if (data.success && data.user) {
        currentUserEmail = data.user.email;
        userCredits = data.user.creditsBalance ?? 0;
        userEmailDisplay.innerText = currentUserEmail;
        userEmailDisplay.style.color = '#0B132B';
        changeAccountBtn.innerText = 'Change';
        unlinkedWarning.style.display = 'none';
        creditsBadge.style.display = 'inline-flex';
        creditsValue.innerText = `${userCredits.toLocaleString()} Credits`;
        chrome.storage.local.set({ userEmail: currentUserEmail });
        return true;
      } else {
        userEmailDisplay.innerText = cleanEmail;
        changeAccountBtn.innerText = 'Relink';
        unlinkedWarning.style.display = 'flex';
        unlinkedWarning.innerHTML = `<span>⚠️</span><span>Account "${cleanEmail}" not found in system.</span>`;
        creditsBadge.style.display = 'none';
        currentUserEmail = '';
        return false;
      }
    } catch (e) {
      console.warn('Could not verify account online:', e);
      currentUserEmail = cleanEmail;
      userEmailDisplay.innerText = cleanEmail;
      changeAccountBtn.innerText = 'Change';
      unlinkedWarning.style.display = 'none';
      creditsBadge.style.display = 'inline-flex';
      creditsValue.innerText = 'Connected';
      chrome.storage.local.set({ userEmail: cleanEmail });
      return true;
    }
  }

  // Detect current active tab platform
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) {
    activeTabId = tab.id;
    const url = tab.url || '';

    if (url.includes('google.com/maps') || url.includes('google.co.in/maps')) {
      currentPlatform = 'GOOGLE_MAPS';
      platformStatus.className = 'platform-status status-maps';
      platformText.innerText = 'Google Maps Search Detected';
      startBtn.disabled = false;
      startBtnText.innerText = 'Scrape Google Maps Leads';
    } else if (url.includes('linkedin.com/search') || url.includes('linkedin.com/in/')) {
      currentPlatform = 'LINKEDIN';
      platformStatus.className = 'platform-status status-linkedin';
      platformText.innerText = 'LinkedIn Search Detected';
      startBtn.disabled = false;
      startBtnText.innerText = 'Scrape LinkedIn Decision Makers';
    } else {
      currentPlatform = null;
      platformStatus.className = 'platform-status status-inactive';
      platformText.innerText = 'Open Google Maps or LinkedIn Search';
      startBtn.disabled = true;
      startBtnText.innerText = 'Navigate to Maps or LinkedIn';
    }
  }

  // Load saved config & user account
  chrome.storage.local.get([
    'serverUrl',
    'leadCount',
    'userEmail',
    'mapsScrapedLeads',
    'mapsSearchQuery',
    'linkedInScrapedLeads',
    'linkedInSearchQuery'
  ], async (data) => {
    const defaultLiveUrl = 'https://makeyourleads.elevate05.com';
    if (data.serverUrl && !data.serverUrl.includes('localhost:3000') && !data.serverUrl.includes('makeyourleads-ten.vercel.app')) {
      serverUrlInput.value = data.serverUrl;
    } else {
      serverUrlInput.value = defaultLiveUrl;
      chrome.storage.local.set({ serverUrl: defaultLiveUrl });
    }
    if (data.leadCount) leadCountInput.value = data.leadCount;
    if (data.userEmail) {
      currentUserEmail = data.userEmail;
      userEmailInput.value = currentUserEmail;
      await refreshAccountCredits(currentUserEmail, serverUrlInput.value);
    } else {
      unlinkedWarning.style.display = 'flex';
      accountInputBox.style.display = 'block';
      userEmailDisplay.innerText = 'Not Linked';
    }

    // Isolate sessions: Only show recent session for the current active platform!
    if (currentPlatform === 'GOOGLE_MAPS') {
      if (Array.isArray(data.mapsScrapedLeads) && data.mapsScrapedLeads.length > 0) {
        latestLeads = data.mapsScrapedLeads;
        latestQuery = data.mapsSearchQuery || '';
        resultsBox.style.display = 'block';
        resultsCount.innerText = `📍 ${latestLeads.length} Google Maps Leads Ready to Export`;
      }
    } else if (currentPlatform === 'LINKEDIN') {
      if (Array.isArray(data.linkedInScrapedLeads) && data.linkedInScrapedLeads.length > 0) {
        latestLeads = data.linkedInScrapedLeads;
        latestQuery = data.linkedInSearchQuery || '';
        resultsBox.style.display = 'block';
        resultsCount.innerText = `💼 ${latestLeads.length} LinkedIn Leads Ready to Export`;
      }
    }
  });

  // Account switch handlers
  changeAccountBtn.addEventListener('click', () => {
    accountInputBox.style.display = accountInputBox.style.display === 'none' ? 'block' : 'none';
    if (accountInputBox.style.display === 'block') userEmailInput.focus();
  });

  saveAccountBtn.addEventListener('click', async () => {
    const val = userEmailInput.value.trim();
    if (!val || !val.includes('@')) {
      showModal('Invalid Email', 'Please enter a valid email address.', '⚠️');
      return;
    }
    saveAccountBtn.innerText = 'Checking...';
    saveAccountBtn.disabled = true;

    const ok = await refreshAccountCredits(val, serverUrlInput.value);
    saveAccountBtn.innerText = 'Link & Verify';
    saveAccountBtn.disabled = false;

    if (ok) {
      accountInputBox.style.display = 'none';
      showModal('Account Linked', `Successfully linked to ${val}! Your available credits are synced.`, '⚡');
    }
  });

  serverUrlInput.addEventListener('change', () => {
    chrome.storage.local.set({ serverUrl: serverUrlInput.value.trim() });
    if (currentUserEmail) refreshAccountCredits(currentUserEmail, serverUrlInput.value);
  });

  leadCountInput.addEventListener('input', () => {
    leadCountInput.value = leadCountInput.value.replace(/\D/g, '');
  });

  leadCountInput.addEventListener('change', () => {
    chrome.storage.local.set({ leadCount: leadCountInput.value });
  });

  // Listen for progress and complete messages from content scripts
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === 'SCRAPE_PROGRESS') {
      progressBox.style.display = 'block';
      progressText.innerText = `Scraped: ${msg.count} / ${msg.target}`;
      if (msg.status) progressStatus.innerText = msg.status;
    } else if (msg.action === 'SCRAPE_ERROR') {
      showModal('Scraper Notice', msg.error, 'ℹ️');
      stopBtn.style.display = 'none';
      startBtn.style.display = 'flex';
      progressBox.style.display = 'none';
    } else if (msg.action === 'SCRAPE_COMPLETE') {
      latestLeads = msg.leads || [];
      latestQuery = msg.searchQuery || '';
      stopBtn.style.display = 'none';
      startBtn.style.display = 'flex';
      progressBox.style.display = 'none';

      resultsBox.style.display = 'block';
      if (msg.stoppedByUser) {
        resultsCount.innerText = `🛑 Stopped! Collected ${latestLeads.length} Leads`;
      } else {
        resultsCount.innerText = `🎉 Successfully Scraped ${latestLeads.length} Leads!`;
      }
    }
  });

  // Start Scraping
  startBtn.addEventListener('click', async () => {
    // MANDATORY: Check linked account email first!
    if (!currentUserEmail) {
      showModal('Account Required', 'Please enter and verify your MakeYourLeads account email to confirm your credit balance.', '⚠️');
      accountInputBox.style.display = 'block';
      unlinkedWarning.style.display = 'flex';
      userEmailInput.focus();
      return;
    }

    const targetCount = parseInt(leadCountInput.value, 10) || 50;
    resultsBox.style.display = 'none';
    progressBox.style.display = 'block';
    progressText.innerText = `Initializing (Target: ${targetCount})...`;
    progressStatus.innerText = 'Checking existing saved leads...';

    startBtn.style.display = 'none';
    stopBtn.style.display = 'flex';

    // Fetch existing leads from the user's DB so we can skip them in real time
    let existingFilter = { phones: [], names: [], linkedins: [] };
    try {
      const cleanServer = (serverUrlInput.value || 'https://makeyourleads-ten.vercel.app').replace(/\/+$/, '');
      const existRes = await fetch(`${cleanServer}/api/extension/existing-leads?email=${encodeURIComponent(currentUserEmail)}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      if (existRes.ok) {
        const existData = await existRes.json();
        if (existData.success) {
          existingFilter = {
            phones: existData.existingPhones || [],
            names: existData.existingNames || [],
            linkedins: existData.existingLinkedins || []
          };
          console.log(`[MakeYourLeads] Loaded ${existingFilter.phones.length} existing phones to skip.`);
        }
      }
    } catch (filterErr) {
      console.warn('[MakeYourLeads] Could not fetch existing leads filter:', filterErr);
    }

    const scriptFile = currentPlatform === 'GOOGLE_MAPS' ? 'maps_scraper.js' : 'linkedin_scraper.js';
    const actionName = currentPlatform === 'GOOGLE_MAPS' ? 'START_MAPS_SCRAPING' : 'START_LINKEDIN_SCRAPING';

    try {
      await chrome.scripting.executeScript({
        target: { tabId: activeTabId },
        files: [scriptFile]
      });
    } catch (injErr) {
      console.log('Script injection note:', injErr);
    }

    chrome.tabs.sendMessage(activeTabId, {
      action: actionName,
      targetCount,
      existingFilter,
    }, (response) => {
      if (chrome.runtime.lastError) {
        progressStatus.innerText = `Ready. Please make sure the search results are visible on page.`;
      } else if (response && response.status) {
        progressStatus.innerText = `Status: ${response.status}...`;
      }
    });
  });

  // Stop Scraping
  stopBtn.addEventListener('click', () => {
    chrome.tabs.sendMessage(activeTabId, { action: 'STOP_SCRAPING' });
    stopBtn.style.display = 'none';
    startBtn.style.display = 'flex';
  });

  // Helper: Trigger CSV file download in browser
  function downloadGeneratedCSV(leadsToExport, query) {
    let headers = [];
    let rows = [];

    if (currentPlatform === 'GOOGLE_MAPS') {
      headers = [
        'Business Name',
        'Phone / WhatsApp',
        'Address',
        'Website',
        'Google Rating',
        'Search Query',
      ];

      rows = leadsToExport.map((l) => {
        const phoneVal = l.phoneNumber || l.formattedPhone || '';
        const safePhone = phoneVal ? `="${phoneVal.replace(/"/g, '""')}"` : '""';

        return [
          `"${(l.businessName || '').replace(/"/g, '""')}"`,
          safePhone,
          `"${(l.address || '').replace(/"/g, '""')}"`,
          `"${(l.websiteUrl || '').replace(/"/g, '""')}"`,
          `"${l.googleRating || ''}"`,
          `"${(query || '').replace(/"/g, '""')}"`,
        ].join(',');
      });
    } else {
      headers = [
        'Full Name',
        'Phone / WhatsApp',
        'Email',
        'LinkedIn Profile URL',
        'Search Query',
      ];

      rows = leadsToExport.map((l) => {
        const phoneVal = l.phoneNumber || l.formattedPhone || '';
        const safePhone = phoneVal ? `="${phoneVal.replace(/"/g, '""')}"` : '""';

        return [
          `"${(l.fullName || l.businessName || '').replace(/"/g, '""')}"`,
          safePhone,
          `"${(l.email || '').replace(/"/g, '""')}"`,
          `"${(l.linkedinUrl || '').replace(/"/g, '""')}"`,
          `"${(query || '').replace(/"/g, '""')}"`,
        ].join(',');
      });
    }

    const csvContent = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `makeyourleads_${(currentPlatform || 'leads').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function clearCurrentSessionLeads() {
    latestLeads = [];
    resultsBox.style.display = 'none';
    if (currentPlatform === 'GOOGLE_MAPS') {
      chrome.storage.local.remove(['mapsScrapedLeads', 'mapsSearchQuery']);
    } else if (currentPlatform === 'LINKEDIN') {
      chrome.storage.local.remove(['linkedInScrapedLeads', 'linkedInSearchQuery']);
    }
  }

  // OPTION 1: Save to Dashboard & Download CSV (Deducts credits, stores in CRM)
  syncAndDownloadBtn.addEventListener('click', async () => {
    if (latestLeads.length === 0) {
      showModal('No Leads', 'There are no scraped leads available to sync.', 'ℹ️');
      return;
    }

    const serverUrl = serverUrlInput.value.replace(/\/+$/, '');
    syncAndDownloadBtn.innerText = '⏳ Syncing & Deducting Credits...';
    syncAndDownloadBtn.disabled = true;

    try {
      const res = await fetch(`${serverUrl}/api/extension/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: currentPlatform,
          searchQuery: latestQuery,
          leads: latestLeads,
          userEmail: currentUserEmail,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showModal('Sync Successful', `${data.message}\nRemaining Balance: ${data.creditsRemaining} Credits.`, '✅');
        downloadGeneratedCSV(latestLeads, latestQuery);
        clearCurrentSessionLeads();
        await refreshAccountCredits(currentUserEmail, serverUrl);
      } else {
        showModal('Notice', data.error || 'Sync could not be completed.', '⚠️');
      }
    } catch (err) {
      showModal('Export Triggered', `Server notice: ${err.message}. Exporting CSV directly.`, '📥');
      downloadGeneratedCSV(latestLeads, latestQuery);
    } finally {
      syncAndDownloadBtn.innerHTML = '<span>☁️</span><span>Save to Dashboard & Download CSV</span>';
      syncAndDownloadBtn.disabled = false;
    }
  });

  // OPTION 2: Download Direct CSV (Consumes credits, no CRM storage)
  directDownloadBtn.addEventListener('click', async () => {
    if (latestLeads.length === 0) {
      showModal('No Leads', 'There are no scraped leads available to download.', 'ℹ️');
      return;
    }

    const serverUrl = serverUrlInput.value.replace(/\/+$/, '');
    directDownloadBtn.innerText = '⏳ Deducting Credits & Exporting...';
    directDownloadBtn.disabled = true;

    try {
      const res = await fetch(`${serverUrl}/api/extension/deduct-credits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: currentUserEmail,
          count: latestLeads.length,
          searchQuery: latestQuery,
          source: currentPlatform,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showModal('Direct Export', `${data.message}\nRemaining Balance: ${data.creditsRemaining} Credits.`, '✅');
        downloadGeneratedCSV(latestLeads, latestQuery);
        clearCurrentSessionLeads();
        await refreshAccountCredits(currentUserEmail, serverUrl);
      } else {
        showModal('Notice', data.error || 'Could not verify credits.', '⚠️');
      }
    } catch (err) {
      showModal('Export Triggered', `Server notice: ${err.message}. Exporting CSV directly.`, '📥');
      downloadGeneratedCSV(latestLeads, latestQuery);
    } finally {
      directDownloadBtn.innerHTML = '<span>📥</span><span>Download Direct CSV (Credit Only)</span>';
      directDownloadBtn.disabled = false;
    }
  });
});
