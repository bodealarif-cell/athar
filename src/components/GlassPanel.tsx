import React from 'react';

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  as?: 'div' | 'aside' | 'header' | 'section';
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  elevated = false,
  as: Tag = 'div',
  className = '',
  children,
  ...rest
}) => {
  const baseClass = elevated ? 'glass-surface--elevated' : 'glass-surface';
  return (
    <Tag className={`${baseClass} ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
};