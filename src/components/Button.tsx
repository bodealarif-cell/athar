import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'sm';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  const sizeClass = size === 'sm' ? 'athar-btn--sm' : '';
  return (
    <button
      type={type}
      className={`athar-btn athar-btn--${variant} ${sizeClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
};