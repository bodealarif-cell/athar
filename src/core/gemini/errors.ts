import { COPY } from '../content/copy';

export class GeminiApiError extends Error {
  public readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'GeminiApiError';
    this.status = status;
  }
}

export function mapGeminiError(status: number, rawMessage?: string): string {
  const lower = (rawMessage ?? '').toLowerCase();

  if (status === 400 && (lower.includes('api key') || lower.includes('api_key'))) {
    return COPY.errors.invalidKey;
  }
  if (status === 401 || status === 403) {
    return COPY.errors.invalidKey;
  }
  if (status === 429 || lower.includes('quota') || lower.includes('resource_exhausted')) {
    return COPY.errors.quotaExceeded;
  }
  if (status === 404 || status === 410 || (lower.includes('file') && lower.includes('not found'))) {
    return COPY.errors.fileExpired;
  }
  if (status === 0) {
    return COPY.errors.networkError;
  }
  return rawMessage || COPY.errors.unknownError;
}

export async function parseErrorResponse(response: Response): Promise<GeminiApiError> {
  let rawMessage = '';
  try {
    const data = (await response.json()) as { error?: { message?: string } };
    rawMessage = data.error?.message ?? '';
  } catch {
    rawMessage = response.statusText;
  }
  return new GeminiApiError(mapGeminiError(response.status, rawMessage), response.status);
}