import { GeminiModelInfo } from '../types/settings';
import { GEMINI_API_BASE, buildHeaders } from './client';
import { GeminiApiError, parseErrorResponse } from './errors';
import { COPY } from '../content/copy';

export const DEFAULT_MODEL_ID = 'gemini-2.5-flash';

export const FALLBACK_MODELS: GeminiModelInfo[] = [
  { id: 'gemini-helium', displayName: 'Gemini Helium' },
  { id: 'gemini-4-neon', displayName: 'Gemini 4 Neon' },
  { id: 'gemini-4-carbon', displayName: 'Gemini 4 Carbon' },
  { id: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash' },
  { id: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro' },
];

interface RawModel {
  name?: string;
  displayName?: string;
  description?: string;
  supportedGenerationMethods?: string[];
}

const EXCLUDED_KEYWORDS = [
  'embedding',
  'aqa',
  'imagen',
  'veo',
  'tts',
  'native-audio',
  'robotics',
  'computer-use',
];

export async function fetchAvailableModels(apiKey: string): Promise<GeminiModelInfo[]> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) return FALLBACK_MODELS;

  let res: Response;
  try {
    res = await fetch(`${GEMINI_API_BASE}/models?pageSize=100`, {
      method: 'GET',
      headers: buildHeaders(cleanKey),
    });
  } catch {
    throw new GeminiApiError(COPY.errors.networkError, 0);
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const data = (await res.json()) as { models?: RawModel[] };
  const rawModels = data.models ?? [];

  const filtered = rawModels
    .filter((m) => {
      const id = (m.name ?? '').replace(/^models\//, '').toLowerCase();
      const methods = m.supportedGenerationMethods ?? [];
      if (!methods.includes('generateContent')) return false;
      if (!id.includes('gemini')) return false;
      return !EXCLUDED_KEYWORDS.some((kw) => id.includes(kw));
    })
    .map((m) => ({
      id: (m.name ?? '').replace(/^models\//, ''),
      displayName: m.displayName || (m.name ?? '').replace(/^models\//, ''),
      description: m.description,
    }));

  return filtered.length > 0 ? filtered : FALLBACK_MODELS;
}