import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

export type JobStatus =
  | 'queued'
  | 'processing'
  | 'done'
  | 'error'
  | 'cancelled';

export interface Job {
  id: string;
  url: string;
  status: JobStatus;
  progress: number; // 0-100
  message: string; // Human-readable status message
  error?: string; // Error message if status === 'error'
  warning?: string; // Non-fatal warning shown alongside status
  extractor?: string; // Name of the extractor used for this job
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
  images?: string[]; // List of downloaded image filenames
}

const JOBS_DIR = path.join(process.cwd(), 'jobs');
const DOWNLOADS_DIR = path.join(process.cwd(), 'public', 'downloads');

// Ensure directories exist
function ensureDirectories() {
  if (!fs.existsSync(JOBS_DIR)) {
    fs.mkdirSync(JOBS_DIR, { recursive: true });
  }
  if (!fs.existsSync(DOWNLOADS_DIR)) {
    fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
  }
}

// Save job metadata to file
function saveJobMetadata(job: Job) {
  ensureDirectories();
  const jobPath = path.join(JOBS_DIR, `${job.id}.json`);
  fs.writeFileSync(jobPath, JSON.stringify(job, null, 2));
}

// Load job metadata from file
function loadJobMetadata(jobId: string): Job | null {
  ensureDirectories();
  const jobPath = path.join(JOBS_DIR, `${jobId}.json`);
  if (!fs.existsSync(jobPath)) {
    return null;
  }
  try {
    const data = fs.readFileSync(jobPath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

// Create a new job
export function createJob(url: string): Job {
  const job: Job = {
    id: uuidv4(),
    url,
    status: 'queued',
    progress: 0,
    message: 'Queued for processing',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    images: [],
  };
  saveJobMetadata(job);
  return job;
}

// Get job by ID
export function getJob(jobId: string): Job | null {
  return loadJobMetadata(jobId);
}

// Update job status
export function updateJobStatus(
  jobId: string,
  status: JobStatus,
  message: string,
  progress: number = 0,
  error?: string
) {
  const job = loadJobMetadata(jobId);
  if (!job) {
    return null;
  }
  job.status = status;
  job.message = message;
  job.progress = progress;
  job.updatedAt = Date.now();
  if (error) {
    job.error = error;
  }
  saveJobMetadata(job);
  return job;
}

// Patch arbitrary job fields (used for warnings, extractor name, etc.).
export function patchJob(jobId: string, patch: Partial<Job>) {
  const job = loadJobMetadata(jobId);
  if (!job) return null;
  Object.assign(job, patch, { updatedAt: Date.now() });
  saveJobMetadata(job);
  return job;
}

// Add image to job
export function addImageToJob(jobId: string, imagePath: string) {
  const job = loadJobMetadata(jobId);
  if (!job) {
    return null;
  }
  if (!job.images) {
    job.images = [];
  }
  job.images.push(imagePath);
  job.updatedAt = Date.now();
  saveJobMetadata(job);
  return job;
}

// List all jobs (for debugging/UI)
export function listAllJobs(): Job[] {
  ensureDirectories();
  try {
    const files = fs.readdirSync(JOBS_DIR);
    const jobs: Job[] = [];
    for (const file of files) {
      if (file.endsWith('.json')) {
        const jobId = file.replace('.json', '');
        const job = loadJobMetadata(jobId);
        if (job) {
          jobs.push(job);
        }
      }
    }
    // Return most recent first
    return jobs.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

// Delete job (cleanup)
export function deleteJob(jobId: string) {
  ensureDirectories();
  const jobPath = path.join(JOBS_DIR, `${jobId}.json`);
  const jobDir = path.join(DOWNLOADS_DIR, jobId);

  if (fs.existsSync(jobPath)) {
    fs.unlinkSync(jobPath);
  }

  if (fs.existsSync(jobDir)) {
    fs.rmSync(jobDir, { recursive: true, force: true });
  }

  return true;
}

// Get download directory for a job
export function getJobDownloadDir(jobId: string): string {
  const dir = path.join(DOWNLOADS_DIR, jobId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}
