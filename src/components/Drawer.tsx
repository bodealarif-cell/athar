import React, { useEffect } from 'react';
import { GlassPanel } from './GlassPanel';

interface DrawerProps {
  open: boolean;
  ariaLabel: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({ open, ariaLabel, onClose, children }) => {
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
      className="athar-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={onClose}
    >
      <GlassPanel elevated className="athar-drawer" onClick={(e) => e.stopPropagation()}>
        {children}
      </GlassPanel>
    </div>
  );
};