import { GeminiApiError, parseErrorResponse } from './errors';
import { COPY } from '../content/copy';

export const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
export const GEMINI_UPLOAD_BASE = 'https://generativelanguage.googleapis.com/upload/v1beta';

export function buildHeaders(apiKey: string, extra?: Record<string, string>): HeadersInit {
  return {
    'x-goog-api-key': apiKey.trim(),
    ...extra,
  };
}

export async function testApiKey(apiKey: string): Promise<void> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new GeminiApiError(COPY.errors.invalidKey, 401);
  }

  let res: Response;
  try {
    res = await fetch(`${GEMINI_API_BASE}/models?pageSize=1`, {
      method: 'GET',
      headers: buildHeaders(cleanKey),
    });
  } catch {
    throw new GeminiApiError(COPY.errors.networkError, 0);
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
}