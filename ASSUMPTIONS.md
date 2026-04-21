# ScanlationTron Assumptions & Design Decisions

## Scope & Legal

### User Responsibility Notice
**CRITICAL:** The system includes a prominent legal disclaimer stating that users are solely responsible for verifying that their use complies with:
- Local copyright laws
- Terms of Service of the manga/manhwa hosting platform
- Applicable DMCA or regional equivalents

The system is a **general-purpose image download and OCR tool**; users must ensure lawful use.

### Rate Limiting & TOS Compliance
- **Rate limit:** 1 request per 2 seconds per host (configurable)
- **robots.txt:** Checked before download attempt; warns user if blocked
- **User-Agent:** Honest identification; no spoofing
- **Retry behavior:** Exponential backoff; respects 429/503 responses
- **Blocked hosts:** Hardcoded blocklist for known anti-scraping platforms (updated manually)

## Technical Decisions

### Stack: Next.js + Node.js
- **Why?** Single codebase, easy to deploy, JavaScript ecosystem is solid for web scraping + OCR integration
- **Frontend:** Next.js React (TypeScript for type safety)
- **Backend:** Next.js API routes for Phase 1 (upgrade to FastAPI/separate worker in Phase 2 if needed)
- **Job Queue:** In-memory queue for Phase 1 (upgrade to Bull.js/Redis in Phase 2)
- **Database:** None for Phase 1; metadata stored as JSON files in `jobs/` directory

### Image Storage (Phase 1)
- **Location:** `/public/downloads/[job-id]/` (accessible for testing, not production)
- **Cleanup:** Manual or via cron job (future)
- **Size limits:** 500MB per job (configurable)
- **Format:** Original + thumbnails for UI preview

### Job State Machine
```
queued → processing → done (or) error
  ↓         ↓          ↓
 [wait]   [active]   [terminal]
```

- **Queued:** Waiting for worker to pick up
- **Processing:** Actively downloading/OCRing
- **Done:** Success; images stored, metadata saved
- **Error:** Failed (host blocked, CAPTCHA, etc.); no partial storage

### API Design (Polling)
- **POST /api/jobs** → Submit URL → Returns `{ jobId, status, createdAt }`
- **GET /api/jobs/{jobId}** → Poll status → Returns `{ jobId, status, progress, error }`
- **GET /api/jobs/{jobId}/images** → List downloaded images
- **DELETE /api/jobs/{jobId}** → Cancel/cleanup

### Frontend Features (Phase 1)
- **Input:** URL text field + submit button
- **Status Display:** Job state, progress bar, ETA (if known)
- **Error Handling:** Clear messages (e.g., "Host blocked by robots.txt", "CAPTCHA detected")
- **Legal Disclaimer:** Modal/banner on first visit; persistent warning
- **Job History:** List of recent jobs (optional, nice-to-have)

## Deployment Assumptions

### Development
- Node.js 18+ required
- npm/yarn for dependency management
- `npm run dev` → starts Next.js dev server on `http://localhost:3000`
- Environment file: `.env.local` (not committed; template in `.env.example`)

### Production (Future)
- Deployment to Vercel, Railway, or self-hosted (via Docker)
- Job persistence to Redis or Postgres (Phase 2+)
- Separate worker service for long-running jobs (if scaling)
- CORS & rate limiting via reverse proxy (nginx/Cloudflare)

## Language Pair & OCR

### Phase 1 Baseline
- **Language pair:** Korean → English (primary; pluggable design for others)
- **OCR provider:** Google Cloud Vision API (via `GOOGLE_VISION_API_KEY` env var)
- **Fallback:** Tesseract (local, open-source; slower but free) if API key missing
- **Translation:** (Deferred to Phase 2)

### Extensibility
- OCR interface abstraction allows swapping providers
- Language config file for easy language pair additions

## Security & Privacy

