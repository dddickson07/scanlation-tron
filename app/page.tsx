'use client';

import React, { useState, useEffect } from 'react';
import JobForm from '@/components/JobForm';
import JobStatus from '@/components/JobStatus';
import JobHistory from '@/components/JobHistory';
import LegalDisclaimer from '@/components/LegalDisclaimer';

interface JobState {
  jobId?: string;
  status?: string;
  error?: string;
  warning?: string;
  isSubmitting: boolean;
}

export default function Home() {
  const [jobState, setJobState] = useState<JobState>({ isSubmitting: false });
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  // Check if user has accepted disclaimer
  useEffect(() => {
    const accepted = localStorage.getItem('scanlation-disclaimer-accepted');
    if (accepted === 'true') {
      setDisclaimerAccepted(true);
    }
  }, []);

  const handleAcceptDisclaimer = () => {
    localStorage.setItem('scanlation-disclaimer-accepted', 'true');
    setDisclaimerAccepted(true);
  };

  const handleJobSubmit = async (url: string) => {
    setJobState({ isSubmitting: true });

    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        setJobState({
          error: data.error || 'Failed to submit job',
          isSubmitting: false,
        });
        return;
      }

      setJobState({
        jobId: data.jobId,
        status: data.status,
        warning: data.warning,
        isSubmitting: false,
      });
      // Processing starts automatically server-side; the client just polls.
    } catch (err) {
      setJobState({
        error: 'Network error. Please try again.',
        isSubmitting: false,
      });
    }
  };

  return (
    <main>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
          ScanlationTron
        </h1>
        <p style={{ fontSize: '16px', color: '#666' }}>
          Download, OCR, and translate manga/manhwa chapters
        </p>
      </header>

      {!disclaimerAccepted && (
        <LegalDisclaimer onAccept={handleAcceptDisclaimer} />
      )}

      {disclaimerAccepted && (
        <>
          <JobForm
            onSubmit={handleJobSubmit}
            isLoading={jobState.isSubmitting}
          />

          {jobState.error && (
            <div className="job-status">
              <div className="error-message">{jobState.error}</div>
            </div>
          )}

          {jobState.jobId && (
            <JobStatus jobId={jobState.jobId} warning={jobState.warning} />
          )}

          <JobHistory />
        </>
      )}
    </main>
  );
}
