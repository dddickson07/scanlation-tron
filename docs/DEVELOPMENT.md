# Development Guide

This guide explains how to work on ScanlationTron.

## Setup

### Prerequisites

- Node.js 18+ (check with `node --version`)
- npm or yarn
- Git

### Initial Setup

```bash
# Clone or navigate to repo
cd ScanlationTron

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# (Optional) Add Google Vision API key to .env.local
# See README.md for details

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
app/                    # Next.js App Router
├── api/
│   ├── jobs/           # Job CRUD endpoints
│   └── admin/          # Admin/testing endpoints
├── layout.tsx          # Root layout
├── page.tsx            # Home page
└── globals.css         # Global styles

components/            # React components
├── JobForm.tsx        # URL submission form
├── JobStatus.tsx      # Status polling display
├── JobHistory.tsx     # Recent jobs list
└── LegalDisclaimer.tsx # Legal warning modal

lib/                   # Utilities & business logic
├── job-queue.ts       # Job state management
├── job-processor.ts   # Job processing pipeline
├── url-validation.ts  # URL validation & blocklist
└── rate-limiter.ts    # Rate limiting

jobs/                  # Job metadata storage (auto-created)
public/
└── downloads/         # Downloaded images (auto-created)

__tests__/             # Jest test files
docs/                  # Documentation
```

---

## Common Tasks

### Add a New API Route

1. Create file in `app/api/[path]/route.ts`
2. Export `GET`, `POST`, etc. as needed
3. Use `NextRequest` / `NextResponse` from `next/server`

**Example:**

```typescript
// app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return NextResponse.json({ message: 'Hello' });
}
```

### Add a New React Component

1. Create file in `components/YourComponent.tsx`
2. Use `'use client'` directive for interactivity
3. Import in `app/page.tsx` or other pages

**Example:**

```typescript
// components/Example.tsx
'use client';

import React from 'react';

export default function Example() {
  return <div>Hello World</div>;
}
```

### Modify Job Processing Logic

Edit `lib/job-processor.ts`:

- `processJob(jobId)` – Main processing function
- `simulateDownload(jobId)` – Placeholder (replace with real implementation in Phase 2)

### Add URL Host to Blocklist

Edit `lib/url-validation.ts`:

```typescript
const BLOCKED_HOSTS = [
  // ... existing hosts
  'example-bad-site.com',
];
```

### Add Environment Variable

1. Add to `.env.example`
2. Add to `.env.local` (your local copy)
3. Access via `process.env.VARIABLE_NAME` in Node.js code

---

## Testing

### Run Tests

```bash
npm test                 # Run all tests once
npm run test:watch      # Watch mode
```

### Write Tests

Tests live in `__tests__/` with the same structure as source code.

**Example:**

```typescript
// __tests__/lib/my-function.test.ts
import { myFunction } from '@/lib/my-function';

describe('myFunction', () => {
  it('should do something', () => {
    const result = myFunction('input');
    expect(result).toBe('expected output');
  });
});
```

### Test Coverage

```bash
npm test -- --coverage
```

---

## Debugging

### Browser DevTools

1. Open [http://localhost:3000](http://localhost:3000)
2. Press `F12` for DevTools
3. Check **Console** for client-side errors
4. Check **Network** for API calls

### Server Logs

Terminal where you ran `npm run dev` shows server logs.

Example:

```
GET /api/jobs 200 in 24ms
POST /api/jobs error: Invalid URL
```

### Inspect Job Files

```bash
# View job metadata
cat jobs/<job-id>.json

# View downloaded images (Phase 2+)
ls -la public/downloads/<job-id>/
```

---

## Performance Tips

- Avoid fetching all jobs in tight loops; use pagination (Phase 2+)
- Compress images before storing (Phase 2+)
- Use Redis for rate limiting instead of in-memory map (Phase 2+)
- Add database indexes for job queries (Phase 2+)

---

## Code Style

- Use TypeScript strictly
- Format with Prettier (auto-run on commit if configured)
- Run ESLint: `npm run lint`
- Follow existing patterns in the codebase

---

## Deployment Checklist

Before deploying to production:

- [ ] All tests passing: `npm test`
- [ ] No lint warnings: `npm run lint`
- [ ] `.env.local` not committed (check `.gitignore`)
- [ ] Build succeeds: `npm run build`
- [ ] Rate limiting enabled: `ENABLE_RATE_LIMITING=true`
- [ ] Legal disclaimer displays on first visit
- [ ] Job cleanup implemented (old jobs deleted)

---

## Troubleshooting

### Port 3000 already in use

```bash
# Find process using port 3000
lsof -i :3000

# Kill it (macOS/Linux)
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### Module not found errors

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### TypeScript errors

```bash
# Check for type errors
npx tsc --noEmit

# Fix ESLint issues
npm run lint -- --fix
```

### Job data corrupted

```bash
# Clear all job data
rm -rf jobs/
rm -rf public/downloads/

# Restart dev server
npm run dev
```

---

## Next Steps for Contributors

1. **Read ASSUMPTIONS.md** – Understand design decisions
2. **Check TODO.md** (if exists) – See priority tasks
3. **Pick a Phase 2 task** – e.g., "Implement actual image download"
4. **Create a feature branch** – `git checkout -b feature/your-feature`
5. **Commit small, reviewable PRs**
6. **Respect copyright/TOS** – Every feature must consider legal implications

---

## Questions?

- Check API.md for endpoint details
- Check README.md for architecture overview
- Check ASSUMPTIONS.md for design rationale
