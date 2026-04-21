import { createJob, getJob, updateJobStatus, deleteJob, listAllJobs } from '@/lib/job-queue';
import { MockTranslator } from '@/lib/translation-providers';
import { MockOCRProvider } from '@/lib/ocr-providers';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Integration test: End-to-end job pipeline
 * Simulates the complete flow from job creation to processing completion
 */
describe('E2E Job Pipeline', () => {
  let testJobId: string;
  const jobDir = path.join(process.cwd(), 'jobs');
  const downloadDir = path.join(process.cwd(), 'public', 'downloads');

  beforeAll(() => {
    // Ensure test directories exist
    if (!fs.existsSync(jobDir)) fs.mkdirSync(jobDir, { recursive: true });
    if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true });
  });

  afterEach(() => {
    // Clean up test jobs
    if (testJobId) {
      deleteJob(testJobId);
    }
  });

  it('should complete full job lifecycle', async () => {
    // 1. Create job
    const job = createJob('https://example.com/manga/chapter-1');
    testJobId = job.id;

    expect(job.id).toBeDefined();
    expect(job.status).toBe('queued');
    expect(job.progress).toBe(0);
    expect(job.url).toBe('https://example.com/manga/chapter-1');

    // 2. Retrieve job
    const retrievedJob = getJob(testJobId);
    expect(retrievedJob).toBeDefined();
    expect(retrievedJob?.id).toBe(testJobId);
    expect(retrievedJob?.status).toBe('queued');

    // 3. Update status: processing
    updateJobStatus(testJobId, 'processing', 'Downloading images...', 10);
    let updatedJob = getJob(testJobId);
    expect(updatedJob?.status).toBe('processing');
    expect(updatedJob?.progress).toBe(10);
    expect(updatedJob?.message).toContain('Downloading');

    // 4. Simulate OCR
    updateJobStatus(testJobId, 'processing', 'Running OCR...', 30);
    updatedJob = getJob(testJobId);
    expect(updatedJob?.progress).toBeGreaterThanOrEqual(30);

    // 5. Simulate translation
    updateJobStatus(testJobId, 'processing', 'Translating...', 60);
    updatedJob = getJob(testJobId);
    expect(updatedJob?.progress).toBeGreaterThanOrEqual(60);

    // 6. Mark as done
    updateJobStatus(testJobId, 'done', 'Processing complete!', 100);
    updatedJob = getJob(testJobId);
    expect(updatedJob?.status).toBe('done');
    expect(updatedJob?.progress).toBe(100);

    // 7. Verify job appears in list
    const allJobs = listAllJobs();
    const foundJob = allJobs.find((j) => j.id === testJobId);
    expect(foundJob).toBeDefined();
    expect(foundJob?.status).toBe('done');
  });

  it('should handle error state', async () => {
    const job = createJob('https://example.com/blocked-page');
    testJobId = job.id;

    // Mark as processing
    updateJobStatus(testJobId, 'processing', 'Processing...', 20);

    // Simulate error
    updateJobStatus(
      testJobId,
      'error',
      'Access denied. The site may have blocked this request.',
      0,
      'HTTP 403: Forbidden'
    );

    const errorJob = getJob(testJobId);
    expect(errorJob?.status).toBe('error');
    expect(errorJob?.message).toContain('Access denied');
    expect(errorJob?.error).toContain('403');
  });

  it('should use mock providers for testing', async () => {
    const ocrProvider = new MockOCRProvider();
    const translationProvider = new MockTranslator();

    // Test OCR
    const ocrResult = await ocrProvider.processImage('/mock/image.jpg', 0);
    expect(ocrResult.texts.length).toBeGreaterThan(0);
    expect(ocrResult.fullText).toBeDefined();

    // Test Translation
    const translation = await translationProvider.translate(ocrResult.fullText);
    expect(translation).toBeDefined();
    expect(translation.length).toBeGreaterThan(0);
  });

  it('should persist and retrieve job correctly', async () => {
    const job = createJob('https://example.com/test');
    testJobId = job.id;

    // Update multiple times
    updateJobStatus(testJobId, 'processing', 'Step 1', 25);
    updateJobStatus(testJobId, 'processing', 'Step 2', 50);
    updateJobStatus(testJobId, 'processing', 'Step 3', 75);

    // Retrieve and verify
    const savedJob = getJob(testJobId);
    expect(savedJob?.message).toBe('Step 3');
    expect(savedJob?.progress).toBe(75);
    expect(savedJob?.updatedAt).toBeGreaterThan(job.createdAt);
  });

  it('should maintain job timestamps', async () => {
    const beforeCreate = Date.now();
    const job = createJob('https://example.com/timestamps');
    testJobId = job.id;
    const afterCreate = Date.now();

    expect(job.createdAt).toBeGreaterThanOrEqual(beforeCreate);
    expect(job.createdAt).toBeLessThanOrEqual(afterCreate);
    expect(job.updatedAt).toEqual(job.createdAt);

    // Update and check updatedAt changes
    await new Promise((resolve) => setTimeout(resolve, 10));
    updateJobStatus(testJobId, 'processing', 'Updated', 50);

    const updatedJob = getJob(testJobId);
    expect(updatedJob?.updatedAt).toBeGreaterThan(updatedJob?.createdAt || 0);
  });

  it('should list jobs in correct order', async () => {
    const job1 = createJob('https://example.com/1');
    const job2 = createJob('https://example.com/2');
    const job3 = createJob('https://example.com/3');

    testJobId = job1.id; // Clean up after test

    const allJobs = listAllJobs();
    const indices = allJobs
      .filter((j) => [job1.id, job2.id, job3.id].includes(j.id))
      .map((j) => j.id);

    // Should be in reverse creation order (most recent first)
    expect(indices[0]).toBe(job3.id);
    expect(indices[1]).toBe(job2.id);
    expect(indices[2]).toBe(job1.id);

    // Clean up
    deleteJob(job2.id);
    deleteJob(job3.id);
  });
});
