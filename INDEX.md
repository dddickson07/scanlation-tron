# ScanlationTron Documentation Index

Quick navigation guide to all project files and documentation.

---

## Start Here

1. **First Time Setup?** → `QUICKSTART.md` (5 minutes)
2. **Want Full Overview?** → `README.md` (user & dev guide)
3. **Need to Understand Architecture?** → `ASSUMPTIONS.md` (design decisions)
4. **Ready to Code?** → `docs/DEVELOPMENT.md` (contributing guide)

---

## Documentation Files

### Project Overview
- **`README.md`** – Full user guide, features, TOS compliance
- **`QUICKSTART.md`** – 5-minute setup & first run
- **`COMPLETION-REPORT.md`** – Phase 1 completion summary

### Technical Documentation
- **`ASSUMPTIONS.md`** – Design decisions, rationale, tradeoffs
- **`AUDIT.md`** – Phase 0 greenfield audit findings
- **`PHASE1-SUMMARY.md`** – Detailed implementation notes, state machine, testing
- **`TODO.md`** – Roadmap for Phase 2+, prioritized features
- **`docs/API.md`** – Complete API endpoint reference with examples
- **`docs/DEVELOPMENT.md`** – Contributing guide, development setup

### This File
- **`INDEX.md`** – You are here!

---

## Source Code Files

### Frontend (React + Next.js)

#### App Structure
- **`app/layout.tsx`** – Root layout wrapper
- **`app/page.tsx`** – Home page (main UI)
- **`app/globals.css`** – Global styles (form, status, etc.)

#### Components
- **`components/JobForm.tsx`** – URL submission form
- **`components/JobStatus.tsx`** – Job status display with polling
- **`components/JobHistory.tsx`** – Recent jobs list
- **`components/LegalDisclaimer.tsx`** – Legal warning modal

### Backend (Node.js API Routes)

#### Job Endpoints
- **`app/api/jobs/route.ts`** – POST (submit) & GET (list) endpoints
- **`app/api/jobs/[jobId]/route.ts`** – GET (status) & DELETE endpoints
- **`app/api/admin/process-jobs/route.ts`** – Trigger job processing

### Business Logic (lib/)

- **`lib/job-queue.ts`** – Job CRUD, file persistence, state machine
- **`lib/job-processor.ts`** – Job processing pipeline (Phase 1 placeholder)
- **`lib/url-validation.ts`** – URL validation, host blocklist, reputation
- **`lib/rate-limiter.ts`** – Per-host request throttling

### Testing

- **`__tests__/lib/url-validation.test.ts`** – Example unit tests

---

## Configuration Files

- **`package.json`** – Dependencies & npm scripts
- **`tsconfig.json`** – TypeScript configuration (strict mode)
- **`next.config.js`** – Next.js configuration
- **`.env.example`** – Environment variable template (copy to `.env.local`)
- **`.eslintrc.json`** – ESLint rules
- **`jest.config.js`** – Jest test configuration
- **`jest.setup.js`** – Test utilities
- **`.gitignore`** – Git exclusions (secrets, node_modules, etc.)

---

## How to Use This Index

### By Role

#### **User/Decision Maker**
1. `README.md` – Understand what this does
2. `ASSUMPTIONS.md` – Understand legal/compliance approach
3. `QUICKSTART.md` – See it work in 5 minutes

#### **Developer (Getting Started)**
1. `QUICKSTART.md` – Set up locally
2. `docs/DEVELOPMENT.md` – Learn project structure
3. `docs/API.md` – Understand endpoints
4. Pick a task from `TODO.md`

#### **Architect**
1. `ASSUMPTIONS.md` – Design decisions
2. `PHASE1-SUMMARY.md` – What was built
3. `docs/API.md` – System interfaces
4. Code files (start with `lib/job-queue.ts`)

#### **DevOps/Deployment**
1. `COMPLETION-REPORT.md` – Deployment checklist
2. `docs/DEVELOPMENT.md` – Environment setup
3. `package.json` – Dependencies
4. `.env.example` – Config template

#### **Security Reviewer**
1. `ASSUMPTIONS.md` – Security decisions
2. Look for secrets: `grep -r "api_key\|password\|secret" app/ lib/`
3. Check error handling: `lib/job-processor.ts`
4. Review rate limiting: `lib/rate-limiter.ts`

---

## Quick Reference

### Common Commands

