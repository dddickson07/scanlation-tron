# ScanlationTron Chrome Extension

## Overview

The ScanlationTron Chrome Extension provides a polished, integrated way to submit webpages for OCR and translation directly from your browser.

**Features:**
- One-click job submission from any webpage
- Real-time status polling with progress display
- Open viewer directly from popup
- Configurable server URL
- Human-readable error messages

## Installation

### Prerequisites

- Google Chrome (or Chromium-based browser like Edge, Brave)
- ScanlationTron server running locally (default: `http://localhost:3000`)

### Step 1: Enable Developer Mode

1. Open Chrome and go to **chrome://extensions**
2. Toggle **Developer mode** in the top-right corner
3. You should now see **Load unpacked** button

### Step 2: Load the Extension

1. Click **Load unpacked**
2. Navigate to the extension directory: `<ScanlationTron>/extension/`
3. Click **Select Folder**
4. The extension should now appear in your extensions list

### Step 3: Pin the Extension (Optional)

1. Click the **Extensions** icon (puzzle piece) in your toolbar
2. Find "ScanlationTron" in the list
3. Click the pin icon to keep it visible in your toolbar

## Usage

### Submit a Page

1. **Navigate to any webpage** you want to process
2. **Click the ScanlationTron icon** in your toolbar
3. The popup will show:
   - Current page URL
   - Server URL (configurable)
   - "Submit for Translation" button
4. **Click the button** to submit
5. A **status indicator** will appear with:
   - Job status (queued, processing, done, error)
   - Progress bar
   - Error messages (if any)
6. **Click "Open Viewer"** to see results (or use the link in the status display)

### Configure Server URL

By default, the extension connects to `http://localhost:3000`. To change this:

1. **Click the ScanlationTron icon**
2. **Click the ⚙ Settings button** (gear icon)
3. **Enter your server URL** (e.g., `http://192.168.1.100:3000`)
4. **Click "Save Settings"**

The URL is stored in your Chrome sync storage and persists across devices (if you're signed into Chrome).

## Error Handling

The extension displays user-friendly error messages:

### Common Errors

**"Could not get page URL"**
- Cause: Page didn't load properly or tab is inactive
- Solution: Refresh the page and try again

**"Failed to submit job" or "Network error"**
- Cause: Server unreachable or CORS issue
- Solutions:
  1. Verify the server is running: `npm run dev` in the ScanlationTron directory
  2. Check that the server URL in settings is correct
  3. If the server is on a different machine, ensure your network allows access on port 3000

**"No job ID returned from server"**
- Cause: Server returned an unexpected response
- Solution: Check server logs and verify the server is running properly

**"Job not found (404)"**
- Cause: Job was cleaned up or server restarted
- Solution: The job may have expired; submit a new one

**"Host blocked by robots.txt"**
- Cause: The website's `robots.txt` forbids scraping
- Solution: Respect the website's terms; they explicitly don't want automated access

**"Site requires CAPTCHA verification"**
- Cause: Website detected automated access and requires manual verification
- Solution: Try accessing the site manually first

## Troubleshooting

### Extension doesn't appear in toolbar

**Solution:**
1. Go to **chrome://extensions**
2. Find "ScanlationTron" in the list
3. If it's disabled, click the toggle to enable it
4. Click **Details** to see more information

### Can't connect to server

**Check the server:**
```bash
# From the ScanlationTron directory
npm run dev
```

You should see output like:
```
  ▲ Next.js 14.0.0
  - Local:        http://localhost:3000
```

**Check the extension settings:**
1. Click the ScanlationTron icon
2. Click **⚙ Settings**
3. Verify the server URL matches your running server
4. Try connecting to `http://127.0.0.1:3000` instead of `localhost`

### Still can't connect? Firewall or Network issues

**If the server is on a different machine:**
1. Verify the machine is on the same network
2. Note the machine's IP address (e.g., `192.168.1.50`)
3. In extension settings, use `http://192.168.1.50:3000`
4. Ensure no firewall blocks port 3000

### Extension is slow or not responding

**Solution:**
1. Click the extension icon again to refresh
2. Check that the server isn't overloaded (check server logs)
3. Try submitting a simpler job (fewer images)

## Development

### Extension Structure

```
extension/
├── manifest.json       # Extension metadata + permissions
├── popup.html          # Popup UI
├── popup.js            # Popup logic
├── background.js       # Background service worker
└── icons/
    ├── icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

### Modifying the Extension

1. Edit any file in the `extension/` directory
2. Go to **chrome://extensions**
3. Click **Reload** (refresh icon) next to ScanlationTron
4. Test your changes in the popup

### Debugging

**View console logs:**
1. Go to **chrome://extensions**
2. Find ScanlationTron and click **Details**
3. Under "Inspect views", click **background page**
4. The Chrome DevTools will open with console logs from the background worker

**View popup errors:**
1. Click the extension icon to open the popup
2. Right-click in the popup and select **Inspect**
3. View logs and errors in the DevTools

## Advanced Configuration

### Change Default Server URL

Edit `popup.js` and change:
```javascript
const serverUrl = serverUrlInput.value.trim() || 'http://localhost:3000';
```

To your preferred default:
```javascript
const serverUrl = serverUrlInput.value.trim() || 'http://my-server.com:3000';
```

### Increase Polling Interval

In `popup.js`, find:
```javascript
pollingInterval = setInterval(() => {
  pollJobStatus(serverUrl, jobId);
}, 2000);  // 2 seconds
```

Change `2000` to a higher number (in milliseconds) to poll less frequently.

### Add Additional Host Permissions

If you want to submit jobs to servers on specific hosts, edit `manifest.json`:

```json
"host_permissions": [
  "http://localhost:3000/*",
  "http://localhost:5000/*",
  "http://192.168.1.100:3000/*",
  "https://my-server.com/*"
]
```

Then reload the extension.

## Legal & Safety

The extension submits your current page URL to the ScanlationTron server. You are responsible for ensuring your use complies with:

- Local copyright laws
- Website terms of service
- Fair use doctrine in your jurisdiction

See the full disclaimer in the [README](../README.md#legal-disclaimer).

## Reporting Issues

If you encounter bugs:

1. **Check the console** (see Debugging section above)
2. **Note the exact error message**
3. **Check that the server is running** and accessible
4. **Verify your network configuration**

For persistent issues, check the server logs:
```bash
# In the ScanlationTron directory, if the server is running in a terminal
```

---

**Version:** 1.0  
**Last Updated:** 2026-04-16  
**Manifest Version:** 3
