import React, { useState } from 'react';
import { useStore } from '../../app/StoreProvider';
import { StudyMode } from '../../core/types/chat';
import { COPY } from '../../core/content/copy';
import { GlassPanel } from '../../components/GlassPanel';
import { Button } from '../../components/Button';
import { QuickModesBar } from './QuickModesBar';

export const ChatComposer: React.FC = () => {
  const { settings, files, isStreaming, sendMessage, stopStreaming } = useStore();
  const [text, setText] = useState('');
  const [mode, setMode] = useState<StudyMode | undefined>(undefined);

  const hasApiKey = settings.apiKey.trim().length > 0;
  const activeCount = files.filter((f) => f.enabled && f.status === 'ready').length;
  const canSend = hasApiKey && activeCount > 0 && text.trim().length > 0 && !isStreaming;

  const submit = async () => {
    if (!canSend) return;
    const payload = text;
    const currentMode = mode;
    setText('');
    await sendMessage(payload, currentMode);
  };

  let statusText = `${activeCount} ${COPY.chat.activeFilesIndicator}`;
  let isWarn = false;
  if (!hasApiKey) {
    statusText = COPY.chat.noApiKeyWarning;
    isWarn = true;
  } else if (activeCount === 0) {
    statusText = COPY.chat.noActiveFilesWarning;
    isWarn = true;
  }

  return (
    <div className="athar-composer-dock">
      <QuickModesBar
        selectedMode={mode}
        onSelect={(nextMode) => {
          setMode(nextMode);
          if (nextMode && !text.trim()) {
            setText(COPY.studyModes[nextMode]);
          }
        }}
      />

      <GlassPanel elevated className="athar-composer">
        <textarea
          className="athar-composer__textarea"
          rows={2}
          dir="auto"
          value={text}
          placeholder={COPY.chat.inputPlaceholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
        />
        <div className="athar-composer__footer">
          <span className={`athar-composer__hint ${isWarn ? 'is-warn' : ''}`}>
            {statusText}
          </span>
          <div className="athar-composer__actions">
            {isStreaming ? (
              <Button variant="danger" size="sm" onClick={stopStreaming}>
                {COPY.actions.stop}
              </Button>
            ) : (
              <Button variant="primary" size="sm" disabled={!canSend} onClick={() => void submit()}>
                {COPY.actions.send}
              </Button>
            )}
          </div>
        </div>
      </GlassPanel>
    </div>
  );
};