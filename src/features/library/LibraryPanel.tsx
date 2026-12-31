import React from 'react';
import { useStore } from '../../app/StoreProvider';
import { COPY } from '../../core/content/copy';
import { MAX_FILES_COUNT } from '../../core/types/file';
import { Button } from '../../components/Button';
import { FileDropzone } from './FileDropzone';
import { FileItem } from './FileItem';

interface LibraryPanelProps {
  onCloseDrawer?: () => void;
}

export const LibraryPanel: React.FC<LibraryPanelProps> = ({ onCloseDrawer }) => {
  const {
    files,
    libraryError,
    addFiles,
    reuploadFile,
    removeFile,
    toggleFile,
    setAllFilesEnabled,
    clearLibraryError,
  } = useStore();

  const activeCount = files.filter((f) => f.enabled && f.status === 'ready').length;
  const readyCount = files.filter((f) => f.status === 'ready').length;

  return (
    <div className="athar-library">
      <div className="athar-library__header">
        <div className="athar-library__title-row">
          <h2 className="athar-library__title">{COPY.library.title}</h2>
          <span className="athar-library__count">
            {files.length}/{MAX_FILES_COUNT}
          </span>
        </div>
        {onCloseDrawer && (
          <Button variant="ghost" size="sm" onClick={onCloseDrawer}>
            {COPY.nav.close}
          </Button>
        )}
      </div>

      <FileDropzone
        disabled={files.length >= MAX_FILES_COUNT}
        onFilesSelected={(list) => void addFiles(list)}
      />

      {libraryError && (
        <div className="athar-library__error" role="alert" onClick={clearLibraryError}>
          {libraryError}
        </div>
      )}

      {readyCount > 0 && (
        <div className="athar-library__bulk">
          <span className="athar-composer__hint">
            {activeCount} {COPY.library.activeCountLabel}
          </span>
          <div className="athar-file-item__actions">
            <Button variant="ghost" size="sm" onClick={() => setAllFilesEnabled(true)}>
              {COPY.actions.selectAll}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setAllFilesEnabled(false)}>
              {COPY.actions.deselectAll}
            </Button>
          </div>
        </div>
      )}

      <div className="athar-library__list">
        {files.length === 0 ? (
          <div className="athar-library__empty">
            <div>{COPY.library.emptyLabel}</div>
            {COPY.customSlots.libraryEmptyHint && <div>{COPY.customSlots.libraryEmptyHint}</div>}
          </div>
        ) : (
          files.map((file) => (
            <FileItem
              key={file.id}
              file={file}
              onToggle={toggleFile}
              onReupload={(id) => void reuploadFile(id)}
              onDelete={(id) => void removeFile(id)}
            />
          ))
        )}
      </div>
    </div>
  );
};