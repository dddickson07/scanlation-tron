# ScanlationTron Phase 3: Browser Extension & Bookmarklet Guide

**Status:** ✅ COMPLETE

## Overview

Phase 3 adds two browser-based interfaces for rapid job submission:

1. **Bookmarklet** — Single JavaScript one-liner for any browser (drag-and-drop to bookmarks bar)
2. **Chrome Extension** — Full-featured popup with real-time status polling (Manifest V3)

Both preserve the legal disclaimer and error handling from Phases 1-2.

---

## What Was Built

### 1. Bookmarklet (`docs/BOOKMARKLET.md`)

**File:** `/docs/BOOKMARKLET.md`

**Features:**
- One-liner JavaScript (readable + minified versions provided)
- POSTs current page URL to `http://localhost:3000/api/jobs`
- Shows job ID and viewer link in an alert popup
- Optional confirmation to open viewer immediately
- Configurable server URL (manual edit in bookmark)

**Installation:**
1. Copy bookmarklet code
2. Drag to bookmarks bar, or create bookmark with URL field containing the JavaScript
3. Click the bookmark from any webpage to submit

**Error Handling:**
- Network errors → user-friendly message
- Invalid responses → error alert
- Unreachable server → "Failed to fetch" message

### 2. Chrome Extension (`extension/`)

**Directory:** `/extension/`

**Files:**
```
extension/
├── manifest.json       # Manifest V3 configuration
├── popup.html          # Extension popup UI (400px wide)
├── popup.js            # Popup logic + status polling
├── background.js       # Service worker (messaging only)
└── icons/
    ├── icon-16.png     # Placeholder (generate with provided script)
    ├── icon-48.png
    ├── icon-128.png
    └── generate-icons.sh
```

**Features:**

**Popup UI:**
- Displays current tab URL
- Server URL input (configurable, stored in `chrome.storage.sync`)
- "Submit for Translation" button
- Status view (hidden until submission):
  - Status label (Queued/Processing/Done/Error)
  - Progress bar (0-100%)
  - Real-time polling every 2 seconds
  - "Open Viewer" button on success
  - Error message on failure
- Settings panel (gear icon)
- Legal disclaimer link

**Status Polling:**
- Starts immediately after job submission
- Polls `/api/jobs/{jobId}` every 2 seconds
- Updates progress bar and status text
- Stops on completion (`done` or `error` status)
- Shows "Open Viewer" button on success
- Shows error message + retry button on failure

**Configuration:**
- Server URL stored in `chrome.storage.sync` (persists across sessions)
- Default: `http://localhost:3000`
- User can change via Settings gear button in popup
- Supports `localhost`, `127.0.0.1`, or custom IP/hostname

**Error Handling:**
- Network unreachable → "Network error: [message]"
- Server returns error → Shows server's error message
- Job not found (404) → "Job not found (404). It may have been cleaned up."
- Invalid response → "No job ID returned from server"
- Polling timeout → Allows user to retry

