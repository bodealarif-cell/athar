import React, { useEffect, useState } from 'react';
import { useStore } from '../../app/StoreProvider';
import { COPY } from '../../core/content/copy';
import { Modal } from '../../components/Modal';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';
import { Watermark } from './Watermark';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const {
    settings,
    models,
    connectionState,
    connectionError,
    updateApiKey,
    deleteApiKey,
    updateModelId,
    runConnectionTest,
    refreshModels,
  } = useStore();

  const [keyDraft, setKeyDraft] = useState(settings.apiKey);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [refreshingModels, setRefreshingModels] = useState(false);

  useEffect(() => {
    setKeyDraft(settings.apiKey);
  }, [settings.apiKey, open]);

  const handleSaveKey = () => {
    updateApiKey(keyDraft);
    setStatusNotice(COPY.settings.keySavedStatus);
    setTimeout(() => setStatusNotice(null), 2000);
  };

  const handleDeleteKey = () => {
    setKeyDraft('');
    deleteApiKey();
    setStatusNotice(COPY.settings.keyDeletedStatus);
    setTimeout(() => setStatusNotice(null), 2000);
  };

  const handleRefreshModels = async () => {
    setRefreshingModels(true);
    try {
      await refreshModels();
    } catch {
      // ignore
    } finally {
      setRefreshingModels(false);
    }
  };

  return (
    <Modal open={open} title={COPY.settings.title} onClose={onClose}>
      <div className="athar-settings-form">
        <div className="athar-field">
          <label htmlFor="athar-api-key" className="athar-field__label">
            {COPY.settings.apiKeyLabel}
          </label>
          <input
            id="athar-api-key"
            type="password"
            autoComplete="off"
            className="athar-input athar-input--ltr"
            placeholder={COPY.settings.apiKeyPlaceholder}
            value={keyDraft}
            onChange={(e) => {
              const val = e.target.value;
              setKeyDraft(val);
              updateApiKey(val);
            }}
          />
          <p className="athar-field__hint">{COPY.settings.apiKeySavedHint}</p>
        </div>

        <div className="athar-settings__row">
          <div className="athar-file-item__actions">
            <Button variant="primary" size="sm" onClick={handleSaveKey}>
              {COPY.actions.save}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!keyDraft.trim() || connectionState === 'testing'}
              onClick={() => void runConnectionTest()}
            >
              {COPY.actions.testConnection}
            </Button>
            {settings.apiKey && (
              <Button variant="danger" size="sm" onClick={handleDeleteKey}>
                {COPY.actions.deleteKey}
              </Button>
            )}
          </div>

          <StatusBadge
            tone={connectionState}
            label={COPY.settings.connectionStates[connectionState]}
          />
        </div>

        {statusNotice && <div className="athar-composer__hint">{statusNotice}</div>}
        {connectionError && <div className="athar-file-item__error">{connectionError}</div>}

        <div className="athar-field">
          <div className="athar-settings__row">
            <label htmlFor="athar-model-select" className="athar-field__label">
              {COPY.settings.modelLabel}
            </label>
            <Button
              variant="ghost"
              size="sm"
              disabled={!settings.apiKey.trim() || refreshingModels}
              onClick={() => void handleRefreshModels()}
            >
              {COPY.actions.refreshModels}
            </Button>
          </div>
          <select
            id="athar-model-select"
            className="athar-select athar-input--ltr"
            value={settings.modelId}
            onChange={(e) => updateModelId(e.target.value)}
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName} ({m.id})
              </option>
            ))}
          </select>
        </div>

        <Watermark />
      </div>
    </Modal>
  );
};