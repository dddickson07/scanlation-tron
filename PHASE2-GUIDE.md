# Phase 2 Implementation Guide: OCR + Translate MVP

**Status:** Complete - Ready for Testing  
**Last Updated:** 2026-04-16

---

## Overview

Phase 2 implements the core translation pipeline:
1. **Image Downloading** — Extract and download images from web pages
2. **OCR** — Extract text from images (Google Vision or Tesseract.js)
3. **Translation** — Translate extracted text (DeepL, LibreTranslate, or Mock)
4. **Viewer** — Side-by-side display of original and translated content

---

## New Files Created

### Core Libraries

| File | Purpose |
|------|---------|
| `lib/image-downloader.ts` | Fetch pages, extract image URLs, download images |
| `lib/ocr-providers.ts` | OCR interface + Google Vision + Tesseract.js + Mock implementations |
| `lib/translation-providers.ts` | Translation interface + DeepL + LibreTranslate + Mock implementations |

### API Routes

| Route | Purpose |
|-------|---------|
| `app/api/jobs/[jobId]/translations/[imageIndex]/route.ts` | Serve translation data as JSON |

### Frontend Pages & Components

| File | Purpose |
|------|---------|
| `app/jobs/[jobId]/page.tsx` | Job viewer page (polling, pagination, display) |
| `app/jobs/[jobId]/viewer.module.css` | Responsive styles for viewer |

### Tests

| File | Purpose |
|------|---------|
| `__tests__/lib/ocr-providers.test.ts` | Unit tests for OCR interface |
| `__tests__/lib/translation-providers.test.ts` | Unit tests for translation interface |
| `__tests__/integration/e2e-job-pipeline.test.ts` | End-to-end job lifecycle tests |

### Updated Files

| File | Changes |
|------|---------|
| `lib/job-processor.ts` | Replaced placeholder with real pipeline (download → OCR → translate) |
| `components/JobStatus.tsx` | Added "View Results" button when job completes |
| `package.json` | Added cheerio, tesseract.js, google-cloud-vision |
| `.env.example` | Added OCR_PROVIDER, TRANSLATION_PROVIDER, API key variables |

---

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

Required new packages:
- `cheerio` - HTML parsing for image extraction
- `tesseract.js` - Local OCR (no API key needed)
- `google-cloud-vision` - Google Vision API (optional, requires API key)

### 2. Configure Environment

Copy `.env.example` to `.env.local` and set:

```bash
# Default providers (work without API keys)
OCR_PROVIDER=tesseract
TRANSLATION_PROVIDER=mock

# Optional: Add API keys for premium providers
# GOOGLE_VISION_API_KEY=your-key-here
# DEEPL_API_KEY=your-key-here
# LIBRETRANSLATE_URL=http://localhost:5000
```

### 3. Run Development Server

```bash
npm run dev
```

Navigate to `http://localhost:3000`

### 4. Test the Pipeline

1. Accept the legal disclaimer
2. Submit a URL to a page with images (e.g., a manga host)
3. Watch the processing progress
4. Click "View Results" when done to see OCR + translation

### 5. Run Tests

```bash
npm test                 # Run all tests once
npm run test:watch      # Watch mode
```

---

## Environment Variables

### For Development (No API Keys Required)

```bash
OCR_PROVIDER=tesseract          # Local OCR, works offline
TRANSLATION_PROVIDER=mock        # Dev placeholder: [TRANSLATED: original text]
RATE_LIMIT_DELAY_MS=2000        # 2 seconds between requests per host
ENABLE_RATE_LIMITING=true        # Respect TOS
```

This configuration is fully self-contained and doesn't require external API calls.

### For Production with Premium Providers

```bash
# Google Cloud Vision API
GOOGLE_VISION_API_KEY=your-json-key-file-path
OCR_PROVIDER=google

# DeepL API
DEEPL_API_KEY=your-deepl-auth-key
TRANSLATION_PROVIDER=deepl

# Or LibreTranslate (self-hosted)
LIBRETRANSLATE_URL=http://your-server:5000
TRANSLATION_PROVIDER=libre
```

---

## Provider Behavior

### OCR Providers

#### Tesseract.js (Default, Recommended for Dev)
- **Setup:** None - included in npm install
- **Languages:** Korean + English built-in
- **Speed:** Slower (~30s per image on CPU)
- **Cost:** Free
- **Offline:** Yes

```bash
OCR_PROVIDER=tesseract
```

#### Google Cloud Vision
- **Setup:** Requires `GOOGLE_VISION_API_KEY`
- **Speed:** Fast (~1s per image)
- **Cost:** ~$1.50 per 1000 images
- **Offline:** No, requires internet

```bash
OCR_PROVIDER=google
GOOGLE_VISION_API_KEY=/path/to/service-account-key.json
```

#### Mock (Testing)
```bash
OCR_PROVIDER=mock
```

### Translation Providers

#### Mock (Default, Recommended for Dev)
- **Setup:** None
- **Output:** `[TRANSLATED: original text]`
- **Cost:** Free
- **Use:** Testing, development, CI/CD

