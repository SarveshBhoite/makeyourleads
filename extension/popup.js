// popup.js - Controller for MakeYourLeads Extension UI
document.addEventListener('DOMContentLoaded', async () => {
  const platformStatus = document.getElementById('platformStatus');
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const leadCountInput = document.getElementById('leadCount');
  const serverUrlInput = document.getElementById('serverUrl');
  const userEmailDisplay = document.getElementById('userEmailDisplay');
  const changeAccountBtn = document.getElementById('changeAccountBtn');
  const accountInputBox = document.getElementById('accountInputBox');
  const userEmailInput = document.getElementById('userEmailInput');
  const saveAccountBtn = document.getElementById('saveAccountBtn');
  const unlinkedWarning = document.getElementById('unlinkedWarning');
  const creditsRow = document.getElementById('creditsRow');
  const creditsValue = document.getElementById('creditsValue');
  const progressBox = document.getElementById('progressBox');
  const progressText = document.getElementById('progressText');
  const progressStatus = document.getElementById('progressStatus');
  const resultsBox = document.getElementById('resultsBox');
  const resultsCount = document.getElementById('resultsCount');
  const syncAndDownloadBtn = document.getElementById('syncAndDownloadBtn');
  const directDownloadBtn = document.getElementById('directDownloadBtn');

  let currentPlatform = null;
  let activeTabId = null;
  let latestLeads = [];
  let latestQuery = '';
  let currentUserEmail = '';
  let userCredits = 0;

  // Verify and fetch live credit balance for connected account
  async function refreshAccountCredits(email, serverUrl) {
    if (!email) {
      userEmailDisplay.innerText = 'Not Linked (Click to link)';
      changeAccountBtn.innerText = 'Link Account';
      unlinkedWarning.style.display = 'block';
      creditsRow.style.display = 'none';
      return false;
    }

    try {
      const cleanServer = serverUrl.replace(/\/+$/, '');
      const res = await fetch(`${cleanServer}/api/extension/check-account?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (data.success && data.user) {
        currentUserEmail = data.user.email;
        userCredits = data.user.creditsBalance;
        userEmailDisplay.innerText = currentUserEmail;
        changeAccountBtn.innerText = 'Change';
        unlinkedWarning.style.display = 'none';
        creditsRow.style.display = 'flex';
        creditsValue.innerText = `${userCredits} credits`;
        chrome.storage.local.set({ userEmail: currentUserEmail });
        return true;
      } else {
        userEmailDisplay.innerText = 'Invalid Account';
        changeAccountBtn.innerText = 'Relink';
        unlinkedWarning.style.display = 'block';
        unlinkedWarning.innerText = `⚠️ Account "${email}" was not found on MakeYourLeads.`;
        creditsRow.style.display = 'none';
        return false;
      }
    } catch (e) {
      // Offline / server unreachable fallback
      userEmailDisplay.innerText = email;
      changeAccountBtn.innerText = 'Change';
      unlinkedWarning.style.display = 'none';
      creditsRow.style.display = 'none';
      return true;
    }
  }

  // Load saved config & user account
  chrome.storage.local.get(['serverUrl', 'leadCount', 'userEmail'], async (data) => {
    if (data.serverUrl) serverUrlInput.value = data.serverUrl;
    if (data.leadCount) leadCountInput.value = data.leadCount;
    if (data.userEmail) {
      currentUserEmail = data.userEmail;
      userEmailInput.value = currentUserEmail;
      await refreshAccountCredits(currentUserEmail, serverUrlInput.value);
    } else {
      unlinkedWarning.style.display = 'block';
      accountInputBox.style.display = 'block';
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
      alert('Please enter a valid email address.');
      return;
    }
    saveAccountBtn.innerText = 'Checking...';
    saveAccountBtn.disabled = true;

    const ok = await refreshAccountCredits(val, serverUrlInput.value);
    saveAccountBtn.innerText = 'Verify';
    saveAccountBtn.disabled = false;

    if (ok) {
      accountInputBox.style.display = 'none';
    }
  });

  serverUrlInput.addEventListener('change', () => {
    chrome.storage.local.set({ serverUrl: serverUrlInput.value.trim() });
    if (currentUserEmail) refreshAccountCredits(currentUserEmail, serverUrlInput.value);
  });

  leadCountInput.addEventListener('change', () => {
    chrome.storage.local.set({ leadCount: leadCountInput.value });
  });

  // Query active tab to detect Google Maps vs LinkedIn
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) {
    activeTabId = tab.id;
    const url = tab.url || '';

    if (url.includes('google.com/maps') || url.includes('google.co.in/maps')) {
      currentPlatform = 'GOOGLE_MAPS';
      platformStatus.className = 'platform-status status-maps';
      platformStatus.innerText = '📍 Google Maps Detected';
      startBtn.disabled = false;
      startBtn.innerText = '🚀 Scrape Google Maps Leads';
    } else if (url.includes('linkedin.com/search') || url.includes('linkedin.com/in/')) {
      currentPlatform = 'LINKEDIN';
      platformStatus.className = 'platform-status status-linkedin';
      platformStatus.innerText = '💼 LinkedIn Search Detected';
      startBtn.disabled = false;
      startBtn.innerText = '🚀 Scrape LinkedIn Decision Makers';
    } else {
      platformStatus.className = 'platform-status status-inactive';
      platformStatus.innerText = '⚠️ Please open Google Maps or LinkedIn Search';
      startBtn.disabled = true;
      startBtn.innerText = 'Open Maps or LinkedIn to Start';
    }
  }

  // Listen for progress and complete messages from content scripts
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === 'SCRAPE_PROGRESS') {
      progressBox.style.display = 'block';
      progressText.innerText = `Scraped: ${msg.count} / ${msg.target} leads`;
      if (msg.status) progressStatus.innerText = msg.status;
    } else if (msg.action === 'SCRAPE_ERROR') {
      alert(`Scraper Error: ${msg.error}`);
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
        resultsCount.innerText = `🛑 Stopped! Collected ${latestLeads.length} leads`;
      } else {
        resultsCount.innerText = `🎉 Successfully collected ${latestLeads.length} leads!`;
      }
    }
  });

  // Start Scraping
  startBtn.addEventListener('click', async () => {
    // MANDATORY: Check linked account email first!
    if (!currentUserEmail) {
      alert('⚠️ Mandatory Account Linking: Please enter your MakeYourLeads account email above to verify your credits before scraping.');
      accountInputBox.style.display = 'block';
      unlinkedWarning.style.display = 'block';
      userEmailInput.focus();
      return;
    }

    const targetCount = parseInt(leadCountInput.value, 10) || 50;
    resultsBox.style.display = 'none';
    progressBox.style.display = 'block';
    progressText.innerText = `Initializing scraper (Target: ${targetCount})...`;
    progressStatus.innerText = 'Communicating with page...';

    startBtn.style.display = 'none';
    stopBtn.style.display = 'flex';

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
    }, (response) => {
      if (chrome.runtime.lastError) {
        progressStatus.innerText = `Connecting: ${chrome.runtime.lastError.message}. Please refresh the tab.`;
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
    link.download = `makeyourleads_${currentPlatform.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // OPTION 1: Save to Dashboard & Download CSV (Deducts credits, stores in CRM)
  syncAndDownloadBtn.addEventListener('click', async () => {
    if (latestLeads.length === 0) {
      alert('No leads available to sync.');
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
          userEmail: currentUserEmail,
          leads: latestLeads,
        }),
      });

      const data = await res.json();
      if (data.success) {
        // Automatically download the CSV file as well!
        downloadGeneratedCSV(latestLeads, latestQuery);
        alert(`Success! ${data.message}\nCredits Remaining: ${data.creditsRemaining}\nDownloaded CSV and saved to your MakeYourLeads Dashboard.`);
        refreshAccountCredits(currentUserEmail, serverUrlInput.value);
      } else {
        alert(`Failed: ${data.error || 'Server error'}`);
      }
    } catch (err) {
      alert(`Network error connecting to ${serverUrl}: ${err.message}`);
    } finally {
      syncAndDownloadBtn.innerText = '☁️ Save to Dashboard & Download CSV';
      syncAndDownloadBtn.disabled = false;
    }
  });

  // OPTION 2: Direct Download CSV (Deducts credits from account, does NOT store in dashboard)
  directDownloadBtn.addEventListener('click', async () => {
    if (latestLeads.length === 0) return;

    const serverUrl = serverUrlInput.value.replace(/\/+$/, '');
    directDownloadBtn.innerText = '⏳ Verifying Credits...';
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
        downloadGeneratedCSV(latestLeads, latestQuery);
        alert(`Downloaded! ${data.message}\nCredits Remaining: ${data.creditsRemaining}`);
        refreshAccountCredits(currentUserEmail, serverUrlInput.value);
      } else {
        alert(`Cannot download: ${data.error}`);
      }
    } catch (err) {
      alert(`Network error connecting to ${serverUrl}: ${err.message}`);
    } finally {
      directDownloadBtn.innerText = '📥 Download Direct CSV (Consumes Credits)';
      directDownloadBtn.disabled = false;
    }
  });
});
