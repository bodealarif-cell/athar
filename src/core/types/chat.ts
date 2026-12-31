export type StudyMode = 'summarize' | 'simplify' | 'keyPoints' | 'reviewQuestions';

export type MessageRole = 'user' | 'model';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  mode?: StudyMode;
  activeFileNames?: string[];
  isStreaming?: boolean;
  error?: string;
}