```bash
TRANSLATION_PROVIDER=mock
```

#### DeepL (Professional Quality)
- **Setup:** Requires `DEEPL_API_KEY`
- **Quality:** Excellent; 100+ languages
- **Speed:** Fast
- **Cost:** Free tier (500k chars/month) or paid
- **Languages:** Korean → English fully supported

```bash
TRANSLATION_PROVIDER=deepl
DEEPL_API_KEY=your-auth-key
```

#### LibreTranslate (Self-Hosted Option)
- **Setup:** Requires running LibreTranslate server
- **Speed:** Moderate
- **Cost:** Free (self-hosted) or paid API
- **Offline:** Can be self-hosted locally

```bash
TRANSLATION_PROVIDER=libre
LIBRETRANSLATE_URL=http://localhost:5000
```

---

## File Structure

```
jobs/                                    # Job metadata (JSON)
  └── {jobId}.json                       # Job status & config

public/downloads/                        # Downloaded assets
  └── {jobId}/
      ├── images/                        # Downloaded images
      │   ├── image-0000.jpg
      │   ├── image-0001.png
      │   └── ...
      ├── ocr/                          # OCR results (JSON)
      │   ├── 0000.json                 # TextBlock[] array
      │   ├── 0001.json
      │   └── ...
      └── translations/                 # Translation results (JSON)
          ├── 0000.json                 # TextBlock[] with translations
          ├── 0001.json
          └── ...
```

### Image File Naming

- Format: `image-{index:04d}.{ext}`
- Extensions: `.jpg`, `.png`, `.gif`, `.webp`
- Example: `image-0000.jpg`, `image-0001.png`

### OCR JSON Format

```json
{
  "imageIndex": 0,
  "imagePath": "/path/to/image-0000.jpg",
  "texts": [
    {
      "text": "한글 텍스트",
      "boundingBox": { "x": 10, "y": 20, "w": 100, "h": 30 },
      "confidence": 0.95
    }
  ],
  "fullText": "한글 텍스트 전체",
  "ocrProvider": "tesseract",
  "timestamp": 1713277200000
}
```

### Translation JSON Format

```json
{
  "imageIndex": 0,
  "imagePath": "/path/to/image-0000.jpg",
  "originalText": "한글 텍스트 전체",
  "translatedText": "[TRANSLATED: 한글 텍스트 전체]",
  "textBlocks": [
    {
      "text": "한글 텍스트",
      "translatedText": "[TRANSLATED: 한글 텍스트]",
      "boundingBox": { "x": 10, "y": 20, "w": 100, "h": 30 },
      "confidence": 0.95
    }
  ],
  "translationProvider": "mock",
  "timestamp": 1713277200000
}
```

---

## Processing Pipeline

### Full Flow

```
Queued
  ↓
Download (5% → 15%)
  ├─ Fetch page
  ├─ Extract image URLs from HTML
  └─ Download images with rate limiting
  ↓
OCR (20% → 75%)
  ├─ Run OCR provider on each image
  ├─ Extract text + bounding boxes
  └─ Save results to jobs/{jobId}/ocr/*.json
  ↓
Translate (75% → 95%)
  ├─ Run translation provider on each OCR result
  ├─ Translate full text + individual blocks
  └─ Save results to jobs/{jobId}/translations/*.json
  ↓
Done (100%)
  └─ User can view results at /jobs/{jobId}
```

### Progress Updates

| Stage | Progress | Message |
|-------|----------|---------|
| Queued | 0% | "Queued for processing" |
| Downloading | 5-15% | "Downloaded X images" |
| OCR | 20-75% | "OCR: X/Y" |
| Translation | 75-95% | "Translating: X/Y" |
| Complete | 100% | "Complete! Processed X images" |

### Error Handling

If any image fails OCR/translation:
- Error is logged but doesn't halt pipeline
- Other images continue processing
- Job completes with partial results
- User sees results for successful images

---

## Viewer Page (`/jobs/[jobId]`)

### Features

- **Side-by-side layout:** Original image | Translation overlay
- **Pagination:** Previous/Next buttons to browse images
- **Real-time polling:** Auto-polls job status while processing
- **Progress bar:** Shows current stage and completion %
- **Responsive:** Stacks on mobile

### Display Format

**Original Panel:**
- Displays downloaded image full-size

**Translation Panel:**
- Shows image thumbnail
- Lists full translated text
- Lists individual text blocks with:
  - Original Korean text
  - Translated English text
  - Bounding box coordinates

### Navigation

- **Previous Button:** Disabled on first page
- **Next Button:** Disabled on last page
- **Page Info:** "Page X of Y"
- **Back Button:** Returns to home

---

## API Reference

### Job Status Endpoint (Existing)

```
GET /api/jobs/{jobId}
```

Response includes:
```json
{
  "jobId": "uuid",
  "status": "processing|done|error",
  "progress": 50,
  "message": "Current stage description",
  "url": "https://...",
  "createdAt": 1713277200000
}
```

