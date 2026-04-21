import {
  getJob,
  updateJobStatus,
  patchJob,
  getJobDownloadDir,
} from '@/lib/job-queue';
import { downloadImages } from '@/lib/image-downloader';
import { getOCRProvider } from '@/lib/ocr-providers';
import { getTranslationProvider } from '@/lib/translation-providers';
import * as fs from 'fs';
import * as path from 'path';

// Track in-flight jobs so we can avoid double-processing and support cancellation.
const processingJobs = new Map<string, AbortController>();

export function isJobProcessing(jobId: string): boolean {
  return processingJobs.has(jobId);
}

/**
 * Cancel an in-flight job. Returns true if a job was actively cancelled.
 */
export function cancelJob(jobId: string): boolean {
  const controller = processingJobs.get(jobId);
  if (!controller) return false;
  controller.abort();
  processingJobs.delete(jobId);
  updateJobStatus(jobId, 'cancelled', 'Cancelled by user', 0);
  return true;
}

/**
 * Process a queued job: download images -> OCR -> translate
 */
export async function processJob(jobId: string): Promise<void> {
  if (processingJobs.has(jobId)) return;

  const controller = new AbortController();
  processingJobs.set(jobId, controller);
  const { signal } = controller;
  const aborted = () => signal.aborted;

  try {
    const job = getJob(jobId);
    if (!job) return;
    if (job.status !== 'queued') return;

    const jobDir = getJobDownloadDir(jobId);
    const imagesDir = path.join(jobDir, 'images');
    const ocrDir = path.join(jobDir, 'ocr');
    const translationsDir = path.join(jobDir, 'translations');

    if (!fs.existsSync(ocrDir)) fs.mkdirSync(ocrDir, { recursive: true });
    if (!fs.existsSync(translationsDir))
      fs.mkdirSync(translationsDir, { recursive: true });

    try {
      updateJobStatus(jobId, 'processing', 'Fetching page...', 2);

      const downloadResult = await downloadImages(job.url, imagesDir, {
        signal,
        onProgress: (p) => {
          if (aborted()) return;
          if (p.phase === 'fetching-page') {
            updateJobStatus(jobId, 'processing', 'Fetching page...', 2);
          } else if (p.phase === 'extracting') {
            updateJobStatus(jobId, 'processing', 'Extracting image URLs...', 4);
          } else {
            // 5% -> 60% spans the download phase.
            const span = 60 - 5;
            const progress =
              p.total > 0 ? 5 + Math.floor((p.index / p.total) * span) : 5;
            updateJobStatus(
              jobId,
              'processing',
              `Downloading image ${p.index}/${p.total} (${p.downloaded} kept)`,
              progress
            );
          }
        },
      });

      if (downloadResult.extractor || (downloadResult.warnings ?? []).length) {
        patchJob(jobId, {
          extractor: downloadResult.extractor,
          warning: (downloadResult.warnings ?? [])[0],
        });
      }

      if (aborted()) return;

      if (downloadResult.downloadedCount === 0) {
        const reason =
          downloadResult.warnings?.[0] ||
          downloadResult.errors[0] ||
          'No usable images could be downloaded';
        throw new Error(reason);
      }

      const imagePaths = downloadResult.imagePaths;
      updateJobStatus(
        jobId,
        'processing',
        `Downloaded ${imagePaths.length} images`,
        62
      );

      // OCR each image (62% -> 85%)
      const ocrProvider = getOCRProvider();
      for (let i = 0; i < imagePaths.length; i++) {
        if (aborted()) return;
        const imagePath = imagePaths[i];
        const span = 85 - 62;
        const progress = 62 + Math.floor((i / imagePaths.length) * span);
        updateJobStatus(
          jobId,
          'processing',
          `OCR ${i + 1}/${imagePaths.length} (${ocrProvider.name})`,
          progress
        );

        try {
          const ocrResult = await ocrProvider.processImage(imagePath, i);
          const ocrOutputPath = path.join(
            ocrDir,
            `${String(i).padStart(4, '0')}.json`
          );
          fs.writeFileSync(ocrOutputPath, JSON.stringify(ocrResult, null, 2));
        } catch (error) {
          const msg =
            error instanceof Error ? error.message : 'Unknown OCR error';
          console.error(`OCR failed for image ${i}:`, msg);
        }
      }

      if (aborted()) return;

      // Translate (85% -> 99%)
      const translationProvider = getTranslationProvider();
      const ocrFiles = fs
        .readdirSync(ocrDir)
        .filter((f) => f.endsWith('.json'))
        .sort();

      for (let i = 0; i < ocrFiles.length; i++) {
        if (aborted()) return;
        const ocrFile = ocrFiles[i];
        const span = 99 - 85;
        const progress = 85 + Math.floor((i / Math.max(1, ocrFiles.length)) * span);

        updateJobStatus(
          jobId,
          'processing',
          `Translating ${i + 1}/${ocrFiles.length} (${translationProvider.name})`,
          progress
        );

        try {
          const ocrPath = path.join(ocrDir, ocrFile);
          const ocrData = JSON.parse(fs.readFileSync(ocrPath, 'utf-8'));

          let translatedText = '';
          if (ocrData.fullText) {
            translatedText = await translationProvider.translate(ocrData.fullText);
          }

          const translatedBlocks = [];
          for (const block of ocrData.texts || []) {
            const blockTranslation = await translationProvider.translate(block.text);
            translatedBlocks.push({
              ...block,
              translatedText: blockTranslation,
            });
          }

          const translationOutput = {
            imageIndex: ocrData.imageIndex,
            imagePath: ocrData.imagePath,
            originalText: ocrData.fullText,
            translatedText,
            textBlocks: translatedBlocks,
            translationProvider: translationProvider.name,
            timestamp: Date.now(),
          };

          fs.writeFileSync(
            path.join(translationsDir, ocrFile),
            JSON.stringify(translationOutput, null, 2)
          );
        } catch (error) {
          const msg =
            error instanceof Error ? error.message : 'Unknown translation error';
          console.error(`Translation failed for ${ocrFile}:`, msg);
        }
      }

      if (aborted()) return;

      updateJobStatus(
        jobId,
        'done',
        `Complete! Processed ${imagePaths.length} images`,
        100
      );
    } catch (error) {
      if (aborted()) return; // cancelJob already set the status
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      let userMessage = errorMessage;
      if (errorMessage.includes('CAPTCHA')) {
        userMessage = 'Site requires CAPTCHA verification. Please try manually.';
      } else if (
        errorMessage.includes('429') ||
        errorMessage.includes('Too Many Requests')
      ) {
        userMessage = 'Too many requests. Please try again later.';
      } else if (
        errorMessage.includes('403') ||
        errorMessage.includes('Forbidden')
      ) {
        userMessage = 'Access denied. The site may have blocked this request.';
      } else if (errorMessage.includes('404')) {
        userMessage = 'Page not found. Please check the URL.';
      } else if (errorMessage.toLowerCase().includes('no usable images')) {
        userMessage = errorMessage;
      } else if (errorMessage.includes('No images')) {
        userMessage = 'No images found on the page.';
      }

      updateJobStatus(jobId, 'error', userMessage, 0, errorMessage);
    }
  } finally {
    processingJobs.delete(jobId);
  }
}

/**
 * Process all queued jobs in the background.
 */
export async function processQueuedJobs(): Promise<number> {
  const { listAllJobs } = await import('@/lib/job-queue');
  const jobs = listAllJobs();
  const queuedJobs = jobs.filter((j) => j.status === 'queued');

  for (const job of queuedJobs) {
    await processJob(job.id);
  }

  return queuedJobs.length;
}

/**
 * Kick off a job in the background without awaiting it. Used by the POST
 * /api/jobs handler so submission returns immediately.
 */
export function startJobInBackground(jobId: string): void {
  // Fire and forget. Errors are caught inside processJob().
  void processJob(jobId).catch((err) => {
    console.error(`Background job ${jobId} crashed:`, err);
  });
}
