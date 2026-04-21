# ScanlationTron Roadmap & TODO

## Phase 1 Status: ✅ COMPLETE

See `PHASE1-SUMMARY.md` for what's been delivered.

---

## Phase 2: OCR + Translation MVP

Estimated effort: 2-3 weeks for core implementation

### 2.1 Image Downloading

- [ ] Install image download library (axios or node-fetch)
- [ ] Implement `lib/image-downloader.ts`
  - [ ] Parse HTML from submitted URL
  - [ ] Extract image URLs (handle common manga host patterns)
  - [ ] Download images with retry logic
  - [ ] Handle CAPTCHA detection (user warning)
  - [ ] Respect robots.txt (check before downloading)
- [ ] Update `lib/job-processor.ts` to call real downloader
- [ ] Store images in `public/downloads/{jobId}/`
- [ ] Generate thumbnails for UI preview
- [ ] Tests: Mock HTTP calls, test CAPTCHA detection

### 2.2 OCR Integration

- [ ] Set up Google Cloud Vision API (or Tesseract)
- [ ] Implement `lib/ocr-provider.ts` (abstract interface)
- [ ] Implement `lib/ocr-providers/google-vision.ts`
- [ ] Implement `lib/ocr-providers/tesseract.ts` (fallback)
- [ ] Extract text + bounding boxes from images
- [ ] Update job processor to OCR downloaded images
- [ ] Cache OCR results (MD5 hash per image)
- [ ] Tests: Mock API, test fallback logic

### 2.3 Translation Engine (Korean → English)

- [ ] Implement `lib/translator.ts` (abstract interface)
- [ ] Implement provider (Claude API, DeepL, or Google Translate)
- [ ] Integrate into job processor pipeline
- [ ] Cache translations per text block
- [ ] Add language pair configuration
- [ ] Tests: Mock translation API

### 2.4 Database & Persistence

- [ ] Set up PostgreSQL or MongoDB
- [ ] Create job schema (extend current metadata)
- [ ] Migrate from file-based to DB storage
- [ ] Add indexes for job queries
- [ ] Implement job cleanup (auto-delete old jobs)
- [ ] Tests: Integration tests with test DB

### 2.5 Job Queue Upgrade

- [ ] Install Bull.js and Redis
- [ ] Replace in-memory queue with Bull
- [ ] Implement background worker process
- [ ] Add job retry logic (exponential backoff)
- [ ] Add job timeouts and cleanup
- [ ] Tests: Redis test container, queue behavior

### 2.6 Frontend: Image & Translation Display

- [ ] Create `components/ImageViewer.tsx`
  - [ ] Display original images
  - [ ] Show side-by-side original + translation
  - [ ] Overlay translation on images
  - [ ] Navigation between pages
- [ ] Create `components/TranslationEditor.tsx`
  - [ ] Allow manual correction of OCR/translation
  - [ ] Track edits
- [ ] Create `components/ExportButton.tsx`
  - [ ] Export as PDF
  - [ ] Export as ZIP (images + JSON)
  - [ ] Export as EPUB
- [ ] Update `JobStatus.tsx` to show images
- [ ] Tests: Component snapshots, user interactions

### 2.7 Real-Time Progress (Optional)

- [ ] Replace polling with Server-Sent Events (SSE)
  - [ ] `GET /api/jobs/{jobId}/stream`
  - [ ] Client: use EventSource API
  - [ ] Backend: send progress events
- [ ] Alternative: WebSocket with Socket.io
- [ ] Tests: SSE mock, event ordering

### 2.8 Error Handling & Monitoring

- [ ] Categorize more error types:
  - [ ] HTTP errors (4xx, 5xx)
  - [ ] CAPTCHA detection
  - [ ] Image parsing failures
  - [ ] OCR API quota exceeded
  - [ ] Translation API errors
- [ ] Implement Sentry or similar error tracking
- [ ] User-facing error recovery suggestions
- [ ] Admin dashboard for error monitoring

---

## Phase 3: Browser Extension (Optional)

Estimated effort: 1-2 weeks

- [ ] Create Chrome extension manifest
- [ ] Implement popup UI (mini job form)
- [ ] Content script to extract chapter URL from page
- [ ] Icon + branding
- [ ] Publish to Chrome Web Store

Alternative: Bookmarklet (simpler, no extension approval needed)

---

## Phase 4: Advanced Features (Deferred)

Estimated effort: 3-4 weeks each

### 4.1 Auto-Insert Translation into Bubbles

- [ ] Detect speech bubbles in images
- [ ] Fit translated text into bubbles
- [ ] Generate new images with text overlay
- [ ] Handle text wrapping and sizing

