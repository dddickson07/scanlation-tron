# ScanlationTron Quick Start

Get up and running in 5 minutes.

## Installation

```bash
# 1. Navigate to project
cd /path/to/ScanlationTron

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local

# 4. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## First Time Use

1. **Read the disclaimer** – Click "I Understand and Accept"
2. **Try a test URL** – Enter: `https://www.example.com/test`
3. **Watch job process** – Status updates every 2 seconds
4. **Check job history** – See all submissions below

---

## Available Commands

```bash
npm run dev           # Start dev server (http://localhost:3000)
npm run build         # Build for production
npm start             # Run production server
npm run lint          # Check code quality
npm test              # Run unit tests
npm run test:watch    # Watch mode tests
```

---

## API Endpoints (for Testing)

### Submit a Job
```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com/manga"}'
```

### Check Status
```bash
curl http://localhost:3000/api/jobs/{jobId}
```

### Trigger Processing
```bash
curl -X POST http://localhost:3000/api/admin/process-jobs
```

### List All Jobs
```bash
curl http://localhost:3000/api/jobs
```

---

## Configuration

Edit `.env.local` to customize:

```env
# Rate limiting (milliseconds between requests per host)
RATE_LIMIT_DELAY_MS=2000

# Toggle features
ENABLE_RATE_LIMITING=true
ENABLE_ROBOT_TXT_CHECK=true

# Future: Google Vision API key (Phase 2)
GOOGLE_VISION_API_KEY=your-key-here
```

---

## Troubleshooting

### Port 3000 in use?
```bash
PORT=3001 npm run dev
```

### Need to reset?
```bash
rm -rf jobs/ public/downloads/
npm run dev
```

### TypeScript errors?
```bash
npm install
npx tsc --noEmit
```

---

## Next Steps

- **Read:** `README.md` for full feature overview
- **Develop:** `docs/DEVELOPMENT.md` for contributing guide
- **API:** `docs/API.md` for endpoint details
- **Design:** `ASSUMPTIONS.md` for architecture decisions

---

## File Locations

- **Frontend:** `app/` and `components/`
- **API Routes:** `app/api/`
- **Utilities:** `lib/`
- **Styles:** `app/globals.css`
- **Tests:** `__tests__/`

---

## Remember

🚨 **This tool is for legal use only.**

Before downloading from any site, verify:
- You have permission to download the content
- The site's Terms of Service allow it
- Your use complies with local copyright laws

See `README.md` for full legal disclaimer.

---

That's it! Happy hacking 🎉
