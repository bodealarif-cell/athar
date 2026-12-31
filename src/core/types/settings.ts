export type ConnectionState = 'idle' | 'testing' | 'connected' | 'error';

export interface GeminiModelInfo {
  id: string;
  displayName: string;
  description?: string;
}

export interface AtharSettings {
  apiKey: string;
  modelId: string;
}