### 4.2 User Accounts

- [ ] Implement authentication (OAuth or JWT)
- [ ] Associate jobs with users
- [ ] Job history per user
- [ ] Favorite/bookmark chapters
- [ ] Sharing (public/private links)

### 4.3 Batch Processing

- [ ] Submit multiple URLs at once
- [ ] Process chapters in series
- [ ] Combine into single output
- [ ] Progress across all jobs

### 4.4 Language Pair Management

- [ ] UI to select source/target language
- [ ] Support 5+ language pairs (Chinese, French, Spanish, etc.)
- [ ] Add language to job metadata
- [ ] Plugin system for community translators

---

## Maintenance & Operations

### Ongoing Tasks

- [ ] Monitor error rates (Sentry)
- [ ] Clean up old jobs (cron job)
- [ ] Review rate limits (adjust if needed)
- [ ] Update host blocklist (new anti-scraping sites)
- [ ] Security patches (npm audit)
- [ ] Performance profiling (identify bottlenecks)

### Monitoring

- [ ] CPU/memory usage
- [ ] API response times
- [ ] Job success/failure rates
- [ ] Storage usage (cleanup old images)
- [ ] Database query performance

### Deployment

- [ ] Set up CI/CD (GitHub Actions)
- [ ] Automated tests on every push
- [ ] Staging environment
- [ ] Blue-green deployment
- [ ] Automated rollbacks

---

## Nice-to-Have Features

- [ ] Duplicate detection (skip if already processed)
- [ ] Manual rating/review of translations
- [ ] Community voting on best translation
- [ ] Integration with popular reading apps
- [ ] Mobile app (React Native)
- [ ] Offline support (service worker)
- [ ] Dark mode
- [ ] Multi-language UI

---

## Known Bugs / Technical Debt

(None known at Phase 1 completion; add here as they surface)

---

## Performance Optimization Ideas

- [ ] Compress images before storage (WebP)
- [ ] Cache OCR results per image hash
- [ ] Lazy-load images in UI
- [ ] Pagination for large chapters (100+ pages)
- [ ] Image deduplication (cross-chapter)
- [ ] Rate-limited batch downloads (avoid overload)
- [ ] Database query optimization
- [ ] Redis caching layer

---

## Security & Compliance

- [ ] HTTPS enforced
- [ ] CORS configured
- [ ] SQL injection prevention (use ORM)
- [ ] XSS prevention (React auto-escapes)
- [ ] CSRF protection (SameSite cookies)
- [ ] Rate limiting at network layer (nginx/Cloudflare)
- [ ] DDoS protection
- [ ] Audit logging (user actions)
- [ ] GDPR compliance (user data deletion)
- [ ] DMCA compliance (legal notices)

---

## Documentation

- [ ] API documentation (OpenAPI/Swagger)
- [ ] Architecture decision records (ADRs)
- [ ] Deployment guide
- [ ] Troubleshooting guide
- [ ] FAQ
- [ ] Video tutorial

---

## Testing Improvements

- [ ] E2E tests (Cypress)
- [ ] Load testing (k6 or artillery)
- [ ] Visual regression testing
- [ ] Accessibility testing (axe)
- [ ] Security testing (OWASP)
- [ ] Performance benchmarks

---

## Priority Order for Phase 2 (Recommended)

1. **2.1 Image Downloading** – Core feature blocker
2. **2.2 OCR Integration** – Second core feature
3. **2.3 Translation** – Third core feature
4. **2.6 Frontend: Image Display** – Deliver value to users
5. **2.4 Database** – Scale to production
6. **2.5 Job Queue** – Enable parallel processing
7. **2.7 Real-Time Progress** – Nice-to-have (polling works for now)
8. **2.8 Error Handling** – Improve UX as issues surface

---

## Definition of Done (per task)

- [ ] Code written & reviewed
- [ ] Unit tests added
- [ ] Integration tests pass
- [ ] Documentation updated
- [ ] No console errors/warnings
- [ ] Performance acceptable
- [ ] Legal/TOS compliance checked
- [ ] Merged to main branch

---

## Contacts & Resources

- **Node.js Docs:** https://nodejs.org/docs/
- **Next.js Docs:** https://nextjs.org/docs
- **Google Vision API:** https://cloud.google.com/vision/docs
- **Bull.js Docs:** https://docs.bullmq.io/
- **TypeScript Handbook:** https://www.typescriptlang.org/docs/

---

**Last Updated:** April 16, 2026  
**Phase 1 Completion:** April 16, 2026  
**Estimated Phase 2 Start:** April 20, 2026