**Legal Compliance:**
- Popup includes ⚠ "Legal Reminder" banner
- Links to full disclaimer (opens server's home page)
- Matches main app's disclaimer language

### 3. Documentation

**Bookmarklet:** `/docs/BOOKMARKLET.md`
- Installation instructions (drag-and-drop + code)
- Usage examples
- Troubleshooting (CORS, server unreachable, robots.txt)
- Server URL configuration
- Limitations (same-origin policy, URL length)

**Extension:** `/docs/EXTENSION.md`
- Installation instructions (enable dev mode, load unpacked)
- Usage guide (submit, check status, open viewer)
- Configuration (server URL in settings)
- Troubleshooting (connection issues, firewall, slow performance)
- Development (modifying code, debugging, adding permissions)

**Main README:** Updated with Phase 3 section + feature list

**ASSUMPTIONS.md:** Updated with Phase 3 design decisions

---

## How to Use

### Bookmarklet

1. Open `docs/BOOKMARKLET.md`
2. Copy the bookmarklet code
3. Create a bookmark on your bookmarks bar with that code in the URL field
4. Navigate to any webpage and click the bookmark
5. A popup shows the job ID and viewer link

### Extension

1. Start the server: `npm run dev` (from the main directory)
2. Go to `chrome://extensions`
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select the `extension/` directory
6. The extension should appear in your toolbar (pin it if desired)
7. Navigate to any webpage and click the extension icon
8. The popup appears with the current URL and a submit button
9. Click submit, then watch the progress bar update
10. When done, click "Open Viewer" or use the link to see results

### Configuration

**Extension Server URL:**
1. Click extension icon → ⚙ Settings
2. Enter your server URL (e.g., `http://192.168.1.100:3000`)
3. Click "Save Settings"

**Bookmarklet Server URL:**
1. Right-click bookmark → Edit
2. Find: `const serverUrl='http://localhost:3000';`
3. Change to your server URL
4. Save

---

## Testing Checklist

### Bookmarklet

- [ ] Bookmark created and visible on bookmarks bar
- [ ] Click bookmark on a webpage submits job
- [ ] Job ID appears in popup alert
- [ ] Viewer link is clickable
- [ ] Clicking "Open viewer now?" opens viewer tab
- [ ] Server unreachable → error message shown
- [ ] Invalid URL (> 2048 chars) → rejected by server

### Extension

- [ ] Extension loads in `chrome://extensions`
- [ ] Icon appears in toolbar
- [ ] Click icon → popup opens
- [ ] Popup shows current tab URL
- [ ] Popup shows server URL input (default: localhost:3000)
- [ ] Submit button is clickable
- [ ] After submit:
  - [ ] Status view appears (initial view hidden)
  - [ ] Progress bar visible
  - [ ] Status text updates
  - [ ] Polling continues every 2 seconds
- [ ] On completion:
  - [ ] Progress reaches 100%
  - [ ] Status shows "✅ Done"
  - [ ] "Open Viewer" button appears
  - [ ] Clicking button opens viewer in new tab
- [ ] On error:
  - [ ] Error message displayed
  - [ ] "Submit Another" button appears
  - [ ] Can submit a new job
- [ ] Settings:
  - [ ] Click ⚙ gear icon → Settings view appears
  - [ ] Can change server URL
  - [ ] "Save Settings" persists URL
  - [ ] "Cancel" goes back to initial view
- [ ] Reload extension → Settings persist
- [ ] Reload browser → Settings persist (via chrome.storage.sync)
- [ ] Legal disclaimer:
  - [ ] Banner visible in popup ("⚠ Legal Reminder")
  - [ ] Disclaimer link clickable
  - [ ] Opens disclaimer on server

### Integration with Phases 1-2

- [ ] Bookmarklet uses same API (`POST /api/jobs`)
- [ ] Extension uses same API (`GET /api/jobs/{jobId}`)
- [ ] Job status displays work correctly
- [ ] Viewer link opens Phase 2 viewer page correctly
- [ ] Error messages match server responses
- [ ] Legal disclaimer consistent across all interfaces

---

## Architecture Notes

### Why Manifest V3?

- **Future-proof:** Chrome is sunsetting Manifest V2
- **Security:** Stricter permissions model
- **Service Workers:** Replace background pages (non-persistent)

### Why No Content Scripts?

- Bookmarklet only needs `activeTab` permission (read current URL)
- Popup doesn't inject into pages; just reads tab data
- All communication is popup ↔ server via fetch

### Why `chrome.storage.sync`?

- Persists across sessions (local storage would be lost on browser restart)
- Syncs across devices if user is signed into Chrome
- Private (not transmitted to network; stored client-side)

### Error Handling Philosophy

- **User-facing:** Show what went wrong + how to fix it (server URL, firewall, etc.)
- **Graceful degradation:** Can still submit jobs even if polling fails temporarily
- **No stack traces:** Server errors are caught and sanitized

---

## Files Summary

| File | Purpose |
|------|---------|
| `docs/BOOKMARKLET.md` | Bookmarklet code + installation guide |
| `docs/EXTENSION.md` | Extension installation + troubleshooting |
| `extension/manifest.json` | Extension metadata (Manifest V3) |
| `extension/popup.html` | Popup UI (400px, responsive) |
| `extension/popup.js` | Popup logic (submission + polling) |
| `extension/background.js` | Service worker (minimal; for future use) |
| `extension/icons/` | Icon files + generation script |
| `README.md` | Updated with Phase 3 section |
| `ASSUMPTIONS.md` | Updated with Phase 3 design decisions |
| `PHASE3-GUIDE.md` | This file |

---

## Next Steps (Phase 4+)

Possible future enhancements:

1. **Safari Extension** — Use Web Extensions API for Safari
2. **Firefox Extension** — Compatible with Manifest V3 (mostly)
3. **Persistent Polling** — Background worker polls in real-time (requires service worker updates)
4. **Batch Submission** — Submit multiple URLs at once
5. **Custom Notifications** — OS-level notifications on job completion
6. **Export Options** — Download results as PDF/ZIP directly from extension
7. **History** — Show recent jobs in extension popup

---

## Quick Start

### For Bookmarklet Users

```bash
1. Open docs/BOOKMARKLET.md
2. Copy bookmarklet code
3. Create bookmark on bookmarks bar
4. Click from any webpage
```

### For Extension Users

```bash
npm run dev                          # Start server
# Then in Chrome:
# 1. Go to chrome://extensions
# 2. Enable Developer Mode
# 3. Load unpacked → select extension/ directory
# 4. Click extension icon and submit jobs
```

---

**Document Version:** 1.0  
**Phase:** 3 (Complete)  
**Last Updated:** 2026-04-16
