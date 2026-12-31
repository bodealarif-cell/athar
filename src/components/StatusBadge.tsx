import React from 'react';

interface StatusBadgeProps {
  tone: 'ready' | 'uploading' | 'processing' | 'expired' | 'error' | 'connected' | 'testing' | 'idle';
  label: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label }) => {
  return <span className={`athar-badge athar-badge--${tone}`}>{label}</span>;
};