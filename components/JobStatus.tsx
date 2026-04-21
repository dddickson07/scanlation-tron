'use client';

import React, { useState, useEffect } from 'react';

interface JobStatusProps {
  jobId: string;
  warning?: string;
}

interface JobData {
  jobId: string;
  status: string;
  progress: number;
  message: string;
  error?: string;
  warning?: string;
  extractor?: string;
  createdAt: number;
  updatedAt: number;
  images: string[];
}

export default function JobStatus({ jobId, warning }: JobStatusProps) {
  const [job, setJob] = useState<JobData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  // Poll for job status. Stops polling once the job reaches a terminal state.
  useEffect(() => {
    let cancelled = false;
    let interval: ReturnType<typeof setInterval> | null = null;

    const fetchJobStatus = async () => {
      try {
        const response = await fetch(`/api/jobs/${jobId}`);
        const data = await response.json();

        if (cancelled) return;

        if (response.ok) {
          setJob(data);
          setError(null);
          if (
            data.status === 'done' ||
            data.status === 'error' ||
            data.status === 'cancelled'
          ) {
            if (interval) clearInterval(interval);
          }
        } else {
          setError(data.error || 'Failed to fetch job status');
        }
      } catch (err) {
        if (!cancelled) setError('Network error while fetching job status');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchJobStatus();
    interval = setInterval(fetchJobStatus, 1500);

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
    };
  }, [jobId]);

  const handleCancel = async () => {
    if (cancelling) return;
    setCancelling(true);
    try {
      await fetch(`/api/jobs/${jobId}/cancel`, { method: 'POST' });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="job-status">
        <p>
          <span className="loading-spinner"></span>
          Loading job status...
        </p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-status">
        <div className="error-message">{error || 'Job not found'}</div>
      </div>
    );
  }

  const isTerminal =
    job.status === 'done' ||
    job.status === 'error' ||
    job.status === 'cancelled';
  const statusColor: { [key: string]: string } = {
    queued: '#e2e3e5',
    processing: '#d1ecf1',
    done: '#d4edda',
    error: '#f8d7da',
    cancelled: '#e2e3e5',
  };
  const liveWarning = job.warning || warning;

  return (
    <div className="job-status">
      <h3 style={{ marginBottom: '16px' }}>Job Status</h3>

      {liveWarning && (
        <div style={{ backgroundColor: '#fff3cd', padding: '12px', borderRadius: '4px', marginBottom: '12px' }}>
          <strong>Warning:</strong> {liveWarning}
        </div>
      )}

      <div className="status-badge" style={{ backgroundColor: statusColor[job.status] }}>
        {job.status.toUpperCase()}
      </div>

      {job.extractor && (
        <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
          Extractor: <code>{job.extractor}</code>
        </p>
      )}

      <p style={{ marginBottom: '12px' }}>
        <strong>Message:</strong> {job.message}
      </p>

      {!isTerminal && (
        <button
          onClick={handleCancel}
          disabled={cancelling}
          style={{
            padding: '6px 12px',
            backgroundColor: '#f8d7da',
            border: '1px solid #f5c6cb',
            borderRadius: '4px',
            cursor: cancelling ? 'not-allowed' : 'pointer',
            marginBottom: '12px',
            fontSize: '13px',
          }}
        >
          {cancelling ? 'Cancelling...' : 'Cancel job'}
        </button>
      )}

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${job.progress}%` }}
        >
          {job.progress}%
        </div>
      </div>

      {job.error && (
        <div className="error-message" style={{ marginTop: '12px' }}>
          <strong>Error:</strong> {job.error}
        </div>
      )}

      {job.images && job.images.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <h4>Downloaded Images ({job.images.length})</h4>
          <ul style={{ marginTop: '8px' }}>
            {job.images.map((img, idx) => (
              <li key={idx} style={{ fontSize: '14px', color: '#666' }}>
                {img}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isTerminal && (
        <div style={{ marginTop: '16px' }}>
          {job.status === 'done' && (
            <a
              href={`/jobs/${jobId}`}
              style={{
                display: 'inline-block',
                padding: '10px 20px',
                backgroundColor: '#2196f3',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                marginBottom: '12px',
                marginRight: '8px',
                fontSize: '14px',
              }}
            >
              View Results
            </a>
          )}
          <p style={{ fontSize: '12px', color: '#999' }}>
            Job ID: {jobId}
          </p>
        </div>
      )}
    </div>
  );
}
