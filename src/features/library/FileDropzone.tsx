import React, { useRef, useState } from 'react';
import { COPY } from '../../core/content/copy';
import { ALLOWED_EXTENSIONS } from '../../core/types/file';

interface FileDropzoneProps {
  disabled?: boolean;
  onFilesSelected: (files: FileList) => void;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({ disabled = false, onFilesSelected }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled || !e.dataTransfer.files.length) return;
    onFilesSelected(e.dataTransfer.files);
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={COPY.actions.addFiles}
      className={`athar-dropzone ${dragging ? 'is-dragging' : ''}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ALLOWED_EXTENSIONS.join(',')}
        className="sr-only"
        onChange={(e) => {
          if (e.target.files?.length) {
            onFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />
      <span className="athar-dropzone__label">{COPY.actions.addFiles}</span>
      <span className="athar-dropzone__sub">
        {COPY.library.acceptedFormats} · {COPY.library.maxFilesBadge}
      </span>
    </div>
  );
};