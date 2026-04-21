# ScanlationTron API Documentation

## Overview

ScanlationTron exposes a REST API for job submission, status polling, and management.

Base URL: `http://localhost:3000/api`

---

## Endpoints

### POST /jobs

Submit a new job for processing.

**Request:**

```json
{
  "url": "https://example.com/manga/chapter-1"
}
```

**Response (201 Created):**

```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "queued",
  "createdAt": 1713268800000,
  "message": "Queued for processing",
  "warning": null
}
```

**Errors:**

- `400 Bad Request` – Invalid or missing URL
- `429 Too Many Requests` – Rate limit exceeded for this host
- `500 Internal Server Error` – Server error

**Examples:**

```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/manga/ch-1"}'
```

---

### GET /jobs

List all jobs (recent first).

**Response (200 OK):**

```json
{
  "jobs": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "url": "https://example.com/manga/ch-1",
      "status": "processing",
      "progress": 45,
      "message": "Downloading images...",
      "createdAt": 1713268800000,
      "updatedAt": 1713268850000
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "url": "https://example.com/manga/ch-2",
      "status": "done",
      "progress": 100,
      "message": "Processing complete!",
      "createdAt": 1713268700000,
      "updatedAt": 1713268750000,
      "images": ["image-1.jpg", "image-2.jpg"]
    }
  ]
}
```

**Examples:**

```bash
curl http://localhost:3000/api/jobs
```

---

### GET /jobs/{jobId}

Get the status of a specific job.

**Response (200 OK):**

```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "url": "https://example.com/manga/ch-1",
  "status": "processing",
  "progress": 45,
  "message": "Downloading images...",
  "error": null,
  "createdAt": 1713268800000,
  "updatedAt": 1713268850000,
  "images": []
}
```

**Errors:**

- `404 Not Found` – Job does not exist
- `500 Internal Server Error` – Server error

**Examples:**

```bash
curl http://localhost:3000/api/jobs/550e8400-e29b-41d4-a716-446655440000
```

---

### DELETE /jobs/{jobId}

Cancel and delete a job, freeing up its disk space.

**Response (200 OK):**

```json
{
  "message": "Job deleted successfully"
}
```

**Errors:**

- `404 Not Found` – Job does not exist
- `500 Internal Server Error` – Server error

**Examples:**

```bash
curl -X DELETE http://localhost:3000/api/jobs/550e8400-e29b-41d4-a716-446655440000
```

---

## Status Values

| Status | Meaning | Progress |
|--------|---------|----------|
| `queued` | Waiting for worker | 0-10% |
| `processing` | Actively downloading/OCRing | 10-99% |
| `done` | Success; images stored | 100% |
| `error` | Failed; check `error` field | 0% |

---

## Error Handling

All errors return JSON:

```json
{
  "error": "Human-readable error message"
}
```

Common user-facing messages:

| Message | Cause | Recommendation |
|---------|-------|-----------------|
| "Host blocked by robots.txt" | Site prohibits scraping | Respect site's terms |
| "Site requires CAPTCHA verification" | Anti-bot protection | Try manually |
| "Access denied" | 403 Forbidden | Check site terms/IP blocks |
| "Page not found" | 404 error | Verify URL is correct |
| "Rate limit exceeded" | Too many requests | Wait and retry |

---

## Rate Limiting

- **Default:** 1 request per 2 seconds per host
- **Response:** 429 Too Many Requests (with wait time in seconds)
- **Configuration:** `RATE_LIMIT_DELAY_MS` env var

---

## Polling Strategy (Phase 1)

Since Phase 1 uses polling (not WebSocket/SSE):

1. Submit job: `POST /jobs` → get `jobId`
2. Poll status: `GET /jobs/{jobId}` every 2-3 seconds
3. Stop when `status` is `done` or `error`

**Example (JavaScript):**

```javascript
async function pollJobStatus(jobId, maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(`/api/jobs/${jobId}`);
    const job = await response.json();

    console.log(`Status: ${job.status} (${job.progress}%)`);

    if (job.status === 'done' || job.status === 'error') {
      return job;
    }

    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  throw new Error('Job polling timeout');
}
```

---

## Future Enhancements (Phase 2+)

- WebSocket or Server-Sent Events (SSE) for real-time updates
- `/jobs/{jobId}/images` – Access downloaded images directly
- User authentication & private jobs
- Batch job submission
- Job webhooks for completion notifications
