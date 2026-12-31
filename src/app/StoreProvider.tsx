import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AtharFile, ALLOWED_MIME_TYPES, FileCategory, MAX_FILES_COUNT } from '../core/types/file';
import { ChatMessage, StudyMode } from '../core/types/chat';
import { AtharSettings, ConnectionState, GeminiModelInfo } from '../core/types/settings';
import { STORAGE_KEYS } from '../core/storage/keys';
import { localStore } from '../core/storage/localStore';
import { blobStore } from '../core/storage/blobStore';
import { COPY } from '../core/content/copy';
import { testApiKey } from '../core/gemini/client';
import { DEFAULT_MODEL_ID, FALLBACK_MODELS, fetchAvailableModels } from '../core/gemini/models';
import { deleteGeminiFile, isFileExpired, uploadFileToGemini } from '../core/gemini/files';
import { streamStudyResponse } from '../core/gemini/stream';
import { GeminiApiError } from '../core/gemini/errors';

interface StoreContextValue {
  settings: AtharSettings;
  models: GeminiModelInfo[];
  connectionState: ConnectionState;
  connectionError: string | null;
  files: AtharFile[];
  libraryError: string | null;
  messages: ChatMessage[];
  isStreaming: boolean;
  updateApiKey: (key: string) => void;
  deleteApiKey: () => void;
  updateModelId: (modelId: string) => void;
  runConnectionTest: () => Promise<void>;
  refreshModels: () => Promise<void>;
  addFiles: (fileList: FileList | File[]) => Promise<void>;
  reuploadFile: (id: string) => Promise<void>;
  removeFile: (id: string) => Promise<void>;
  toggleFile: (id: string) => void;
  setAllFilesEnabled: (enabled: boolean) => void;
  clearLibraryError: () => void;
  sendMessage: (promptText: string, mode?: StudyMode) => Promise<void>;
  stopStreaming: () => void;
  clearChat: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function detectCategoryAndMime(file: File): { category: FileCategory; mimeType: string } | null {
  const lower = file.name.toLowerCase();
  if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
    return { category: 'pdf', mimeType: 'application/pdf' };
  }
  if (file.type === 'image/png' || lower.endsWith('.png')) {
    return { category: 'image', mimeType: 'image/png' };
  }
  if (file.type === 'image/jpeg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
    return { category: 'image', mimeType: 'image/jpeg' };
  }
  if (file.type === 'image/webp' || lower.endsWith('.webp')) {
    return { category: 'image', mimeType: 'image/webp' };
  }
  if (file.type === 'text/markdown' || lower.endsWith('.md')) {
    return { category: 'text', mimeType: 'text/markdown' };
  }
  if (file.type === 'text/plain' || lower.endsWith('.txt') || ALLOWED_MIME_TYPES.has(file.type)) {
    return { category: 'text', mimeType: 'text/plain' };
  }
  return null;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AtharSettings>(() =>
    localStore.get<AtharSettings>(STORAGE_KEYS.SETTINGS, {
      apiKey: '',
      modelId: DEFAULT_MODEL_ID,
    }),
  );

