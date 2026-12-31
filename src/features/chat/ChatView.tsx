import React, { useEffect, useRef } from 'react';
import { useStore } from '../../app/StoreProvider';
import { COPY } from '../../core/content/copy';
import { AtharLogo } from '../../assets/logo/AtharLogo';
import { MessageBubble } from './MessageBubble';
import { ChatComposer } from './ChatComposer';

export const ChatView: React.FC = () => {
  const { messages } = useStore();
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <section className="athar-chat-stage">
      <div className="athar-chat-scroll">
        {messages.length === 0 ? (
          <div className="athar-chat-empty">
            <AtharLogo size={54} decorative />
            {COPY.customSlots.workspaceEmptyHeading && (
              <h2 className="athar-chat-empty__heading">{COPY.customSlots.workspaceEmptyHeading}</h2>
            )}
            {COPY.customSlots.workspaceEmptySubtext && (
              <p className="athar-chat-empty__sub">{COPY.customSlots.workspaceEmptySubtext}</p>
            )}
          </div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}
        <div ref={bottomRef} />
      </div>

      <ChatComposer />
    </section>
  );
};