### Input Validation
- **URL format:** Must be valid HTTP(S) URL
- **Length limit:** 2048 characters max
- **Hostname allowlist/blocklist:** Maintained in config

### Output Safety
- **Sensitive data:** No job data stored in logs
- **Job IDs:** UUIDs (unguessable)
- **Public access:** `/api/jobs/{jobId}` returns nothing if job is private (future: auth)
- **Downloaded images:** Stored locally; never uploaded to third-party services without explicit user consent

## Error Handling & User Feedback

### Common Errors (with user-facing messages)
1. **Invalid URL** → "Please enter a valid URL (http/https)"
2. **Host blocked** → "This host is blocked by its robots.txt. Please check the site's terms."
3. **CAPTCHA detected** → "Site requires CAPTCHA verification. Please try manually."
4. **Network timeout** → "Download took too long. Please try again."
5. **API quota exceeded** → "OCR API quota exceeded. Please try again later."

### Logging
- All errors logged server-side (with sanitized URLs)
- User receives generic error messages (no stack traces)

## Phase 2 Implementation Details

### Image Downloading
- **Cheerio parser:** Extracts img tags, picture sources, data-src attributes
- **Rate limiting:** Half the standard delay between image downloads
- **Error recovery:** Partial downloads stored; bad images don't block pipeline
- **User agents:** Random rotation to avoid blocking
- **Filtering:** Removes tracking pixels, favicons, common beacon URLs

### OCR Providers
- **Google Vision API:** Full-featured; requires GOOGLE_VISION_API_KEY
- **Tesseract.js:** Local, offline-capable; no API key needed
- **Provider selection:** Via OCR_PROVIDER env var; defaults to tesseract
- **Fallback logic:** If configured provider unavailable, falls back gracefully
- **Output format:** Standardized TextBlock[] with bounding boxes & confidence

### Translation Providers
- **DeepL:** Professional quality; requires DEEPL_API_KEY
- **LibreTranslate:** Self-hosted option; requires LIBRETRANSLATE_URL
- **MockTranslator:** Dev/testing only; wraps text in [TRANSLATED: ...] brackets
- **Provider selection:** Via TRANSLATION_PROVIDER env var; defaults to mock
- **Fallback logic:** If configured provider fails, falls back to mock
- **Language pair:** Korean (KO) → English (EN-US) by default

### Viewer Page
- **Route:** `/jobs/[jobId]` (dynamic route)
- **Layout:** Two-panel side-by-side (responsive to single column on mobile)
- **Navigation:** Previous/Next buttons with page info display
- **Content panels:** Original image + translation overlay with text blocks
- **Polling:** Auto-polls job status while processing; displays progress bar
- **Error handling:** Shows friendly error messages if job fails

### Job Processing Pipeline
- **Flow:** download → OCR → translate → done
- **Progress tracking:** 0% queued → 5% → 15% → 20-75% (OCR) → 75-95% (translation) → 100% done
- **Stage name:** Status message includes current stage for better UX
- **Error recovery:** Individual image/block failures don't halt entire job
- **Stored artifacts:**
  - `jobs/{jobId}/images/image-XXXX.{jpg,png,gif,webp}`
  - `jobs/{jobId}/ocr/XXXX.json` (TextBlock[] data)
  - `jobs/{jobId}/translations/XXXX.json` (TextBlock[] with translations)

### Data Storage
- **Image files:** Stored in `public/downloads/{jobId}/images/`
- **OCR JSON:** Stored in `public/downloads/{jobId}/ocr/`
- **Translation JSON:** Stored in `public/downloads/{jobId}/translations/`
- **Format:** Standard JSON for easy parsing by frontend
- **Cleanup:** Manual or via cron; no TTL enforced in Phase 2

### API Endpoints (New in Phase 2)
- `GET /api/jobs/{jobId}/translations/[imageIndex].json` - Fetch translation data for an image

## Phase 3: Browser Extension & Bookmarklet

### Bookmarklet Design

