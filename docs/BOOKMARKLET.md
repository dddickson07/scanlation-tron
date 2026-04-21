# ScanlationTron Bookmarklet

## Overview

The ScanlationTron Bookmarklet allows you to submit any webpage directly to the ScanlationTron service with a single click. No installation required — just drag a link to your bookmarks bar.

## Installation

### Step 1: Copy the Bookmarklet Code

```javascript
javascript:(function(){const url=window.location.href;const serverUrl='http://localhost:3000';fetch(serverUrl+'/api/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:url})}).then(r=>r.json()).then(data=>{if(data.jobId){const viewerUrl=serverUrl+'/jobs/'+data.jobId;const msg='Job submitted!\n\nJob ID: '+data.jobId+'\n\nOpen in viewer: '+viewerUrl;alert(msg);if(confirm('Open viewer now?')){window.open(viewerUrl,'_blank')}}else{alert('Error: '+(data.error||'Unknown error'))}}).catch(e=>{alert('Failed to submit job:\n'+e.message)})})();
```

### Step 2: Create the Bookmark

1. **Right-click on your bookmarks bar** and select "Add Page"
2. **Title:** `ScanlationTron`
3. **URL:** Paste the entire JavaScript code from Step 1
4. **Save**

### Alternative: Drag-to-Bookmark Installation

1. **Highlight and copy** the entire bookmarklet code above
2. **Create a new tab** and paste this URL into the address bar:
   ```
   data:text/html,<a href="[PASTE CODE HERE]">ScanlationTron</a>
   ```
3. **Right-click the link** and select "Bookmark Link"
4. **Title:** `ScanlationTron`

## Usage

1. **Navigate to any webpage** you want to process
2. **Click the "ScanlationTron" bookmark**
3. A popup will appear with:
   - Job ID
   - Link to the viewer
4. **Click "OK"** to close, or **"Open viewer now?"** to view progress

## Configuration

By default, the bookmarklet connects to `http://localhost:3000`. To change the server URL:

1. **Edit the bookmark** (right-click → Edit)
2. **Find this line in the URL:**
   ```javascript
   const serverUrl='http://localhost:3000';
   ```
3. **Replace with your server URL:**
   ```javascript
   const serverUrl='http://your-server.com:3000';
   ```
4. **Save**

## Limitations

- **Same-origin policy:** The bookmarklet makes a POST request to the ScanlationTron server. If the server is on a different domain, your browser may block it (CORS).
- **URL size:** If the page URL is > 2048 characters, it will be rejected by the server.
- **No status polling:** The bookmarklet shows the initial response only. Use the viewer link for live progress.

## Troubleshooting

### "Failed to submit job: Failed to fetch"

**Cause:** Server unreachable or CORS blocked.

**Solutions:**
1. Verify the server is running: `npm run dev` from the ScanlationTron directory
2. Check that the bookmarklet's `serverUrl` is correct
3. If the server is on a different machine/port, ensure your network allows access

### "Error: Host blocked by robots.txt"

**Cause:** The website's `robots.txt` forbids scraping.

**Solution:** Respect the website's terms. The tool intentionally blocks these requests.

### "Error: Invalid URL"

**Cause:** The current page's URL is invalid or missing.

**Solution:** Ensure you're on a properly loaded webpage.

## Legal & Safety

The bookmarklet follows the same legal requirements as the main application. You are responsible for ensuring your use complies with:
- Local copyright laws
- Website terms of service
- Fair use doctrine in your jurisdiction

See the full disclaimer in the [README](../README.md#legal-disclaimer).

## Advanced: Minified Bookmarklet

If you prefer a more compact version (harder to read but equivalent):

```javascript
javascript:(()=>{const u=window.location.href,s='http://localhost:3000';fetch(s+'/api/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:u})}).then(r=>r.json()).then(d=>{if(d.jobId){const v=s+'/jobs/'+d.jobId,m='Job submitted!\n\nJob ID: '+d.jobId+'\n\nOpen: '+v;alert(m);confirm('Open viewer now?')&&window.open(v,'_blank')}else alert('Error: '+(d.error||'Unknown'))}).catch(e=>alert('Failed:\n'+e.message))})();
```

---

**Version:** 1.0  
**Last Updated:** 2026-04-16
