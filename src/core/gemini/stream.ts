import { AtharFile } from '../types/file';
import { ChatMessage, StudyMode } from '../types/chat';
import { GEMINI_API_BASE, buildHeaders } from './client';
import { GeminiApiError, parseErrorResponse } from './errors';
import { COPY } from '../content/copy';
import {
  GeminiContentPart,
  buildActiveFilesParts,
  buildModePrefix,
  buildSystemInstruction,
} from '../prompts/studyPrompts';

interface StreamStudyParams {
  apiKey: string;
  modelId: string;
  activeFiles: AtharFile[];
  history: ChatMessage[];
  promptText: string;
  mode?: StudyMode;
  signal?: AbortSignal;
  onChunk: (deltaText: string) => void;
}

interface SseCandidatePart {
  text?: string;
  thought?: boolean;
}

interface SseChunk {
  candidates?: Array<{
    content?: {
      parts?: SseCandidatePart[];
    };
  }>;
}

export async function streamStudyResponse({
  apiKey,
  modelId,
  activeFiles,
  history,
  promptText,
  mode,
  signal,
  onChunk,
}: StreamStudyParams): Promise<void> {
  const recentHistory = history
    .filter((m) => !m.isStreaming && !m.error && m.content.trim().length > 0)
    .slice(-10)
    .map((m) => ({
      role: m.role,
      parts: [{ text: m.content }] as GeminiContentPart[],
    }));

  const fileParts = buildActiveFilesParts(activeFiles);
  const modePrefix = buildModePrefix(mode);
  const finalPrompt = `${modePrefix}سؤال الطالب: ${promptText.trim()}`;

  const currentTurnParts: GeminiContentPart[] = [
    ...fileParts,
    { text: finalPrompt },
  ];

  const payload = {
    system_instruction: {
      parts: [{ text: buildSystemInstruction() }],
    },
    contents: [
      ...recentHistory,
      {
        role: 'user',
        parts: currentTurnParts,
      },
    ],
    generationConfig: {
      temperature: 0.35,
    },
  };

  let res: Response;
  try {
    res = await fetch(
      `${GEMINI_API_BASE}/models/${encodeURIComponent(modelId)}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: buildHeaders(apiKey, {
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify(payload),
        signal,
      },
    );
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new GeminiApiError(COPY.errors.networkError, 0);
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  if (!res.body) {
    throw new GeminiApiError(COPY.errors.unknownError, 500);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const processLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) return;
    const jsonStr = trimmed.slice(5).trim();
    if (!jsonStr || jsonStr === '[DONE]') return;

    try {
      const parsed = JSON.parse(jsonStr) as SseChunk;
      const parts = parsed.candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        if (part.thought) continue;
        if (typeof part.text === 'string' && part.text.length > 0) {
          onChunk(part.text);
        }
      }
    } catch {
      // ignore incomplete chunks
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      processLine(line);
    }
  }

  if (buffer.trim()) {
    processLine(buffer);
  }
}