**Technical Approach:**
- **One-liner JavaScript:** Minified to fit in URL bar as a bookmarklet
- **Workflow:** Click bookmark → fetch current URL → POST to server → show job ID + viewer link in alert
- **Server URL:** Hardcoded to `http://localhost:3000` by default (user can edit manually)
- **Error handling:** Try-catch block with user-friendly error messages
- **No polling:** Bookmarklet shows initial response only; user clicks link to view progress

**Limitations:**
- Single-use per click (no persistent state)
- Same-origin policy may block CORS requests to non-localhost servers
- URL length limited to 2048 characters (validated by server)

### Chrome Extension (Manifest V3)

**Technical Architecture:**
- **Manifest Version:** 3 (not legacy v2)
- **Permissions:** `activeTab`, `storage`, `host_permissions` for localhost (configurable)
- **Service Worker:** `background.js` for message handling (no content scripts needed)
- **Popup:** `popup.html/js` for UI; handles submission and polling
- **Storage:** `chrome.storage.sync` for server URL (persists across devices if user is signed in)

**Popup Workflow:**
1. Load current tab URL and stored server URL
2. Display URL and show "Submit" button
3. On submit: POST to `/api/jobs` with tab URL
4. Switch to status view (hide initial, show status)
5. Poll `/api/jobs/{jobId}` every 2 seconds
6. Update progress bar, status text
7. On done: show "Open Viewer" button
8. On error: show error message and retry button

**Storage Keys:**
- `serverUrl`: User-configured server URL (default: `http://localhost:3000`)

**Host Permissions:**
- `http://localhost:3000/*` – Default local dev server
- `http://localhost:5000/*` – Alternative local port
- `http://127.0.0.1:3000/*` – Loopback IP variant
- `http://127.0.0.1:5000/*` – Loopback IP variant

**Error Handling:**
- Network errors: "Network error: [message]"
- Invalid response: "No job ID returned from server"
- Job not found: "Job not found (404). It may have been cleaned up."
- Status poll failures: Show error and allow retry
- CORS/host issues: User guided to settings to verify server URL