```bash
npm install                 # Install dependencies
npm run dev                # Start dev server (http://localhost:3000)
npm run build              # Build for production
npm start                  # Run production build
npm run lint               # Check code quality
npm test                   # Run tests
npm run test:watch        # Watch mode tests
```

### API Endpoints

```bash
POST   /api/jobs                    # Submit new job
GET    /api/jobs                    # List all jobs
GET    /api/jobs/{jobId}            # Get job status
DELETE /api/jobs/{jobId}            # Cancel/delete job
POST   /api/admin/process-jobs      # Trigger processing
```

### Environment Variables

See `.env.example`:
- `GOOGLE_VISION_API_KEY` – OCR API key (Phase 2)
- `RATE_LIMIT_DELAY_MS` – Rate limit milliseconds (default 2000)
- `ENABLE_RATE_LIMITING` – Toggle rate limiting
- `ENABLE_ROBOT_TXT_CHECK` – Toggle robots.txt checking

### Directory Structure

```
ScanlationTron/
├── app/                   # Next.js app (frontend + API)
├── components/            # React components
├── lib/                   # Business logic
├── __tests__/             # Tests
├── docs/                  # Documentation
├── public/                # Static assets (images go here)
├── jobs/                  # Job metadata (auto-created)
└── [config files]
```

---

## Phase Progress

### ✅ Phase 1 (COMPLETE)
- Job submission → Job status polling
- Rate limiting & legal disclaimer
- Frontend UI with validation
- API routes & error handling
- Code organization & documentation

### 📋 Phase 2 (PLANNED)
See `TODO.md` for detailed checklist:
- Real image downloading
- OCR integration (Google Vision or Tesseract)
- Translation engine (Korean→English)
- Image viewer frontend
- Database persistence
- Job queue upgrade (Bull.js + Redis)

### 🔮 Phase 3+ (Future)
- Browser extension / Bookmarklet
- User accounts & job history
- Advanced features (bubble detection, etc.)
- Multi-language support

---

## Key Files by Function

### For API Development
- `app/api/jobs/route.ts` – How to add endpoints
- `docs/API.md` – What endpoints exist

### For Frontend Development
- `app/page.tsx` – Main layout
- `components/*.tsx` – Reusable components
- `app/globals.css` – Styles

### For Adding Features
- `lib/job-processor.ts` – Where to add processing logic
- `lib/job-queue.ts` – Job state management
- `lib/url-validation.ts` – URL validation rules

### For Configuration
- `.env.example` – What variables are available
- `next.config.js` – Next.js settings
- `tsconfig.json` – TypeScript settings

### For Testing
- `__tests__/lib/url-validation.test.ts` – Test example
- `jest.config.js` – Jest configuration

---

## Common Questions

### "How do I...?"

| Question | Answer |
|----------|--------|
| Set up locally? | See `QUICKSTART.md` |
| Understand the design? | See `ASSUMPTIONS.md` |
| Add a new API endpoint? | See `docs/DEVELOPMENT.md` |
| Deploy to production? | See `docs/DEVELOPMENT.md` deployment checklist |
| Find a bug? | Check `console` (browser) or terminal logs |
| See rate limiting in action? | Submit 2 requests to same host within 2 seconds |
| Understand the state machine? | See `PHASE1-SUMMARY.md` state diagram |
| Run tests? | `npm test` |
| Deploy Phase 2 features? | See `TODO.md` → Phase 2 section |

---

## File Size Quick Reference

```
README.md ......................... User overview
QUICKSTART.md ..................... 5-minute setup
ASSUMPTIONS.md .................... Design decisions
docs/API.md ....................... API reference
docs/DEVELOPMENT.md ............... Dev guide
AUDIT.md .......................... Audit findings
PHASE1-SUMMARY.md ................. Implementation details
TODO.md ........................... Roadmap
app/page.tsx ...................... Main UI
lib/job-queue.ts .................. State management
lib/url-validation.ts ............. Validation rules
app/api/jobs/route.ts ............. Job endpoints
```

All files are in `/sessions/zealous-cool-planck/mnt/Projects/ScanlationTron/`

---

## Support

- **Technical questions?** Check the relevant `.md` file above
- **Code questions?** See `docs/DEVELOPMENT.md`
- **Deployment questions?** See `COMPLETION-REPORT.md`
- **Feature questions?** See `TODO.md`

---

**Last Updated:** April 16, 2026  
**Status:** Phase 1 Complete, Ready for Phase 2 Development
