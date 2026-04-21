# ScanlationTron

A web application for downloading, OCRing, and translating manga/manhwa chapters.

**Current Phase:** Phase 4 (Typesetting Research Spike)

## Legal Disclaimer

**CRITICAL:** ScanlationTron is a general-purpose tool. Users are solely responsible for ensuring their use complies with:

- Local copyright laws and international agreements (DMCA, WIPO, etc.)
- Terms of Service of websites being accessed
- Fair use/fair dealing doctrine in their jurisdiction
- Any applicable licensing agreements

**Misuse may violate anti-circumvention laws.** Use at your own risk.

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Configuration

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:
- `GOOGLE_VISION_API_KEY` (optional; leave empty for Tesseract fallback)

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Architecture

### Technology Stack

- **Frontend:** Next.js 14 + React + TypeScript
- **Backend:** Next.js API Routes (Node.js)
- **Job Queue:** In-memory (Phase 1; upgrade to Bull.js/Redis in Phase 2)
- **Image Storage:** Local `/public/downloads/` (development only)
- **API:** REST with polling for job status

### Key Components

#### `/app/api/jobs`
- `POST /api/jobs` – Submit a new job
- `GET /api/jobs` – List all jobs
- `GET /api/jobs/{jobId}` – Get job status
- `DELETE /api/jobs/{jobId}` – Cancel/delete job

#### `/lib/job-queue.ts`
In-memory job storage with file-based persistence.

#### `/lib/url-validation.ts`
URL validation, host blocklist, and host reputation checks.

#### `/lib/rate-limiter.ts`
Per-host rate limiting to respect TOS and avoid being blocked.

#### `/lib/job-processor.ts`
Job processing pipeline: download images → OCR → translate → mark done.

#### `/lib/image-downloader.ts`
Fetch HTML pages, extract image URLs, download images with rate limiting.

#### `/lib/ocr-providers.ts`
OCR interface with Google Vision API, Tesseract.js, and Mock implementations.

#### `/lib/translation-providers.ts`
Translation interface with DeepL, LibreTranslate, and Mock implementations.

### Job State Machine

```
queued → processing → done
                      ↓
                    error
```

- **queued:** Waiting for worker to pick up
- **processing:** Actively downloading/processing
- **done:** Success; images stored and metadata saved
- **error:** Failed for any reason; no partial storage

### Frontend

- **Legal Disclaimer:** Modal on first visit; dismissible via localStorage
- **Job Form:** URL input + submit button
- **Job Status:** Real-time polling, progress bar, error messages
- **Job History:** Recent 10 jobs with status

---

## Features (Phase 2 & 3)

✅ URL submission with validation
✅ Job ID generation + state machine
✅ Image downloading pipeline (HTML parsing + batch download)
✅ OCR integration (Google Vision API or Tesseract.js)
✅ Translation integration (DeepL, LibreTranslate, or Mock)
✅ Rate limiting (configurable)
✅ Host blocklist
✅ Legal disclaimer in UI
✅ Job history display
✅ Side-by-side viewer for original + translated images
✅ Pagination through processed pages
✅ Clear error messages for all failure modes
✅ Unit + integration tests for OCR/translation
✅ **[Phase 3]** Bookmarklet for one-click submission
✅ **[Phase 3]** Chrome Extension (Manifest V3) with real-time status polling
✅ **[Phase 3]** Configurable server URL in extension
✅ **[Phase 4]** Typesetting (auto-insert translated text into speech bubbles)
✅ **[Phase 4]** Side-by-side vs Typeset view toggle
✅ **[Phase 4]** SVG-based text compositing with auto-sizing
✅ **[Phase 4]** Bubble detection (geometric merging algorithm)
✅ **[Phase 4]** Research spike documentation with known limitations

## Roadmap

### Phase 2: OCR + Translation MVP ✅
- ✅ Real image downloading from supported hosts
- ✅ OCR via Google Vision API (or Tesseract fallback)
- ✅ Korean→English translation (pluggable: DeepL, LibreTranslate, Mock)
- ✅ Side-by-side viewer
- ✅ End-to-end tests

### Phase 3: Browser Extension + Bookmarklet ✅
- ✅ Bookmarklet (JavaScript one-liner for bookmark bar)
- ✅ Chrome Extension with Manifest V3
- ✅ Real-time status polling in extension popup
- ✅ Configurable server URL in storage
- ✅ Human-readable error messages
- ✅ Open viewer directly from popup

### Phase 4: Typesetting (Research Spike) ✅
- ✅ Bubble detection (geometric merging of adjacent text blocks)
- ✅ SVG-based text compositing onto images
- ✅ Auto-sizing text to fit bounding boxes
- ✅ Viewer toggle (Side-by-side vs Typeset)
- ✅ API endpoint for composited images
- ✅ Research spike documentation with known limitations
- ⏳ ML-based bubble segmentation (future)
- ⏳ Vertical text support (future)
- ⏳ Manual correction interface (future)

### Phase 5: Advanced Features (Future)
- Database persistence (PostgreSQL)
- Job cleanup (TTL, cron jobs)
- Export formats (PDF, EPUB, ZIP)
- User accounts & authentication
- Batch URL processing
- Custom language pair support
- ML-based auto-correction of OCR errors
- Webhook notifications
- Real-time progress via WebSocket

---

## Phase 3: Browser Extension & Bookmarklet

### Bookmarklet (Instant One-Click Submission)

