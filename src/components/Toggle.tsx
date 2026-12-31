import React from 'react';

interface ToggleProps {
  checked: boolean;
  disabled?: boolean;
  ariaLabel: string;
  onChange: () => void;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  disabled = false,
  ariaLabel,
  onChange,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={`athar-toggle ${checked ? 'is-checked' : ''}`}
    >
      <span className="athar-toggle__thumb" />
    </button>
  );
};