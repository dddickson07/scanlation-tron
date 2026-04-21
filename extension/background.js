/**
 * ScanlationTron - Extension Background Service Worker
 * Handles background tasks and messaging
 */

// Listen for extension icon click (fallback if popup doesn't handle it)
chrome.action.onClicked.addListener((tab) => {
  console.log('Extension icon clicked on:', tab.url);
});

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'submitJob') {
    handleJobSubmission(request.url, request.serverUrl).then(sendResponse).catch((error) => {
      sendResponse({ error: error.message });
    });
    return true; // Keep the message channel open for async response
  }

  if (request.action === 'pollStatus') {
    pollJobStatus(request.jobId, request.serverUrl).then(sendResponse).catch((error) => {
      sendResponse({ error: error.message });
    });
    return true;
  }
});

/**
 * Handle job submission
 */
async function handleJobSubmission(url, serverUrl) {
  if (!url) {
    throw new Error('No URL provided');
  }

  if (!serverUrl) {
    serverUrl = 'http://localhost:3000';
  }

  try {
    const response = await fetch(`${serverUrl}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Server returned ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      jobId: data.jobId,
      message: data.message,
      warning: data.warning,
    };
  } catch (error) {
    throw new Error(`Job submission failed: ${error.message}`);
  }
}

/**
 * Poll job status
 */
async function pollJobStatus(jobId, serverUrl) {
  if (!jobId || !serverUrl) {
    throw new Error('Job ID or server URL missing');
  }

  try {
    const response = await fetch(`${serverUrl}/api/jobs/${jobId}`);

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      job: data,
    };
  } catch (error) {
    throw new Error(`Status poll failed: ${error.message}`);
  }
}

// Optional: Set up periodic cleanup of old data
// This can be extended to track job completion times and clean up old jobs
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default storage values
    chrome.storage.sync.set({
      serverUrl: 'http://localhost:3000',
    });
  }
});