**Icons:**
- Placeholder PNG icons (16x16, 48x48, 128x128)
- Generate via ImageMagick script if needed
- Simple gold (#d39e00) background with "S" text

### Phase 3 Testing Strategy

**Bookmarklet:**
- Manual testing on different browsers (Chrome, Firefox, Safari)
- Verify job submission with various URL lengths
- Test error handling (server down, CORS, invalid response)
- Test server URL configuration (manual edit)

**Extension:**
- Load unpacked in Chrome dev mode
- Verify popup loads and shows current tab URL
- Test submission workflow (queued → processing → done)
- Test status polling with different job durations
- Test error cases (server unreachable, 404, invalid response)
- Test settings storage and reload persistence
- Test "Open Viewer" button functionality

## Phase 4: Typesetting Research Spike

### Bubble Detection Algorithm
- **Approach:** Geometric merging of overlapping/adjacent bounding boxes
- **Threshold:** 20px default distance for merging (configurable)
- **Logic:**
  1. Start with each OCR text block as a separate region
  2. Iteratively merge regions within threshold distance
  3. Continue until no more merges possible
- **`boxesOverlap` boundary semantics:** Touching edges (boxes that share exactly one edge) are treated as NOT overlapping. `distanceBetweenBoxes` returns 0 for touching boxes, so they still merge under the default 20px threshold — this is intentional.
- **Limitations:**
  - Assumes rectangular bubbles
  - Does not handle overlapping bubbles well (merges them)
  - Vertical text not supported
  - No semantic understanding of manga layout

### Text Compositing
- **Method:** SVG text overlay via sharp library
- **Process:**
  1. For each bubble region, draw white rectangle to cover original text
  2. Calculate optimal font size to fit translation
  3. Render text with black color
  4. Composite SVG onto original image
  5. Return PNG
- **Font Sizing:**
  - Range: 8px (minimum) to 24px (default maximum)
  - Estimates text width; reduces size until text fits
  - Multi-line text supported with 1.2x line spacing
- **Configuration:**
  - backgroundColor: #FFFFFF (white)
  - textColor: #000000 (black)
  - padding: 4px
  - fontFamily: Arial (always)
- **Limitations:**
  - Fixed Arial font; no font matching
  - White rectangles don't blend with patterned/gradient backgrounds
  - Left-to-right text only (no RTL support)
  - Very long translations squeezed to minimum font size

### Compositing API Endpoint
- **Route:** `GET /api/jobs/[jobId]/composited/[imageIndex]`
- **Returns:** PNG image buffer
- **Caching:** 1 hour TTL via Cache-Control header
- **Error Handling:** 400/404/500 with descriptive messages
- **Performance:** 150-600ms per image (varies by resolution)

### Typeset Viewer
- **Location:** `/jobs/[jobId]` (existing page)
- **Toggle:** "Side by Side" vs "Typeset" buttons
- **Side by Side:** Original + text panel (default, reliable)
- **Typeset:** Full composited image (experimental, limited)
- **State:** View mode preference not persisted (localStorage planned for future)

### What Works Well
- Clean manga scans with large speech bubbles
- Simple rectangular layouts with non-overlapping bubbles
- Short translations that fit comfortably
- Solid-color white/light bubble backgrounds
- Horizontal text only

### Known Failure Modes
1. **Vertical text:** Rendered horizontally; incorrect position
2. **SFX text:** Often placed incorrectly or outside bubbles
3. **Overlapping bubbles:** Merged into single region with overflowing text
4. **Complex backgrounds:** White rectangles create visual artifacts
5. **Very long translations:** Squeezed to minimum font size; hard to read
6. **Low OCR confidence:** Text blocks may be grouped incorrectly
7. **Right-to-left languages:** Not supported; all text LTR
8. **Special Unicode:** Some characters may not render

### Productionization Path
**High Priority:**
1. ML-based bubble segmentation (YOLO/MaskRCNN) - solves most layout issues
2. Smart background color detection - makes white rectangles invisible

**Medium Priority:**
3. Vertical text support (rotation + direction detection)
4. RTL text support (SVG direction attributes)
5. Font family mapping (detect original font)
6. Pre-generation (during job processing, not on-demand)

**Low Priority:**
7. Manual correction interface
8. PDF/ZIP export
9. Caching improvements
10. Mobile responsiveness

## Future Enhancements (Phase 5+)

- Real-time progress via WebSocket/SSE
- Advanced translation engines (Claude API, paid DeepL tier)
- Text overlay rendering (SVG/Canvas on images)
- Manual correction interface (crowd-sourced fixing)
- Persistent job storage (database with TTL)
- User accounts & authentication (OAuth)
- Batch URL processing
- Custom language pair support
- Webhook notifications
- Export formats (PDF, ZIP, EPUB)
- Caching of OCR results by image hash
- ML-based auto-correction of OCR errors
- Safari extension support
- Firefox extension support

## Testing Strategy (All Phases)

- **Unit tests:** API routes, job queue, URL validation
- **Integration tests:** End-to-end job submission + completion
- **E2E tests:** Frontend UI flow (future)
- **Load tests:** Rate limiting, queue behavior under load (Phase 2+)
- **Extension tests:** Manual loading and UI interaction (Phase 3)

---

### Text Compositing — Exported Helpers
- `estimateTextWidth`, `wrapText`, `calculateOptimalFontSize`, `escapeSVGText` are exported for unit testing
- All pure functions; no I/O or sharp dependency required to test them
- `compositeTextOntoImage` and `compositeAndSave` require real image files; integration tested manually

**Document Version:** 1.2  
**Last Updated:** 2026-04-16  
**Phases Completed:** 1, 2, 3, 4
