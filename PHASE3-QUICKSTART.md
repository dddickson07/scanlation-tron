# Phase 3 Quick Start

Get up and running with the bookmarklet and Chrome extension in minutes.

## For Bookmarklet Users (5 minutes)

### Installation

1. **Open bookmarklet code:**
   ```
   docs/BOOKMARKLET.md → Copy the JavaScript code under "Step 1"
   ```

2. **Create bookmark:**
   - Right-click bookmarks bar → "Add page"
   - Title: `ScanlationTron`
   - URL: Paste the JavaScript code
   - Save

3. **Start using:**
   - Navigate to any webpage
   - Click "ScanlationTron" bookmark
   - Job ID appears in popup
   - Click link to view progress

## For Extension Users (10 minutes)

### Setup

**Terminal (in ScanlationTron directory):**
```bash
npm run dev
```

Server starts at `http://localhost:3000`

**Chrome:**
1. Go to `chrome://extensions`
2. Toggle **Developer mode** (top right)
3. Click **Load unpacked**
4. Select `/extension` directory from ScanlationTron
5. Extension appears in toolbar (pin it if desired)

### Usage

1. Navigate to any webpage
2. Click extension icon in toolbar
3. Popup shows current URL and server setting
4. Click **Submit for Translation**
5. Watch progress bar update (polls every 2 seconds)
6. When done, click **Open Viewer**

### Configuration

Change server URL:
1. Click extension icon → ⚙ Settings
2. Enter server URL (e.g., `http://192.168.1.100:3000`)
3. Click **Save Settings**

## Common Issues

### "Failed to submit job: Failed to fetch"

**For Bookmarklet:**
- Is server running? (`npm run dev`)
- Is server URL correct in bookmark? (edit and verify)

**For Extension:**
- Is server running? (`npm run dev`)
- Check Settings: is server URL correct?
- Try `http://127.0.0.1:3000` instead of `localhost`

### Extension doesn't appear in toolbar

- Go to `chrome://extensions`
- Find "ScanlationTron" and enable it (toggle on)
- Click pin icon to keep it visible

### "Host blocked by robots.txt"

- Website forbids automated access
- Respect their terms
- Use bookmarklet/extension on a different site

## Testing Workflow

1. **Start server:** `npm run dev`
2. **Use bookmarklet or extension:** Submit a job from any webpage
3. **Watch progress:** Status updates in real-time
4. **View results:** Click link to open viewer
5. **See translated images:** Side-by-side original + translation

## Files to Know

| File | What it does |
|------|--------------|
| `docs/BOOKMARKLET.md` | Full bookmarklet guide |
| `docs/EXTENSION.md` | Full extension guide |
| `extension/manifest.json` | Extension config |
| `extension/popup.html` | Extension UI |
| `extension/popup.js` | Extension logic |
| `PHASE3-GUIDE.md` | Detailed Phase 3 info |

## Next Steps

- **Bookmarklet:** No install needed, start using immediately
- **Extension:** Follow 10-minute setup, then start submitting jobs
- **Troubleshooting:** Check docs/ files for detailed help
- **Customization:** Edit server URL in bookmarklet or extension settings

---

**Phase 3 Complete!** ✅

For detailed info, see:
- Bookmarklet: `docs/BOOKMARKLET.md`
- Extension: `docs/EXTENSION.md`
- Full guide: `PHASE3-GUIDE.md`
