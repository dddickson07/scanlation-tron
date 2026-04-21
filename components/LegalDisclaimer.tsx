'use client';

import React from 'react';

interface LegalDisclaimerProps {
  onAccept: () => void;
}

export default function LegalDisclaimer({ onAccept }: LegalDisclaimerProps) {
  return (
    <div style={{ margin: '20px 0' }}>
      <div className="legal-disclaimer">
        <strong>LEGAL DISCLAIMER - READ BEFORE USE</strong>
        <p style={{ marginTop: '12px', marginBottom: '12px' }}>
          ScanlationTron is a general-purpose tool for downloading and processing
          images. <strong>You are solely responsible</strong> for ensuring that your
          use complies with:
        </p>
        <ul style={{ marginLeft: '20px', marginBottom: '12px' }}>
          <li>Local copyright laws and international agreements (DMCA, WIPO, etc.)</li>
          <li>
            Terms of Service of any websites you access (read their terms before using this tool)
          </li>
          <li>Fair use / fair dealing doctrine in your jurisdiction</li>
          <li>
            Applicable licensing agreements (many manga/manhwa are licensed for specific regions)
          </li>
        </ul>
        <p style={{ marginBottom: '12px' }}>
          This tool does not bypass authentication, encryption, or access controls.
          Misuse may violate anti-circumvention laws. Use at your own risk.
        </p>
        <button
          onClick={onAccept}
          style={{
            padding: '10px 20px',
            backgroundColor: '#d39e00',
            color: '#000',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          I Understand and Accept
        </button>
      </div>
    </div>
  );
}
