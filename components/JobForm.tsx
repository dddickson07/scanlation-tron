'use client';

import React, { useState } from 'react';

interface JobFormProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

export default function JobForm({ onSubmit, isLoading }: JobFormProps) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url.trim());
      setUrl('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="job-form">
      <h2 style={{ marginBottom: '16px' }}>Submit a Chapter</h2>
      <div className="form-group">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter chapter URL (e.g., https://example.com/manga/ch-1)"
          disabled={isLoading}
          required
        />
        <button type="submit" disabled={isLoading || !url.trim()}>
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Submitting...
            </>
          ) : (
            'Submit'
          )}
        </button>
      </div>
    </form>
  );
}
