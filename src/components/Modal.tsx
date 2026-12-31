import React, { useEffect } from 'react';
import { GlassPanel } from './GlassPanel';
import { Button } from './Button';
import { COPY } from '../core/content/copy';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ open, title, onClose, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="athar-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <GlassPanel elevated className="athar-modal" onClick={(e) => e.stopPropagation()}>
        <div className="athar-modal__header">
          <h2 className="athar-modal__title">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            {COPY.nav.close}
          </Button>
        </div>
        {children}
      </GlassPanel>
    </div>
  );
};