### Translation Data Endpoint (New)

```
GET /api/jobs/{jobId}/translations/{imageIndex}.json
```

Returns translation JSON (see format above).

---

## Testing

### Unit Tests

```bash
npm test -- ocr-providers.test.ts
npm test -- translation-providers.test.ts
```

**Coverage:**
- OCR provider interface consistency
- Translation provider output format
- Mock implementations
- Error handling

### Integration Tests

```bash
npm test -- e2e-job-pipeline.test.ts
```

**Coverage:**
- Full job lifecycle (create → queued → processing → done)
- Error state transitions
- Job persistence and retrieval
- Provider interactions

### Manual Testing Checklist

1. **Disclaimer Flow**
   - [ ] Modal appears on first visit
   - [ ] Checkbox required to proceed
   - [ ] localStorage persists acceptance

2. **Job Submission**
   - [ ] Valid URL accepted
   - [ ] Invalid URL rejected with error
   - [ ] Rate limiting enforced (2 jobs within 2 seconds to same host)

3. **Processing**
   - [ ] Job status updates in real-time
   - [ ] Progress bar increments
   - [ ] Stage messages display correctly

4. **Viewer**
   - [ ] Loads when job completes
   - [ ] Images display correctly
   - [ ] Translation text visible
   - [ ] Pagination works
   - [ ] Back button returns home

5. **Error Handling**
   - [ ] Invalid URL shows error
   - [ ] Blocked host shows "Access denied"
   - [ ] No images found shows "No images found"
   - [ ] CAPTCHA detected shows appropriate message

---

## Known Limitations (Phase 2)

1. **Tesseract.js Performance**
   - Slow on large images (30+ seconds each)
   - CPU-intensive; blocks event loop on weak hardware
   - Consider Google Vision for production

2. **Image Extraction**
   - Only extracts from `<img>` and `<picture>` tags
   - Won't detect canvas/SVG-rendered images
   - Lazy-loading via JavaScript might miss some images

3. **Translation Quality**
   - Mock provider is obviously fake ([TRANSLATED: ...])
   - Requires API keys for real translation
   - No context awareness (translates line-by-line)

4. **Text Overlay**
   - Phase 2 shows translation as text list, not overlay
   - Bounding boxes calculated but not rendered on image
   - Phase 3 will add SVG/Canvas rendering

5. **Storage**
   - No cleanup; files accumulate in `public/downloads/`
   - No database; single-process only
   - Jobs lost on server restart (in-memory state)

---

## Troubleshooting

### Tesseract.js Hangs

**Symptom:** OCR step never completes  
**Solution:** 
- Tesseract.js uses web workers; check browser console for errors
- Increase timeout in production or switch to Google Vision

### Images Not Found

**Symptom:** "No images found on the page"  
**Solution:**
- Page may use JavaScript to render images
- Try a different manga host
- Check if images are lazy-loaded (data-src)

### Translation Not Working

**Symptom:** Translation shows as mock [TRANSLATED: ...]  
**Solution:**
- Confirm `TRANSLATION_PROVIDER=mock` is intentional
- If using DeepL, verify `DEEPL_API_KEY` is set
- Check network request in browser DevTools

### Job Status Stuck

**Symptom:** Job stays at 50% progress  
**Solution:**
- Refresh the page (polling should resume)
- Check server logs for OCR/translation errors
- Verify API keys are correct

---

## Performance Tips

### For Development

- Use `TRANSLATION_PROVIDER=mock` to avoid API calls
- Use `OCR_PROVIDER=tesseract` for local processing
- Limit test image count to 2-3 images

### For Production

- Consider Google Vision (faster) over Tesseract.js
- Use DeepL for quality translation
- Set up Redis + Bull.js for scalable job queue
- Add database (PostgreSQL) for persistent storage
- Implement cleanup cron job to delete old jobs

### Optimization Ideas

1. **Image caching:** Hash images, skip re-download if exists
2. **OCR caching:** Cache results by image hash
3. **Parallel processing:** Process multiple images simultaneously
4. **Compression:** Reduce image size before OCR
5. **Webhooks:** Notify user when job completes instead of polling

---

## Next Steps (Phase 3+)

- [ ] Text overlay rendering (SVG on images)
- [ ] Manual correction UI (crowd-source fixing)
- [ ] Database persistence (PostgreSQL)
- [ ] Job cleanup (TTL, cron jobs)
- [ ] Advanced translation (paid DeepL tier, Claude API)
- [ ] Batch processing (multiple chapters)
- [ ] Browser extension
- [ ] User accounts & authentication
- [ ] Export formats (PDF, EPUB, ZIP)
- [ ] WebSocket/SSE instead of polling

---

## Support

For issues or questions:
1. Check `ASSUMPTIONS.md` for design rationale
2. Review test files for usage examples
3. Check server logs: `npm run dev` shows errors in terminal
4. Verify environment variables in `.env.local`

---

**Ready to test! Good luck, and please report any issues.**
