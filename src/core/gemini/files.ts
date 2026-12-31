import { GEMINI_API_BASE, GEMINI_UPLOAD_BASE, buildHeaders } from './client';
import { GeminiApiError, parseErrorResponse } from './errors';
import { COPY } from '../content/copy';

export interface UploadedGeminiFile {
  remoteName: string;
  fileUri: string;
  mimeType: string;
  expirationTime?: string;
  state: 'PROCESSING' | 'ACTIVE' | 'FAILED';
}

interface RawFileResponse {
  file?: {
    name: string;
    uri: string;
    mimeType: string;
    expirationTime?: string;
    state?: 'PROCESSING' | 'ACTIVE' | 'FAILED';
  };
  name?: string;
  uri?: string;
  mimeType?: string;
  expirationTime?: string;
  state?: 'PROCESSING' | 'ACTIVE' | 'FAILED';
}

function extractFilePayload(raw: RawFileResponse): UploadedGeminiFile {
  const f = raw.file ?? raw;
  return {
    remoteName: f.name ?? '',
    fileUri: f.uri ?? '',
    mimeType: f.mimeType ?? 'application/octet-stream',
    expirationTime: f.expirationTime,
    state: f.state ?? 'ACTIVE',
  };
}

export function isFileExpired(expirationTime?: string): boolean {
  if (!expirationTime) return false;
  const expiresAt = Date.parse(expirationTime);
  if (Number.isNaN(expiresAt)) return false;
  return Date.now() >= expiresAt - 120_000;
}

export async function getGeminiFileStatus(apiKey: string, remoteName: string): Promise<UploadedGeminiFile> {
  const cleanName = remoteName.startsWith('files/') ? remoteName : `files/${remoteName}`;
  const res = await fetch(`${GEMINI_API_BASE}/${cleanName}`, {
    method: 'GET',
    headers: buildHeaders(apiKey),
  });
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  const json = (await res.json()) as RawFileResponse;
  return extractFilePayload(json);
}

export async function uploadFileToGemini(
  apiKey: string,
  file: Blob,
  displayName: string,
  mimeType: string,
  onStatusChange?: (state: 'uploading' | 'processing') => void,
): Promise<UploadedGeminiFile> {
  onStatusChange?.('uploading');

  const boundary = `athar_${crypto.randomUUID().replace(/-/g, '')}`;
  const metadata = JSON.stringify({ file: { displayName } });

  const headerPart =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${metadata}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${mimeType}\r\n\r\n`;
  const footerPart = `\r\n--${boundary}--`;

  const body = new Blob([headerPart, file, footerPart]);

  let res: Response;
  try {
    res = await fetch(`${GEMINI_UPLOAD_BASE}/files?uploadType=multipart`, {
      method: 'POST',
      headers: buildHeaders(apiKey, {
        'X-Goog-Upload-Protocol': 'multipart',
        'Content-Type': `multipart/related; boundary=${boundary}`,
      }),
      body,
    });
  } catch {
    throw new GeminiApiError(COPY.errors.networkError, 0);
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const raw = (await res.json()) as RawFileResponse;
  let uploaded = extractFilePayload(raw);

  if (uploaded.state === 'PROCESSING' && uploaded.remoteName) {
    onStatusChange?.('processing');
    for (let attempt = 0; attempt < 24; attempt++) {
      await new Promise((r) => setTimeout(r, 1500));
      uploaded = await getGeminiFileStatus(apiKey, uploaded.remoteName);
      if (uploaded.state === 'ACTIVE') break;
      if (uploaded.state === 'FAILED') {
        throw new GeminiApiError(COPY.errors.uploadFailed, 500);
      }
    }
  }

  if (uploaded.state === 'FAILED' || !uploaded.fileUri) {
    throw new GeminiApiError(COPY.errors.uploadFailed, 500);
  }

  return uploaded;
}

export async function deleteGeminiFile(apiKey: string, remoteName?: string): Promise<void> {
  if (!remoteName || !apiKey.trim()) return;
  const cleanName = remoteName.startsWith('files/') ? remoteName : `files/${remoteName}`;
  try {
    await fetch(`${GEMINI_API_BASE}/${cleanName}`, {
      method: 'DELETE',
      headers: buildHeaders(apiKey),
    });
  } catch {
    // best-effort cleanup
  }
}