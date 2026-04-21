# Quick Start — Phase 2

Get up and running in 5 minutes.

---

## Installation (2 minutes)

```bash
cd /sessions/zealous-cool-planck/mnt/Projects/ScanlationTron

npm install
```

---

## Configuration (1 minute)

```bash
cp .env.example .env.local
```

Default settings (no API keys needed):
```env
OCR_PROVIDER=tesseract           # Local OCR, offline
TRANSLATION_PROVIDER=mock         # Dev placeholder
RATE_LIMIT_DELAY_MS=2000          # 2 seconds between requests
```

---

## Start Development Server (1 minute)

```bash
npm run dev
```

Open browser: **http://localhost:3000**

---

## Test It (5+ minutes)

1. **Accept the legal disclaimer** (checkbox required)
2. **Enter a manga URL** with images
   - Example: any manga hosting site with image pages
3. **Click "Submit"**
4. **Watch progress** as job processes:
   - Downloading images (5-15%)
   - Running OCR (20-75%) — slowest part with Tesseract
   - Translating text (75-95%)
   - Complete (100%)
5. **Click "View Results"** when done
6. **Browse the translated pages** with Previous/Next buttons

---

## Run Tests

```bash
npm test                # Run once
npm run test:watch    # Watch mode
```

Expected: **All tests pass**

---

## With Premium Providers (Optional)

### Google Cloud Vision (Fast OCR)

1. Get API key from Google Cloud Console
2. Update `.env.local`:
   ```env
   OCR_PROVIDER=google
   GOOGLE_VISION_API_KEY=your-key-here
   ```

### DeepL API (Professional Translation)

1. Get API key from DeepL
2. Update `.env.local`:
   ```env
   TRANSLATION_PROVIDER=deepl
   DEEPL_API_KEY=your-key-here
   ```

---

## What Just Happened

The full pipeline:

```
Your URL → Download images → OCR text → Translate → View results
```

### Files Created

```
public/downloads/{jobId}/
├── images/              ← Downloaded images
├── ocr/                 ← Extracted text
└── translations/        ← Translated text
```

### What You Can Do

- ✅ Submit any URL with images
- ✅ View original + translated side-by-side
- ✅ Page through all images
- ✅ See extracted text and translations

---

## Troubleshooting

### "npm: command not found"
Install Node.js 18+ from nodejs.org

### "Port 3000 in use"
```bash
PORT=3001 npm run dev
```

### "No images found"
- Try a different website
- Site might use JavaScript to load images
- Or images might be in canvas/SVG (not HTML)

### "OCR taking forever"
- Tesseract.js is CPU-intensive
- Normal: 30+ seconds per image
- Switch to `OCR_PROVIDER=google` for 1-2 seconds per image

### Tests failing
```bash
rm -rf node_modules package-lock.json
npm install
npm test
```

---

## Next Steps

### Option 1: Explore the Code
- `lib/image-downloader.ts` — How images are downloaded
- `lib/ocr-providers.ts` — How text is extracted
- `lib/translation-providers.ts` — How text is translated
- `app/jobs/[jobId]/page.tsx` — How results are displayed

### Option 2: Read Full Documentation
- `PHASE2-GUIDE.md` — Complete guide (500+ lines)
- `PHASE2-DELIVERABLES.md` — What was delivered
- `ASSUMPTIONS.md` — Design decisions

### Option 3: Deploy to Production
See `PHASE2-GUIDE.md` for production deployment steps.

### Option 4: Contribute to Phase 3
Check `TODO.md` for upcoming features:
- [ ] Text overlay rendering
- [ ] Manual correction UI
- [ ] Database persistence
- [ ] Export formats

---

## File Structure

```
ScanlationTron/
├── lib/                          # Core libraries
│   ├── image-downloader.ts      # ← Download images
│   ├── ocr-providers.ts         # ← Extract text
│   ├── translation-providers.ts # ← Translate text
│   ├── job-processor.ts         # ← Orchestrate pipeline
│   └── ...
├── app/
│   ├── jobs/[jobId]/            # ← View results
│   │   ├── page.tsx
│   │   └── viewer.module.css
│   └── ...
├── __tests__/                    # Test suites
│   ├── lib/
│   ├── integration/
│   └── ...
└── PHASE2-GUIDE.md              # Full documentation
```

---

## Keyboard Shortcuts

While on viewer page:
- **← / →** — Previous/Next (browser back/forward)
- **Home** — First page
- **End** — Last page

---

## Performance

**Tesseract.js (default):**
- 10 images: ~2-10 minutes
- Depends on image size and CPU

**Google Vision + DeepL (premium):**
- 10 images: ~20-30 seconds
- Fast for production

---

## What's Working

✅ Image downloading  
✅ OCR extraction  
✅ Translation  
✅ Viewer page  
✅ Pagination  
✅ Real-time progress  
✅ Error handling  
✅ Rate limiting  

---

## What's Coming (Phase 3)

🚀 Text overlay on images  
🚀 Manual correction UI  
🚀 Database persistence  
🚀 Export to PDF/EPUB  
🚀 User authentication  

---

## Need Help?

1. Check browser console (F12 → Console tab)
2. Check server logs (terminal running `npm run dev`)
3. Read `PHASE2-GUIDE.md`
4. Review test files for working examples

---

**Ready?** Start with: `npm install && npm run dev`

**Done in 5 minutes!** 🎉