  const [models, setModels] = useState<GeminiModelInfo[]>(() =>
    localStore.get<GeminiModelInfo[]>(STORAGE_KEYS.AVAILABLE_MODELS, FALLBACK_MODELS),
  );

  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const [files, setFiles] = useState<AtharFile[]>(() => {
    const saved = localStore.get<AtharFile[]>(STORAGE_KEYS.FILES, []);
    return saved.map((f) => {
      if (f.status === 'uploading' || f.status === 'processing') {
        return { ...f, status: 'error', enabled: false, errorMessage: COPY.errors.uploadFailed };
      }
      if (f.category !== 'text' && f.status === 'ready' && isFileExpired(f.expirationTime)) {
        return { ...f, status: 'expired', enabled: false };
      }
      return f;
    });
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStore.get<ChatMessage[]>(STORAGE_KEYS.CHAT_MESSAGES, []);
    return saved.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m));
  });

  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    localStore.set(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  useEffect(() => {
    localStore.set(STORAGE_KEYS.FILES, files);
  }, [files]);

  useEffect(() => {
    localStore.set(STORAGE_KEYS.AVAILABLE_MODELS, models);
  }, [models]);

  useEffect(() => {
    if (!isStreaming) {
      localStore.set(STORAGE_KEYS.CHAT_MESSAGES, messages);
    }
  }, [messages, isStreaming]);

  const updateApiKey = useCallback((apiKey: string) => {
    setSettings((prev) => ({ ...prev, apiKey: apiKey.trim() }));
    setConnectionState('idle');
    setConnectionError(null);
  }, []);

  const deleteApiKey = useCallback(() => {
    setSettings((prev) => ({ ...prev, apiKey: '' }));
    setConnectionState('idle');
    setConnectionError(null);
  }, []);

  const updateModelId = useCallback((modelId: string) => {
    setSettings((prev) => ({ ...prev, modelId }));
  }, []);

  const refreshModels = useCallback(async () => {
    if (!settings.apiKey.trim()) {
      setModels(FALLBACK_MODELS);
      return;
    }
    const fetched = await fetchAvailableModels(settings.apiKey);
    setModels(fetched);
    setSettings((prev) => {
      const exists = fetched.some((m) => m.id === prev.modelId);
      return exists ? prev : { ...prev, modelId: fetched[0]?.id ?? DEFAULT_MODEL_ID };
    });
  }, [settings.apiKey]);

  const runConnectionTest = useCallback(async () => {
    setConnectionState('testing');
    setConnectionError(null);
    try {
      await testApiKey(settings.apiKey);
      const fetched = await fetchAvailableModels(settings.apiKey);
      setModels(fetched);
      setSettings((prev) => {
        const exists = fetched.some((m) => m.id === prev.modelId);
        return exists ? prev : { ...prev, modelId: fetched[0]?.id ?? DEFAULT_MODEL_ID };
      });
      setConnectionState('connected');
    } catch (err) {
      setConnectionState('error');
      setConnectionError(err instanceof Error ? err.message : COPY.errors.unknownError);
    }
  }, [settings.apiKey]);

  const uploadRemoteItem = useCallback(
    async (id: string, blob: Blob, name: string, mimeType: string, apiKey: string) => {
      if (!apiKey.trim()) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? { ...f, status: 'error', enabled: false, errorMessage: COPY.library.errors.missingApiKey }
              : f,
          ),
        );
        return;
      }

      try {
        const uploaded = await uploadFileToGemini(apiKey, blob, name, mimeType, (state) => {
          setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: state } : f)));
        });

        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? {
                  ...f,
                  status: 'ready',
                  enabled: true,
                  remoteName: uploaded.remoteName,
                  fileUri: uploaded.fileUri,
                  expirationTime: uploaded.expirationTime,
                  errorMessage: undefined,
                }
              : f,
          ),
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : COPY.errors.uploadFailed;
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, status: 'error', enabled: false, errorMessage: msg } : f,
          ),
        );
      }
    },
    [],
  );

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setLibraryError(null);
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;

      const remainingSlots = MAX_FILES_COUNT - files.length;
      if (remainingSlots <= 0) {
        setLibraryError(COPY.library.errors.maxFilesReached);
        return;
      }

      const accepted = incoming.slice(0, remainingSlots);
      if (incoming.length > remainingSlots) {
        setLibraryError(COPY.library.errors.maxFilesReached);
      }

      for (const file of accepted) {
        const detected = detectCategoryAndMime(file);
        if (!detected) {
          setLibraryError(COPY.library.errors.unsupportedType);
          continue;
        }

        const id = crypto.randomUUID();
        if (detected.category === 'text') {
          try {
            const textContent = await file.text();
            const record: AtharFile = {
              id,
              name: file.name,
              size: file.size,
              mimeType: detected.mimeType,
              category: 'text',
              status: 'ready',
              enabled: true,
              addedAt: Date.now(),
              textContent,
            };
            setFiles((prev) => [...prev, record]);
          } catch {
            setLibraryError(COPY.errors.unknownError);
          }
          continue;
        }

        await blobStore.put(id, file);
        const record: AtharFile = {
          id,
          name: file.name,
          size: file.size,
          mimeType: detected.mimeType,
          category: detected.category,
          status: settings.apiKey.trim() ? 'uploading' : 'error',
          enabled: false,
          addedAt: Date.now(),
          errorMessage: settings.apiKey.trim() ? undefined : COPY.library.errors.missingApiKey,
        };
        setFiles((prev) => [...prev, record]);

        if (settings.apiKey.trim()) {
          void uploadRemoteItem(id, file, file.name, detected.mimeType, settings.apiKey);
        }
      }
    },
    [files.length, settings.apiKey, uploadRemoteItem],
  );

  const reuploadFile = useCallback(
    async (id: string) => {
      setLibraryError(null);
      const target = files.find((f) => f.id === id);
      if (!target || target.category === 'text') return;

      const blob = await blobStore.get(id);
      if (!blob) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? { ...f, status: 'error', errorMessage: COPY.library.errors.blobUnavailable }
              : f,
          ),
        );
        return;
      }

      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: 'uploading', errorMessage: undefined } : f)),
      );
      await uploadRemoteItem(id, blob, target.name, target.mimeType, settings.apiKey);
    },
    [files, settings.apiKey, uploadRemoteItem],
  );

  const removeFile = useCallback(
    async (id: string) => {
      const target = files.find((f) => f.id === id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      await blobStore.remove(id);
      if (target?.remoteName) {
        await deleteGeminiFile(settings.apiKey, target.remoteName);
      }
    },
    [files, settings.apiKey],
  );

  const toggleFile = useCallback((id: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id && f.status === 'ready' ? { ...f, enabled: !f.enabled } : f)),
    );
  }, []);

  const setAllFilesEnabled = useCallback((enabled: boolean) => {
    setFiles((prev) =>
      prev.map((f) => (f.status === 'ready' ? { ...f, enabled } : f)),
    );
  }, []);

  const clearLibraryError = useCallback(() => setLibraryError(null), []);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
    );
  }, []);

  const clearChat = useCallback(() => {
    if (isStreaming) stopStreaming();
    setMessages([]);
    localStore.remove(STORAGE_KEYS.CHAT_MESSAGES);
  }, [isStreaming, stopStreaming]);

  const sendMessage = useCallback(
    async (promptText: string, mode?: StudyMode) => {
      const trimmed = promptText.trim();
      if (!trimmed || isStreaming) return;
      if (!settings.apiKey.trim()) return;

      const enabledFiles = files.filter((f) => f.enabled && f.status === 'ready');
      if (enabledFiles.length === 0) return;

      const expiredIds = new Set(
        enabledFiles
          .filter((f) => f.category !== 'text' && isFileExpired(f.expirationTime))
          .map((f) => f.id),
      );

      if (expiredIds.size > 0) {
        setFiles((prev) =>
          prev.map((f) =>
            expiredIds.has(f.id) ? { ...f, status: 'expired', enabled: false } : f,
          ),
        );
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: 'model',
            content: '',
            createdAt: Date.now(),
            error: COPY.errors.fileExpired,
          },
        ]);
        return;
      }

      const activeNames = enabledFiles.map((f) => f.name);
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: trimmed,
        createdAt: Date.now(),
        mode,
        activeFileNames: activeNames,
      };

      const assistantId = crypto.randomUUID();
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: 'model',
        content: '',
        createdAt: Date.now(),
        activeFileNames: activeNames,
        isStreaming: true,
      };

      const historySnapshot = [...messages];
      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamStudyResponse({
          apiKey: settings.apiKey,
          modelId: settings.modelId,
          activeFiles: enabledFiles,
          history: historySnapshot,
          promptText: trimmed,
          mode,
          signal: controller.signal,
          onChunk: (delta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + delta } : m,
              ),
            );
          },
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          // stopped by user
        } else {
          const errorText = err instanceof Error ? err.message : COPY.errors.unknownError;
          if (err instanceof GeminiApiError && (err.status === 404 || err.status === 410)) {
            setFiles((prev) =>
              prev.map((f) =>
                enabledFiles.some((ef) => ef.id === f.id && f.category !== 'text')
                  ? { ...f, status: 'expired', enabled: false }
                  : f,
              ),
            );
          }
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, error: errorText } : m)),
          );
        }
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, isStreaming: false } : m)),
        );
      }
    },
    [files, isStreaming, messages, settings.apiKey, settings.modelId],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      settings,
      models,
      connectionState,
      connectionError,
      files,
      libraryError,
      messages,
      isStreaming,
      updateApiKey,
      deleteApiKey,
      updateModelId,
      runConnectionTest,
      refreshModels,
      addFiles,
      reuploadFile,
      removeFile,
      toggleFile,
      setAllFilesEnabled,
      clearLibraryError,
      sendMessage,
      stopStreaming,
      clearChat,
    }),
    [
      settings,
      models,
      connectionState,
      connectionError,
      files,
      libraryError,
      messages,
      isStreaming,
      updateApiKey,
      deleteApiKey,
      updateModelId,
      runConnectionTest,
      refreshModels,
      addFiles,
      reuploadFile,
      removeFile,
      toggleFile,
      setAllFilesEnabled,
      clearLibraryError,
      sendMessage,
      stopStreaming,
      clearChat,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}