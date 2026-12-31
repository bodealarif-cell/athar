import React from 'react';
import { AtharFile } from '../../core/types/file';
import { COPY } from '../../core/content/copy';
import { Toggle } from '../../components/Toggle';
import { StatusBadge } from '../../components/StatusBadge';
import { Button } from '../../components/Button';

interface FileItemProps {
  file: AtharFile;
  onToggle: (id: string) => void;
  onReupload: (id: string) => void;
  onDelete: (id: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const FileItem: React.FC<FileItemProps> = ({ file, onToggle, onReupload, onDelete }) => {
  const statusLabel = COPY.library.status[file.status];
  const typeLabel = file.category.toUpperCase();

  return (
    <div className={`athar-file-item ${file.enabled ? 'is-enabled' : ''}`}>
      <div className="athar-file-item__top">
        <div className="athar-file-item__info">
          <div className="athar-file-item__name" title={file.name}>
            {file.name}
          </div>
          <div className="athar-file-item__meta">
            <span>{typeLabel}</span>
            <span>·</span>
            <span>{formatBytes(file.size)}</span>
          </div>
        </div>
        <Toggle
          checked={file.enabled}
          disabled={file.status !== 'ready'}
          ariaLabel={`${COPY.library.toggleAria}: ${file.name}`}
          onChange={() => onToggle(file.id)}
        />
      </div>

      <div className="athar-file-item__bottom">
        <StatusBadge tone={file.status} label={statusLabel} />
        <div className="athar-file-item__actions">
          {(file.status === 'expired' || file.status === 'error') && file.category !== 'text' && (
            <Button variant="ghost" size="sm" onClick={() => onReupload(file.id)}>
              {COPY.actions.reupload}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => onDelete(file.id)}>
            {COPY.actions.delete}
          </Button>
        </div>
      </div>

      {file.errorMessage && <div className="athar-file-item__error">{file.errorMessage}</div>}
    </div>
  );
};