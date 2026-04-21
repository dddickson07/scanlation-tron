'use client';

import React, { useState, useEffect } from 'react';

interface JobListItem {
  id: string;
  url: string;
  status: string;
  createdAt: number;
}

export default function JobHistory() {
  const [jobs, setJobs] = useState<JobListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch('/api/jobs');
        const data = await response.json();
        if (response.ok && data.jobs) {
          setJobs(data.jobs.slice(0, 10)); // Show last 10
        }
      } catch (err) {
        console.error('Failed to fetch jobs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();

    // Refresh every 5 seconds
    const interval = setInterval(fetchJobs, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="job-history">
        <h3>Recent Jobs</h3>
        <p style={{ color: '#999' }}>Loading...</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="job-history">
        <h3>Recent Jobs</h3>
        <p style={{ color: '#999' }}>No jobs yet. Submit one above to get started!</p>
      </div>
    );
  }

  return (
    <div className="job-history">
      <h3>Recent Jobs</h3>
      {jobs.map((job) => (
        <div key={job.id} className="job-item">
          <div className="job-item-meta">
            <div className="job-item-url" title={job.url}>
              {job.url}
            </div>
            <div className="job-item-time">
              {new Date(job.createdAt).toLocaleString()} • Status:{' '}
              <strong>{job.status}</strong>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
