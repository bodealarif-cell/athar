export const MAX_FILES_COUNT = 20;

export type FileCategory = 'pdf' | 'image' | 'text';

export type FileStatus = 'uploading' | 'processing' | 'ready' | 'expired' | 'error';

export interface AtharFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  category: FileCategory;
  status: FileStatus;
  enabled: boolean;
  addedAt: number;
  remoteName?: string;
  fileUri?: string;
  expirationTime?: string;
  textContent?: string;
  errorMessage?: string;
}

export const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.txt', '.md'] as const;

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
  'text/markdown',
]);