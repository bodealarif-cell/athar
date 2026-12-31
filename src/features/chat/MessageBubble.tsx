import React, { useState } from 'react';
import { ChatMessage } from '../../core/types/chat';
import { COPY } from '../../core/content/copy';
import { Button } from '../../components/Button';
import { MarkdownView } from './MarkdownView';

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // no-op
    }
  };

  if (message.role === 'user') {
    return (
      <article className="athar-msg athar-msg--user">
        <div className="athar-msg__meta">
          <span className="athar-msg__role">{COPY.chat.userRole}</span>
          {message.mode && <span>{COPY.studyModes[message.mode]}</span>}
        </div>
        <div className="athar-msg__bubble-user" dir="auto">
          {message.content}
        </div>
      </article>
    );
  }

  return (
    <article className="athar-msg athar-msg--model">
      <div className="athar-msg__meta">
        <span className="athar-msg__role">{COPY.chat.assistantRole}</span>
        <div>
          {message.isStreaming ? (
            <span>{COPY.chat.streamingLabel}</span>
          ) : (
            message.content && (
              <Button variant="ghost" size="sm" onClick={() => void handleCopy()}>
                {copied ? COPY.actions.copied : COPY.actions.copy}
              </Button>
            )
          )}
        </div>
      </div>

      {message.content && (
        <div className="athar-msg__editorial">
          <MarkdownView content={message.content} />
        </div>
      )}

      {message.error && <div className="athar-msg__error">{message.error}</div>}

      {message.activeFileNames && message.activeFileNames.length > 0 && !message.error && (
        <div className="athar-msg__sources" aria-label={COPY.chat.sourcesLabel}>
          <span className="athar-composer__hint">{COPY.chat.sourcesLabel}:</span>
          {message.activeFileNames.map((name) => (
            <span key={name} className="athar-source-chip">
              {name}
            </span>
          ))}
        </div>
      )}
    </article>
  );
};