/**
 * ScanlationTron - Extension Popup Script
 * Handles UI interactions and communication with background service worker
 */

// DOM elements
const initialView = document.getElementById('initial-view');
const statusView = document.getElementById('status-view');
const settingsView = document.getElementById('settings-view');
const urlDisplay = document.getElementById('urlDisplay');
const serverUrlInput = document.getElementById('serverUrl');
const submitBtn = document.getElementById('submitBtn');
const settingsBtn = document.getElementById('settingsBtn');
const statusText = document.getElementById('statusText');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const errorSection = document.getElementById('errorSection');
const errorText = document.getElementById('errorText');
const successSection = document.getElementById('successSection');
const successText = document.getElementById('successText');
const viewerBtn = document.getElementById('viewerBtn');
const resetBtn = document.getElementById('resetBtn');
const settingsServerUrlInput = document.getElementById('settingsServerUrl');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const resetSettingsBtn = document.getElementById('resetSettingsBtn');
const settingsSavedMsg = document.getElementById('settingsSaved');
const disclaimerLink = document.getElementById('disclaimerLink');
const footerSettingsLink = document.getElementById('footerSettingsLink');

let currentJobId = null;
let currentViewerUrl = null;
let pollingInterval = null;

/**
 * Initialize popup on load
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Load current tab URL
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  urlDisplay.textContent = tab.url || 'Unknown URL';

  // Load server URL from storage
  chrome.storage.sync.get('serverUrl', (result) => {
    const serverUrl = result.serverUrl || 'http://localhost:3000';
    serverUrlInput.value = serverUrl;
    settingsServerUrlInput.value = serverUrl;
  });

  // Set up event listeners
  submitBtn.addEventListener('click', handleSubmit);
  settingsBtn.addEventListener('click', showSettings);
  resetBtn.addEventListener('click', resetToInitial);
  viewerBtn.addEventListener('click', openViewer);
  saveSettingsBtn.addEventListener('click', saveSettings);
  resetSettingsBtn.addEventListener('click', hideSettings);
  disclaimerLink.addEventListener('click', openDisclaimer);
  footerSettingsLink.addEventListener('click', showSettings);
});

/**
 * Handle job submission
 */
async function handleSubmit() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const serverUrl = serverUrlInput.value.trim() || 'http://localhost:3000';

  if (!tab.url) {
    showError('Could not get page URL. Please try again.');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Submitting...';

  try {
    const response = await fetch(`${serverUrl}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url: tab.url }),
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.error || 'Failed to submit job');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit for Translation';
      return;
    }

    if (!data.jobId) {
      showError('No job ID returned from server');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit for Translation';
      return;
    }

    // Job submitted successfully
    currentJobId = data.jobId;
    currentViewerUrl = `${serverUrl}/jobs/${data.jobId}`;

    // Switch to status view
    initialView.style.display = 'none';
    statusView.style.display = 'block';

    // Start polling for job status
    startPolling(serverUrl, data.jobId);

    // Show success message
    showSuccess(`Job submitted! ID: ${data.jobId}`);
  } catch (error) {
    showError(`Network error: ${error.message}`);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit for Translation';
  }
}

/**
 * Start polling job status
 */
function startPolling(serverUrl, jobId) {
  // Poll immediately
  pollJobStatus(serverUrl, jobId);

  // Then poll every 2 seconds
  pollingInterval = setInterval(() => {
    pollJobStatus(serverUrl, jobId);
  }, 2000);
}

/**
 * Poll job status from server
 */
async function pollJobStatus(serverUrl, jobId) {
  try {
    const response = await fetch(`${serverUrl}/api/jobs/${jobId}`);
    if (!response.ok) {
      clearInterval(pollingInterval);
      showError(`Job not found (404). It may have been cleaned up.`);
      return;
    }

    const job = await response.json();

    // Update UI
    updateStatusDisplay(job);

    // If job is done or error, stop polling
    if (job.status === 'done' || job.status === 'error') {
      clearInterval(pollingInterval);

      if (job.status === 'done') {
        showSuccess(`✓ Job complete! Click "Open Viewer" to see results.`);
        viewerBtn.style.display = 'block';
      } else {
        showError(job.error || 'Job failed. Please try again.');
      }

      resetBtn.style.display = 'block';
      resetBtn.textContent = 'Submit Another';
    }
  } catch (error) {
    clearInterval(pollingInterval);
    showError(`Polling error: ${error.message}`);
    resetBtn.style.display = 'block';
  }
}

/**
 * Update status display
 */
function updateStatusDisplay(job) {
  const statusMessages = {
    queued: '⏳ Queued (waiting for processing)',
    processing: '🔄 Processing',
    done: '✅ Done',
    error: '❌ Error',
  };

  const message = statusMessages[job.status] || job.message || job.status;
  statusText.textContent = message;

  // Update progress bar
  const progress = job.progress || 0;
  progressFill.style.width = `${Math.min(progress, 100)}%`;
  progressPercent.textContent = Math.round(progress);
}

/**
 * Show success message
 */
function showSuccess(message) {
  errorSection.classList.remove('active');
  successSection.classList.add('active');
  successText.textContent = message;
}

/**
 * Show error message
 */
function showError(message) {
  successSection.classList.remove('active');
  errorSection.classList.add('active');
  errorText.textContent = message;
}

/**
 * Open the viewer in a new tab
 */
function openViewer() {
  if (currentViewerUrl) {
    chrome.tabs.create({ url: currentViewerUrl });
  }
}

/**
 * Reset to initial view
 */
function resetToInitial() {
  clearInterval(pollingInterval);
  currentJobId = null;
  currentViewerUrl = null;
  statusView.style.display = 'none';
  initialView.style.display = 'block';
  errorSection.classList.remove('active');
  successSection.classList.remove('active');
  viewerBtn.style.display = 'none';
  resetBtn.style.display = 'none';
  submitBtn.disabled = false;
  submitBtn.textContent = 'Submit for Translation';
}

/**
 * Show settings view
 */
function showSettings() {
  initialView.style.display = 'none';
  statusView.style.display = 'none';
  settingsView.style.display = 'block';
  settingsSavedMsg.style.display = 'none';
}

/**
 * Hide settings view
 */
function hideSettings() {
  settingsView.style.display = 'none';
  initialView.style.display = 'block';
}

/**
 * Save settings
 */
function saveSettings() {
  const serverUrl = settingsServerUrlInput.value.trim();

  if (!serverUrl) {
    alert('Please enter a valid server URL');
    return;
  }

  chrome.storage.sync.set({ serverUrl }, () => {
    settingsSavedMsg.style.display = 'block';
    setTimeout(() => {
      settingsSavedMsg.style.display = 'none';
      hideSettings();
      // Update main input
      serverUrlInput.value = serverUrl;
    }, 1500);
  });
}

/**
 * Open disclaimer
 */
function openDisclaimer() {
  const disclaimerUrl = serverUrlInput.value.trim() || 'http://localhost:3000';
  chrome.tabs.create({ url: `${disclaimerUrl}/#disclaimer` });
}
