import React from 'react';

const STATUS_STYLE = {
  successful: { bg: '#166534', label: 'Successful' },
  operational: { bg: '#166534', label: 'Operational' },
  'mission-accomplished': { bg: '#1e40af', label: 'Accomplished' },
  completed: { bg: '#1e40af', label: 'Completed' },
  unsuccessful: { bg: '#991b1b', label: 'Unsuccessful' },
  failed: { bg: '#991b1b', label: 'Failed' },
  unknown: { bg: '#475569', label: 'Unknown' },
};

export default function StatusBadge({ value }) {
  const key = String(value || 'unknown')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  const style = STATUS_STYLE[key] || { bg: '#92400e', label: value || 'Recorded' };
  return (
    <span className="status-pill" style={{ backgroundColor: style.bg }}>
      {style.label}
    </span>
  );
}