A lightweight JavaScript bookmarklet for quick submissions without extension installation.

**Features:**
- Drag-and-drop installation to bookmark bar
- Works on any browser with bookmarklet support
- Shows job ID and viewer link in a popup
- Configurable server URL

**Installation & Usage:** See [docs/BOOKMARKLET.md](docs/BOOKMARKLET.md)

### Chrome Extension (Manifest V3)

A full-featured extension for Chrome and Chromium-based browsers.

**Features:**
- Real-time status polling in popup
- Progress bar with percentage
- Configurable server URL (stored in Chrome sync storage)
- Open viewer directly from popup
- Error handling for network issues, CAPTCHA, robots.txt blocks
- Prominent legal disclaimer link

**Installation & Configuration:** See [docs/EXTENSION.md](docs/EXTENSION.md)

**Directory:** `/extension/`

---

## Phase 4: Typesetting (Auto-Insert Translated Text into Speech Bubbles)

Automatically overlays translated text directly onto manga/manhwa images inside speech bubbles.

**Features:**
- Automatic bubble detection (geometric merging of adjacent text blocks)
- SVG-based text compositing with auto-sizing
- Typeset view toggle in viewer
- Research spike with clear documentation of limitations

**Viewer Modes:**
- **Side by Side:** Original + text panel (reliable)
- **Typeset:** Composited image with translated text overlaid (experimental)

**Known Limitations:**
- Vertical text not supported
- Overlapping bubbles may merge incorrectly
- Complex backgrounds not handled well
- English text expansion may overflow small bubbles

**Next Steps for Productionization:**
- ML-based bubble segmentation (YOLO/MaskRCNN)
- Vertical text support
- Smart background color detection
- Manual correction interface

**Details:** See [docs/TYPESETTING.md](docs/TYPESETTING.md)

---

## Rate Limiting & TOS Compliance

ScanlationTron respects:

- **robots.txt:** Checked before download; user warned if blocked
- **Rate Limiting:** Configurable (default: 1 request per 2 seconds per host)
- **User-Agent:** Honest identification; no spoofing
- **Retry Behavior:** Exponential backoff; respects 429/503 responses

### Configuration

```env
ENABLE_RATE_LIMITING=true
RATE_LIMIT_DELAY_MS=2000
ENABLE_ROBOT_TXT_CHECK=true
```

---

## Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
npm start
```

### File Structure

```
ScanlationTron/
├── app/
│   ├── api/                # API routes
│   │   ├── jobs/           # Job endpoints
│   │   │   ├── [jobId]/    # Job status + translation endpoints
│   │   │   └── translations/[imageIndex]/
│   │   └── admin/          # Admin endpoints
│   ├── jobs/               # Job viewer page
│   │   └── [jobId]/
│   │       ├── page.tsx    # Viewer with side-by-side display
│   │       └── viewer.module.css
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles
├── components/             # React components
│   ├── JobForm.tsx
│   ├── JobStatus.tsx
│   ├── JobHistory.tsx
│   └── LegalDisclaimer.tsx
├── lib/                    # Utilities
│   ├── job-queue.ts        # Job storage & state
│   ├── job-processor.ts    # Job processing pipeline (OCR + translate)
│   ├── url-validation.ts   # URL validation & blocklist
│   ├── rate-limiter.ts     # Rate limiting
│   ├── image-downloader.ts # HTML parsing + image download
│   ├── ocr-providers.ts    # OCR interface + implementations
│   └── translation-providers.ts # Translation interface + implementations
├── __tests__/              # Test suites
│   ├── lib/
│   │   ├── ocr-providers.test.ts
│   │   └── translation-providers.test.ts
│   └── integration/
│       └── e2e-job-pipeline.test.ts
├── public/
│   └── downloads/          # Downloaded images & OCR/translation results
├── jobs/                   # Job metadata (JSON)
├── extension/              # [Phase 3] Chrome Extension
│   ├── manifest.json       # Manifest V3 config
│   ├── popup.html          # Extension popup UI
│   ├── popup.js            # Popup logic + status polling
│   ├── background.js       # Service worker
│   └── icons/              # Extension icons (16/48/128 px)
├── docs/
│   ├── BOOKMARKLET.md      # [Phase 3] Bookmarklet installation & usage
│   ├── EXTENSION.md        # [Phase 3] Extension installation & configuration
│   ├── API.md              # API reference
│   └── DEVELOPMENT.md      # Dev environment setup
├── package.json
├── tsconfig.json
├── next.config.js
├── README.md
├── ASSUMPTIONS.md          # Design decisions
├── PHASE2-GUIDE.md         # Phase 2 detailed guide
├── AUDIT.md                # Phase 0 audit
└── COMPLETION-REPORT.md    # Phase 1 completion report
```

---

## Troubleshooting

### "URL is missing or too long"
Ensure your URL is:
- Valid HTTP(S) URL
- Under 2048 characters

### "Host blocked by robots.txt"
The website explicitly prohibits scraping. Respect their terms.

### "Site requires CAPTCHA verification"
Some sites use CAPTCHA to prevent automated access. Try manually.

### "Rate limit exceeded"
Wait before submitting another request to the same host.

---

## Contributing

This is an experimental project for educational purposes. Contributions welcome, but please respect copyright and TOS compliance above all else.

---

## License

MIT (but see legal disclaimer above)

---

**Questions?** Check `ASSUMPTIONS.md` for design decisions and `AUDIT.md` for architectural overview.
